'use strict';
/**
 * REL-04 recovery review.
 * Observed fields come only from the route-check payload.
 * A hypothesis is shown only when a completion says usedAI and cites those fields.
 * explainLocalCalliopeCapability and any other usedAI:false answer cannot become a diagnosis.
 * An apply response is not an outcome. A later read-only observation is.
 * The Dashboard cannot apply a change. compareChecks only compares two read-only
 * observations; it never says why they differ.
 */

const UNKNOWN_ALWAYS = Object.freeze([
  'Public tunnel availability was not measured.',
  'Destination service health was not measured.'
]);

function plain(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value) &&
    Object.getPrototypeOf(value) === Object.prototype;
}

function evidenceId(key, value) {
  return key + ':' + String(value);
}

function item(id, label, value) {
  return Object.freeze({ id, label, value: String(value) });
}

function reviewConnectionEvidence(audit) {
  const unknown = UNKNOWN_ALWAYS.slice();
  if (!plain(audit)) {
    unknown.push('Route check payload is missing.');
    return Object.freeze({
      state: 'unavailable',
      observed: Object.freeze([]),
      unknown: Object.freeze(unknown),
      evidenceIds: Object.freeze([]),
      mayBeWrong: Object.freeze([]),
      inference: 'not_requested',
      safeNext: Object.freeze(['Sign in and run Check Route again. No repair was attempted.']),
      repairOffered: false,
      outcome: 'not_attempted'
    });
  }
  if (audit.healingPerformed === true) {
    return Object.freeze({
      state: 'unauthorized',
      observed: Object.freeze([item('healingPerformed:true', 'Repair flag', 'true')]),
      unknown: Object.freeze(unknown),
      evidenceIds: Object.freeze(['healingPerformed:true']),
      mayBeWrong: Object.freeze([]),
      inference: 'not_requested',
      safeNext: Object.freeze(['Stop. This read-only check reported a repair, which it must never do.']),
      repairOffered: false,
      outcome: 'not_attempted'
    });
  }
  const summary = plain(audit.summary) ? audit.summary : null;
  const observed = [];
  function take(key, value, label) {
    if (value === undefined || value === null || value === '') {
      unknown.push(label + ' was not reported.');
      return;
    }
    observed.push(item(evidenceId(key, value), label, value));
  }
  take('mode', summary && summary.mode, 'Check mode');
  take('route', summary && summary.route, 'Route');
  if (summary && typeof summary.reachable === 'boolean') {
    observed.push(item(evidenceId('reachable', summary.reachable), 'Local reachability', summary.reachable));
  } else {
    unknown.push('Local reachability was not reported.');
  }
  take('status', summary && summary.status, 'HTTP status');
  take('code', typeof audit.code === 'string' ? audit.code : null, 'Probe code');
  const unavailable = !summary ||
    audit.code === 'LOCAL_HTTP_PROBE_UNAVAILABLE' ||
    audit.code === 'LOCAL_HTTP_PROBE_TIMEOUT' ||
    audit.code === 'LOCAL_HTTP_PROBE_INVALID';
  const ids = observed.map(entry => entry.id);
  const routeKnown = ids.some(id => id.startsWith('route:'));
  return Object.freeze({
    state: unavailable ? 'unavailable' : 'observed',
    observed: Object.freeze(observed),
    unknown: Object.freeze(unknown),
    evidenceIds: Object.freeze(ids),
    mayBeWrong: Object.freeze([]),
    inference: 'not_requested',
    safeNext: Object.freeze(unavailable
      ? ['Confirm you are signed in and try the read-only check again. No repair was attempted.']
      : ['Re-check this route.', 'Review the saved route configuration.']),
    repairOffered: !unavailable && routeKnown,
    outcome: 'not_attempted'
  });
}

function recommendFromInference(review, completion) {
  const base = review && Array.isArray(review.evidenceIds) ? review : reviewConnectionEvidence(null);
  const refused = (reason) => Object.freeze({
    state: base.state,
    observed: base.observed,
    unknown: base.unknown,
    evidenceIds: base.evidenceIds,
    mayBeWrong: Object.freeze([]),
    inference: 'unavailable',
    inferenceReason: reason,
    usedAI: false,
    safeNext: base.safeNext,
    repairOffered: base.state === 'observed' && base.repairOffered === true,
    outcome: base.outcome || 'not_attempted'
  });
  if (!completion || completion.usedAI !== true || !Array.isArray(completion.hypotheses)) {
    return refused('inference_did_not_complete');
  }
  const ids = new Set(base.evidenceIds);
  const hypotheses = [];
  for (const entry of completion.hypotheses) {
    if (!plain(entry) || typeof entry.text !== 'string' || !entry.text.trim()) return refused('inference_did_not_complete');
    if (!Array.isArray(entry.evidenceIds) || entry.evidenceIds.length === 0) return refused('inference_did_not_complete');
    if (!entry.evidenceIds.every(id => typeof id === 'string' && ids.has(id))) return refused('evidence_not_observed');
    hypotheses.push(Object.freeze({ text: entry.text, evidenceIds: Object.freeze(entry.evidenceIds.slice()) }));
  }
  if (!hypotheses.length) return refused('inference_did_not_complete');
  const safeNext = base.safeNext.slice();
  if (typeof completion.nextStep === 'string' && completion.nextStep.trim()) safeNext.push(completion.nextStep);
  return Object.freeze({
    state: base.state,
    observed: base.observed,
    unknown: base.unknown,
    evidenceIds: base.evidenceIds,
    mayBeWrong: Object.freeze(hypotheses),
    inference: 'completed',
    usedAI: true,
    safeNext: Object.freeze(safeNext),
    repairOffered: base.state === 'observed' && base.repairOffered === true,
    outcome: base.outcome || 'not_attempted'
  });
}

function review(audit, completion) {
  const evidence = reviewConnectionEvidence(audit);
  if (completion == null) return evidence;
  return recommendFromInference(evidence, completion);
}

function reachabilityOf(checked) {
  if (!checked || checked.state !== 'observed' || !Array.isArray(checked.observed)) return null;
  if (checked.observed.some(entry => entry.id === 'reachable:true')) return true;
  if (checked.observed.some(entry => entry.id === 'reachable:false')) return false;
  return null;
}

function routeOf(checked) {
  const found = checked && Array.isArray(checked.observed)
    ? checked.observed.find(entry => entry.id.startsWith('route:'))
    : null;
  return found ? found.value : null;
}

function compared(result, text) {
  // Scoped to the check: a route can be installed from the same page between checks.
  return Object.freeze({ result, message: text + ' This check did not change anything.' });
}

// Both arguments are reviews of read-only checks. Pass null when the route has not
// been checked before. The caller keeps one previous review per route.
function compareChecks(previousReview, currentReview) {
  if (currentReview && currentReview.state === 'unauthorized') {
    return Object.freeze({
      result: 'cannot_compare',
      message: 'Cannot compare: this check reported a repair, which a read-only check must never do.'
    });
  }
  const now = reachabilityOf(currentReview);
  if (now === null) {
    return compared('cannot_compare', 'Cannot compare: this check did not report whether the route was reachable.');
  }
  if (previousReview == null) {
    return compared('first_check', 'This is the first check of this route during this page visit, so there is nothing to compare yet.');
  }
  const before = reachabilityOf(previousReview);
  if (before === null) {
    return compared('cannot_compare', 'Cannot compare: the last check did not report whether the route was reachable.');
  }
  const previousRoute = routeOf(previousReview);
  const currentRoute = routeOf(currentReview);
  if (previousRoute !== null && currentRoute !== null && previousRoute !== currentRoute) {
    return compared('cannot_compare', 'Cannot compare: the earlier check was for a different route.');
  }
  if (now && !before) return compared('now_reachable', 'The route is reachable now. It was not reachable at the last check.');
  if (!now && before) return compared('now_unreachable', 'The route is not reachable now. It was reachable at the last check.');
  return now
    ? compared('still_reachable', 'The route is still reachable, as at the last check.')
    : compared('still_unreachable', 'The route is still not reachable, as at the last check.');
}

function recoveryOutcome({ action, followUp } = {}) {
  const follow = reviewConnectionEvidence(followUp);
  const summary = plain(followUp) && plain(followUp.summary) ? followUp.summary : null;
  const verified = !!(
    followUp &&
    followUp.healingPerformed !== true &&
    followUp.ok === true &&
    summary &&
    summary.reachable === true &&
    summary.mode === 'LOCAL_HTTP_HEAD_ONLY' &&
    typeof summary.route === 'string' &&
    summary.route.length > 0
  );
  return Object.freeze({
    actionAccepted: !!(action && action.ok === true),
    succeeded: verified,
    outcome: verified ? 'succeeded' : 'not_verified',
    reason: verified ? 'independent_observation' : 'action_response_is_not_success',
    followUp: follow
  });
}

function authorizeScopedRecovery({ confirmation, route, proposal } = {}) {
  if (confirmation !== true) {
    return Object.freeze({ ok: false, code: 'CONFIRMATION_REQUIRED', productionChangeAuthorized: false, ownerApprovalGranted: false });
  }
  if (!plain(proposal) || typeof route !== 'string' || proposal.route !== route || proposal.status !== 'PROPOSED') {
    return Object.freeze({ ok: false, code: 'SCOPE_MISMATCH', productionChangeAuthorized: false, ownerApprovalGranted: false });
  }
  return Object.freeze({
    ok: true,
    code: 'SCOPED_CONFIRMATION',
    productionChangeAuthorized: false,
    ownerApprovalGranted: true,
    liveAttested: false,
    route,
    ownerApproval: Object.freeze({
      granted: true,
      scope: 'nextjs_redirect_loop',
      route,
      appName: route + '.conf',
      beforeSha256: proposal.beforeSha256,
      afterSha256: proposal.afterSha256
    })
  });
}

function qualifyRollback({ before, restored } = {}) {
  const qualified = typeof before === 'string' && before.length > 0 && before === restored;
  return Object.freeze({ qualified, code: qualified ? 'RESTORED_PRIOR_BYTES' : 'ROLLBACK_NOT_QUALIFIED' });
}

const api = {
  reviewConnectionEvidence,
  recommendFromInference,
  review,
  compareChecks,
  recoveryOutcome,
  authorizeScopedRecovery,
  qualifyRollback
};

if (typeof module === 'object' && module && module.exports) module.exports = api;
if (typeof window !== 'undefined') window.PierloomRecovery = api;
