import { sdk } from '@/services/sdk';
import { write, writable } from './data';

export const TARGET_TABLES = ['institutionCourses_c','institutions_c','courses_c','scholarships_c'];

export function parseChanges(json) {
  try {
    const v = JSON.parse(json || '[]');
    return Array.isArray(v) ? v.filter(c => c && typeof c.field === 'string') : [];
  } catch {
    return [];
  }
}

const norm = v => v === null || v === undefined || v === '' ? '' : String(v);

export async function applyVerifiedChanges({ item, user, profile }) {
  const changes = parseChanges(item.proposedChanges_c);
  const table = item.targetTable_c;
  const targetId = item.targetRecordId_c;
  if (!TARGET_TABLES.includes(table) || !targetId || !changes.length) {
    return { ok: false, message: 'This item has no valid target record or proposed changes.' };
  }
  try {
    const current = await sdk.table(table).select(['Id', ...changes.map(c => c.field)]).get(targetId);
    if (!current.data) return { ok: false, message: 'The target record could not be found. Nothing was changed.' };

    const drift = changes.filter(c => norm(current.data[c.field]) !== norm(c.from));
    if (drift.length) {
      return { ok: false, message: `The target changed since review (${drift.map(c => c.field).join(', ')}). Re-review before applying.` };
    }

    const applied = await write(table, 'update', writable(profile, table, { Id: targetId, ...Object.fromEntries(changes.map(c => [c.field, c.to])) }));
    if (!applied) return { ok: false, message: 'The target record was not updated. Nothing was logged.' };

    const actor = user?.Email ?? user?.emailAddress ?? 'Unknown reviewer';
    const appliedOn = new Date().toISOString();
    const logged = await write('verificationAudit_c', 'create', {
      Name: `Applied: ${item.Name}`,
      queueItem_c: item.Id,
      targetTable_c: table,
      targetRecordId_c: targetId,
      changes_c: JSON.stringify(changes),
      action_c: 'Applied',
      appliedBy_c: actor,
      appliedOn_c: appliedOn,
    });
    if (!logged) return { ok: false, message: 'The target was updated, but the audit entry failed. Escalate before retrying.' };

    const queued = await write('verificationQueue_c', 'update', writable(profile, 'verificationQueue_c', { Id: item.Id, appliedOn_c: appliedOn, appliedBy_c: actor }));
    if (!queued) return { ok: false, message: 'The target was updated and audited, but the queue item was not marked applied.' };
    return { ok: true };
  } catch (e) {
    return { ok: false, message: e.message || 'Unable to apply verified changes.' };
  }
}