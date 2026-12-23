'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const recovery = require('../../utils/pierloom-intelligent-recovery.cjs');
const { createConstrainedLocalHttpAudit } = require('../../utils/rc2-secure-http-audit.cjs');
const { explainLocalCalliopeCapability } = require('../../utils/rc2-local-calliope-observe-explain.cjs');
const {
  proposeRepair, approveProposedRepair, applyApprovedRepair, HEAL_STATUS
} = require('../../utils/calliope-first-safe-heal.cjs');
const { disposableBrokenLyraSource } = require('../../utils/calliope-nextjs-redirect-fixture.cjs');

const observed = {
  ok: true,
  code: 'LOCAL_HTTP_HEAD_ONLY',
  summary: { mode: 'LOCAL_HTTP_HEAD_ONLY', route: '/studio/', reachable: false, status: 502 }
};

test('a route check keeps observed fields and names what was not measured', () => {
  const review = recovery.reviewConnectionEvidence(observed);
  assert.equal(review.state, 'observed');
  assert.deepEqual(review.observed.map(item => item.value), ['LOCAL_HTTP_HEAD_ONLY', '/studio/', 'false', '502', 'LOCAL_HTTP_HEAD_ONLY']);
  assert.match(review.unknown.join('\n'), /Public tunnel availability was not measured/);
  assert.match(review.unknown.join('\n'), /Destination service health was not measured/);
  assert.equal(review.mayBeWrong.length, 0);
  assert.equal(review.repairOffered, true);
});

test('a missing payload and an unauthorized repair stay undiagnosed', () => {
  const missing = recovery.reviewConnectionEvidence(null);
  assert.equal(missing.state, 'unavailable');
  assert.equal(missing.repairOffered, false);
  assert.match(missing.unknown.join('\n'), /payload is missing/);
  const denied = recovery.reviewConnectionEvidence({ healingPerformed: true, ok: true, summary: observed.summary });
  assert.equal(denied.state, 'unauthorized');
  assert.equal(denied.repairOffered, false);
  assert.match(denied.safeNext[0], /reported a repair, which it must never do/);
  assert.equal(missing.inference, 'not_requested');
  assert.equal(denied.inference, 'not_requested');
});

test('deterministic explain and uncited completions cannot become a diagnosis', () => {
  const review = recovery.reviewConnectionEvidence(observed);
  const explained = explainLocalCalliopeCapability('How can you fix a Next.js redirect loop?');
  assert.equal(explained.usedAI, false);
  const fallback = recovery.recommendFromInference(review, explained);
  assert.equal(fallback.inference, 'unavailable');
  assert.equal(fallback.usedAI, false);
  assert.equal(fallback.mayBeWrong.length, 0);
  const invented = recovery.recommendFromInference(review, {
    usedAI: true,
    hypotheses: [{ text: 'The destination process is down.', evidenceIds: ['status:999'] }]
  });
  assert.equal(invented.inference, 'unavailable');
  assert.equal(invented.inferenceReason, 'evidence_not_observed');
  assert.equal(invented.mayBeWrong.length, 0);
  const accepted = recovery.recommendFromInference(review, {
    usedAI: true,
    hypotheses: [{ text: 'The local HEAD for this route was not successful.', evidenceIds: ['status:502', 'route:/studio/'] }],
    nextStep: 'Re-check only this route.'
  });
  assert.equal(accepted.inference, 'completed');
  assert.equal(accepted.usedAI, true);
  assert.equal(accepted.mayBeWrong.length, 1);
  assert.match(accepted.safeNext.join('\n'), /Re-check only this route/);
});

test('confirmation is required and a second route is outside the scope', () => {
  const proposal = proposeRepair({ source: disposableBrokenLyraSource(), route: 'lyra' });
  assert.equal(proposal.status, HEAL_STATUS.PROPOSED);
  const withheld = recovery.authorizeScopedRecovery({ confirmation: false, route: 'lyra', proposal });
  assert.equal(withheld.ok, false);
  assert.equal(withheld.productionChangeAuthorized, false);
  assert.equal(withheld.ownerApprovalGranted, false);
  const other = recovery.authorizeScopedRecovery({ confirmation: true, route: 'other', proposal });
  assert.equal(other.code, 'SCOPE_MISMATCH');
  const granted = recovery.authorizeScopedRecovery({ confirmation: true, route: 'lyra', proposal });
  assert.equal(granted.ok, true);
  assert.equal(granted.ownerApprovalGranted, true);
  assert.equal(granted.productionChangeAuthorized, false);
  assert.equal(granted.liveAttested, false);
});

test('an approved disposable change can roll back, and only a later observation counts', async () => {
  const source = disposableBrokenLyraSource();
  const proposal = proposeRepair({ source, route: 'lyra' });
  const granted = recovery.authorizeScopedRecovery({ confirmation: true, route: 'lyra', proposal });
  const approved = approveProposedRepair(proposal, { ownerApproval: granted.ownerApproval });
  assert.equal(approved.status, HEAL_STATUS.OWNER_APPROVED);
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'pierloom-rel04-'));
  const file = path.join(dir, 'lyra.conf');
  await fs.writeFile(file, source);
  const mutation = {
    async editApp(name, next) {
      assert.equal(name, 'lyra.conf');
      await fs.writeFile(file, next);
      return { ok: true, httpStatus: 200, code: 'DISPOSABLE_EDIT' };
    }
  };
  const applied = await applyApprovedRepair(approved, {
    mutation,
    readCurrentSource: () => fs.readFile(file, 'utf8')
  });
  assert.equal(applied.status, HEAL_STATUS.APPLIED);
  assert.notEqual(await fs.readFile(file, 'utf8'), source);
  const premature = recovery.recoveryOutcome({
    action: { ok: true },
    followUp: observed
  });
  assert.equal(premature.actionAccepted, true);
  assert.equal(premature.succeeded, false);
  assert.equal(premature.reason, 'action_response_is_not_success');
  await fs.writeFile(file, source);
  const rolled = recovery.qualifyRollback({ before: source, restored: await fs.readFile(file, 'utf8') });
  assert.equal(rolled.qualified, true);
  const verified = recovery.recoveryOutcome({
    action: { ok: false },
    followUp: {
      ok: true,
      healingPerformed: false,
      code: 'LOCAL_HTTP_HEAD_ONLY',
      summary: { mode: 'LOCAL_HTTP_HEAD_ONLY', route: '/lyra/', reachable: true, status: 200 }
    }
  });
  assert.equal(verified.actionAccepted, false);
  assert.equal(verified.succeeded, true);
  assert.equal(verified.reason, 'independent_observation');
  await fs.rm(dir, { recursive: true, force: true });
});

// The real audit module with an in-memory transport. No socket is opened.
// The API removes httpStatus before it answers the browser.
async function served(route, status) {
  const auditor = createConstrainedLocalHttpAudit({
    requestImpl: (_options, respond) => ({
      on() {},
      end() {
        if (status === null) throw new Error('probe unavailable');
        respond({ statusCode: status, destroy() {} });
      }
    })
  });
  const { httpStatus, ...body } = await auditor.audit({ url: route });
  return body;
}
const checked = async (route, status) => recovery.review(await served(route, status));

test('two read-only checks of one route are compared without crediting Pierloom', async () => {
  const up = await checked('/studio/', 200);
  const redirected = await checked('/studio/', 302);
  const down = await checked('/studio/', 502);
  // A failed probe is HTTP 503 at the API, so the Dashboard reviews a null payload.
  const failed = recovery.review(null);
  const probeFailed = await checked('/studio/', null);
  const unexpected = recovery.review({ healingPerformed: true });
  const cases = [
    [null, down, 'first_check', /no earlier check of this route/],
    [undefined, up, 'first_check', /no earlier check of this route/],
    [down, up, 'now_reachable', /is reachable now\. It was not reachable/],
    [up, down, 'now_unreachable', /is not reachable now\. It was reachable/],
    [up, up, 'still_reachable', /still reachable/],
    [down, redirected, 'still_unreachable', /still not reachable/],
    [null, failed, 'cannot_compare', /this check did not report/],
    [up, failed, 'cannot_compare', /this check did not report/],
    [up, probeFailed, 'cannot_compare', /this check did not report/],
    [failed, up, 'cannot_compare', /the last check did not report/],
    [probeFailed, down, 'cannot_compare', /the last check did not report/],
    [await checked('/other/', 502), up, 'cannot_compare', /different route/]
  ];
  for (const [previous, current, result, text] of cases) {
    const comparison = recovery.compareChecks(previous, current);
    assert.equal(comparison.result, result);
    assert.match(comparison.message, text);
    assert.match(comparison.message, / This check did not change anything\.$/);
    assert.doesNotMatch(comparison.message, /Pierloom|repair|recover|fix|authori|succe|verif/i);
    assert.equal(Object.isFrozen(comparison), true);
  }
  // A check that reports a repair must not also claim that nothing changed.
  const flagged = recovery.compareChecks(up, unexpected);
  assert.equal(flagged.result, 'cannot_compare');
  assert.match(flagged.message, /this check reported a repair/);
  assert.doesNotMatch(flagged.message, /did not change/);
});

test('a model that was never asked stays distinct from one that was refused', async () => {
  const body = await served('/studio/', 502);
  assert.equal(body.code, 'LOCAL_HTTP_NOT_GREEN');
  assert.equal(body.ok, false);
  assert.equal(recovery.review(body).inference, 'not_requested');
  assert.equal(recovery.review(body, null).inference, 'not_requested');
  assert.equal(recovery.review(body, { usedAI: false }).inference, 'unavailable');
  assert.equal(recovery.review(null, { usedAI: false }).inference, 'unavailable');
});

test('the Dashboard offers no apply or authorization step for a route check', () => {
  const html = require('node:fs').readFileSync(path.join(__dirname, '../../dashboard/public/index.html'), 'utf8');
  const card = html.slice(html.indexOf('<!-- Check Route ('), html.indexOf('<!-- Self-Check Tool -->'));
  assert.match(card, /id="routeRecoveryComparison"/);
  assert.match(card, /Check Route is read-only: it reports what it observed and does not change a route\./);
  assert.doesNotMatch(card, /authori|succeeded|recovery verified/i);
  assert.equal((card.match(/<button/g) || []).length, 1);
  assert.doesNotMatch(html, /recoveryAuthorizedRoute|routeRecoveryAuthorize|routeRecoveryOutcome|recoveryOutcome\(/);
});
