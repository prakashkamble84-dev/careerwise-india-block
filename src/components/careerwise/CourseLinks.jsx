import { Notice, Panel, Pill } from './Surface';
import { date } from './model';

const isHttps = v => /^https?:\/\//.test(v ?? '');
export const isConfirmedLink = l => l.verificationStatus_c === 'Verified' && Boolean(l.lastVerifiedDate_c) && isHttps(l.officialSource_c);
const label = 'text-xs font-semibold uppercase tracking-wider text-muted-foreground';

export default function CourseLinks({ links }) {
  return (
    <div className="space-y-4">
      <Notice>Confirmed means the status is Verified, a verification date is recorded and an official source is linked. Admission requirements change every cycle; check the official notice before applying.</Notice>
      {links.map(l => {
        const confirmed = isConfirmedLink(l);
        return (
          <Panel key={l.Id}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="break-words font-semibold">{l.institution_c?.Name ?? '—'}</p>
                <p className="break-words text-sm text-muted-foreground">{l.course_c?.Name ?? '—'}</p>
              </div>
              <Pill tone={confirmed ? undefined : 'warning'}>{confirmed ? 'Confirmed' : 'Not confirmed'}</Pill>
            </div>
            <dl className="mt-4 grid gap-4 text-sm md:grid-cols-2">
              <div>
                <dt className={label}>Verification status</dt>
                <dd className="mt-2">{l.verificationStatus_c ?? 'Information unavailable'}</dd>
              </div>
              <div>
                <dt className={label}>Last verified</dt>
                <dd className="mt-2">{date(l.lastVerifiedDate_c)}</dd>
              </div>
              <div className="md:col-span-2">
                <dt className={label}>Admission requirements</dt>
                <dd className="mt-2 whitespace-pre-line leading-relaxed">{l.admissionRequirements_c || 'Information unavailable — verify from official institution source.'}</dd>
              </div>
            </dl>
            {isHttps(l.officialSource_c)
              ? <a href={l.officialSource_c} target="_blank" rel="noreferrer" className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-primary underline focus-visible:ring-2 focus-visible:ring-ring">Official source ↗</a>
              : <p className="mt-4 text-sm text-muted-foreground">No official source recorded.</p>}
          </Panel>
        );
      })}
    </div>
  );
}