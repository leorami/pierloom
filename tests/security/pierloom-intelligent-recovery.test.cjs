'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const recovery = require('../../utils/pierloom-intelligent-recovery.cjs');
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
  assert.match(denied.safeNext[0], /not authorized/);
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
