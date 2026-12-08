// Advisor assignment: the Director sets or changes each advising case's assigned and backup
// advisor. Student name only: no notes, no follow-ups, no link to the case page.
import { useState } from 'react';
import { assignmentAccess } from '../access';
import { Feature, LockedPlaceholder, PageHead, ProjectNote, useClean } from '../components/ui';
import { ROLES, useStore } from '../store';
import type { AdvisingCase } from '../types';

const ADVISORS = ROLES.filter((r) => r.matrixColumn === 'advisor').map((r) => r.user);

function CaseRow({ c }: { c: AdvisingCase }) {
  const { assignAdvisors } = useStore();
  const clean = useClean();
  const [assigned, setAssigned] = useState(c.assignedAdvisor);
  const [backup, setBackup] = useState(c.backupAdvisor);
  const same = assigned === backup;
  const unchanged = assigned === c.assignedAdvisor && backup === c.backupAdvisor;
  const pick = (id: string, label: string, value: string, set: (v: string) => void) => (
    <>
      <label htmlFor={id} className="sr-only">{label} for {c.id}</label>
      <select id={id} className="picklist" value={value} onChange={(e) => set(e.target.value)}>
        {ADVISORS.map((u) => <option key={u} value={u}>{clean(u)}</option>)}
      </select>
    </>
  );
  return (
    <tr>
      <td>{c.id}</td>
      <td>{c.student}</td>
      <td>{pick(`assigned-${c.id}`, 'Assigned advisor', assigned, setAssigned)}</td>
      <td>{pick(`backup-${c.id}`, 'Backup advisor', backup, setBackup)}</td>
      <td>
        <button className="btn" type="button" disabled={same || unchanged}
          onClick={() => assignAdvisors(c.id, assigned, backup)}>Save</button>
        {same && <span className="sub" role="status">Assigned and backup advisor must be different people.</span>}
      </td>
    </tr>
  );
}

export default function Assignments() {
  const { role, advisingCases, assignmentLog } = useStore();
  const clean = useClean();
  const head = (
    <PageHead eyebrow="Advising" title="Advisor assignment"
      sub="Set who is on each advising case. Note content is not shown here." />
  );
  if (!assignmentAccess(role.id)) return <>{head}<LockedPlaceholder what="advisor assignment" /></>;
  return (
    <>
      {head}
      <Feature id="A2" title="Advisor assignment" category="Configuration"
        description="The Director sets or changes each case's assigned and backup advisor. Access to the case and its notes follows the assignment; the Director still cannot open the case.">
        <ProjectNote>
          <div className="note-assume">Team assumption: the Director assigns advisors. To confirm with Forward Career Services.</div>
        </ProjectNote>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Case ID</th><th>Student</th><th>Assigned advisor</th><th>Backup advisor</th><th><span className="sr-only">Save</span></th></tr></thead>
            <tbody>{advisingCases.map((c) => <CaseRow key={c.id} c={c} />)}</tbody>
          </table>
        </div>
        <h3>Assignment history</h3>
        {assignmentLog.length === 0 ? <p className="muted">No changes yet.</p> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>When</th><th>Case</th><th>Changed by</th><th>Assigned (old → new)</th><th>Backup (old → new)</th></tr></thead>
              <tbody>
                {assignmentLog.map((h) => (
                  <tr key={h.id}>
                    <td>{clean(h.at)}</td>
                    <td>{h.caseId}</td>
                    <td>{clean(h.by)}</td>
                    <td>{clean(h.assignedFrom)} → {clean(h.assignedTo)}</td>
                    <td>{clean(h.backupFrom)} → {clean(h.backupTo)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Feature>
    </>
  );
}
