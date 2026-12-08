import { useState } from 'react';
import { Link } from 'react-router-dom';
import { activityAccess, canOpenAdvisingCase } from '../access';
import { Feature, FeatureId, IdRef, LockedPlaceholder, PageHead, Pill, ReadOnlyNote, ProjectNote, SampleTag, useClean } from '../components/ui';
import { useStore } from '../store';
import type { AdvisingCase, Task } from '../types';

/** Who gets the reminder for an advising follow-up: the assigned and the backup advisor. */
export function reminderRecipients(c: AdvisingCase) {
  return `Assigned advisor: ${c.assignedAdvisor} · Backup advisor: ${c.backupAdvisor}`;
}

/** One task or follow-up. `onToggle` is passed only when the role may change it. */
export function TaskView({ task, onToggle, summary, recipients, label }: {
  task: Task; onToggle?: () => void; summary?: boolean; recipients?: string; label?: string;
}) {
  const clean = useClean();
  return (
    <div className="item">
      <div className="item-head">
        <strong style={{ fontSize: 15, color: 'var(--heading)' }}>{task.title}{task.sample && <SampleTag />}</strong>
        <span className="btn-row" style={{ gap: 6 }}>
          {label && <span className="pill pill-blue">{label}</span>}
          <Pill value={task.status} />
        </span>
      </div>
      {!summary && (
        <div className="kv">
          <div><span>Assigned to</span>{clean(task.assignedTo)}</div>
          <div><span>Due date</span>{clean(task.due)}</div>
          <div><span>Reminder</span>{clean(task.reminder)}</div>
          {recipients && <div><span>Reminder sent to</span>{clean(recipients)}</div>}
        </div>
      )}
      {onToggle && (
        <div className="btn-row">
          <button className="btn secondary" onClick={onToggle}>
            {task.status === 'Open' ? 'Mark as done' : 'Reopen'}
          </button>
        </div>
      )}
    </div>
  );
}

/** Employer task, applying the "Engagement activities and tasks" access row. */
export function TaskItem({ task }: { task: Task }) {
  const { role, toggleTask } = useStore();
  const a = activityAccess(role.id);
  return <TaskView task={task} summary={a === 'summary'} onToggle={a === 'edit' ? () => toggleTask(task.id) : undefined} />;
}

/** R9 for the Employer Relations Manager: every employer task across staff, with a filter by owner. */
function TeamTasks() {
  const { tasks, employers, toggleTask, showNotes } = useStore();
  const clean = useClean();
  const owners = [...new Set(tasks.map((t) => t.assignedTo))].sort();
  const [owner, setOwner] = useState('');
  const shown = owner ? tasks.filter((t) => t.assignedTo === owner) : tasks;
  const empName = (id?: string) => employers.find((e) => e.id === id)?.name;
  return (
    <Feature id="R9" title="Team employer tasks" category="Configuration"
      description="Workflow view for the Employer Relations Manager: every employer task across employer-relations staff, with owner, due date, status and reminder. Employer tasks only; advising follow-ups are not included.">
      <div className="search-row">
        <label htmlFor="owner-filter">Owner</label>
        <select id="owner-filter" className="picklist" value={owner} onChange={(e) => setOwner(e.target.value)}>
          <option value="">All owners</option>
          {owners.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
        <span className="muted" role="status" style={{ fontWeight: 500 }}>
          {shown.length} of {tasks.length} task{tasks.length === 1 ? '' : 's'}
        </span>
      </div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Task</th><th>Owner</th><th>Due date</th><th>Status</th><th>Reminder</th><th><span className="sr-only">Action</span></th></tr></thead>
          <tbody>
            {shown.map((t) => (
              <tr key={t.id}>
                <td>{t.title}{t.sample && <SampleTag />}{t.employerId && <span className="sub">Employer: <Link to={`/employers/${t.employerId}`}>{empName(t.employerId)}</Link></span>}</td>
                <td>{t.assignedTo}</td>
                <td>{clean(t.due)}</td>
                <td><Pill value={t.status} /></td>
                <td>{clean(t.reminder)}</td>
                <td><button className="btn secondary" onClick={() => toggleTask(t.id)}>{t.status === 'Open' ? 'Mark as done' : 'Reopen'}</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {showNotes && owners.length === 1 && <p className="muted small">Every employer task in the sample data belongs to {owners[0]}, so the owner filter lists one owner.</p>}
    </Feature>
  );
}

export default function Workflows() {
  const { role, tasks, employers, advisingCases, toggleFollowUp } = useStore();
  const clean = useClean();
  const a = activityAccess(role.id);
  const empName = (id?: string) => employers.find((e) => e.id === id)?.name;
  const isBackup = role.id === 'advisorBackup';

  return (
    <>
      <PageHead eyebrow="Workflows" title="Tasks and follow-ups"
        sub="Employer tasks and advising follow-ups, each with a due date, status and reminder." />

      {role.id === 'manager' ? <TeamTasks /> : (
      <Feature id="R9" title="Employer tasks" category="Configuration"
        description="Engagement tasks with due date, status and a reminder to the assignee.">
        {a === 'summary' && <ReadOnlyNote>Summary view: Career Advisors see the task and its status only.</ReadOnlyNote>}
        {a === 'view' && <ReadOnlyNote>Read-only for {clean(role.label)}.</ReadOnlyNote>}
        {tasks.map((t) => (
          <div key={t.id} className="stack" style={{ gap: 6 }}>
            {t.employerId && (
              <span className="muted small">Employer: <Link to={`/employers/${t.employerId}`}>{empName(t.employerId)}</Link></span>
            )}
            <TaskItem task={t} />
          </div>
        ))}
      </Feature>
      )}

      <Feature id="R9" title="Advising follow-ups" category="Configuration"
        description="Workflow: follow-ups on advising cases, with reminders to both the assigned and the backup advisor. Same access as the case: assigned or backup advisor only. The follow-up stays assigned to the assigned advisor; it is not reassigned automatically.">
        {advisingCases.map((c) =>
          canOpenAdvisingCase(role.id, c) ? (
            <div key={c.id} className="stack" style={{ gap: 6 }}>
              <span className="muted small">Advising case: <Link to={`/notes/${c.id}`}>{c.id} · {c.student}</Link></span>
              {c.followUps.map((f) => (
                <TaskView key={f.id} task={f} onToggle={() => toggleFollowUp(c.id, f.id)}
                  recipients={reminderRecipients(c)} label={isBackup ? 'Backup advisor' : undefined} />
              ))}
            </div>
          ) : (
            <LockedPlaceholder key={c.id} what="advising follow-ups"
              why="Only the student's assigned or backup advisor can see advising follow-ups." />
          ),
        )}
      </Feature>

      <section className="card stack" aria-label="Workflow definitions">
        <h2>Workflow definitions</h2>
        <p className="muted">How the two workflows above and the merge review are set up.<ProjectNote> Each belongs to the feature shown.</ProjectNote></p>
        <div className="stack" style={{ gap: 8 }}>
          <div className="feature-meta"><ProjectNote><span className="badge badge-configuration">Configuration</span></ProjectNote><FeatureId id="R9" /><strong>Follow-up reminder</strong></div>
          <ol className="steps">
            <li><span className="who">Step 1 · Staff or advisor</span>Save a task or follow-up with a due date</li>
            <li><span className="who">Step 2 · System</span>Remind the assignee before the due date. For an advising follow-up, remind both the assigned and the backup advisor</li>
            <li><span className="who">Step 3 · Assignee</span>Mark it done when complete</li>
          </ol>
        </div>
        <div className="stack" style={{ gap: 8 }}>
          <div className="feature-meta"><ProjectNote><span className="badge badge-configuration">Configuration</span></ProjectNote><FeatureId id="R4" /><strong>Employer merge review</strong></div>
          <ol className="steps">
            <li><span className="who">Step 1 · System or staff</span>Basic name/contact match, or staff flag a possible duplicate</li>
            <li><span className="who">Step 2 · System</span>Create a merge review case and route it to the Employer Relations Manager</li>
            <li><span className="who">Step 3 · Manager</span>Compare both records; approve or reject</li>
            <li><span className="who">Step 4 · System</span>Record who flagged, who decided, when and the outcome<IdRef ids="R5" /></li>
          </ol>
        </div>
      </section>
    </>
  );
}
