// In-memory session state. Nothing is saved to a server; a page reload resets the
// sample data. Only the selected role is remembered (localStorage, guarded).
import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import rolesData from './data/roles.json';
import employersData from './data/employers.json';
import activitiesData from './data/activities.json';
import advisingData from './data/advising.json';
import mergeData from './data/mergeReviews.json';
import { SETTINGS_FIXED } from './access';
import type {
  AdvisingCase, Activity, AssignmentChange, Employer, MergeReview, NoteAccessEntry, Role, RoleId, RuleState, Task,
} from './types';

export const ROLES = rolesData as Role[];

const ROLE_KEY = 'fcs-crm-role';

function readRole(): RoleId {
  try {
    const v = window.localStorage.getItem(ROLE_KEY);
    if (v && ROLES.some((r) => r.id === v)) return v as RoleId;
  } catch {
    /* storage unavailable: fall back to default */
  }
  return 'staff';
}

function writeRole(r: RoleId) {
  try {
    window.localStorage.setItem(ROLE_KEY, r);
  } catch {
    /* ignore */
  }
}

function nowLabel() {
  return new Date().toLocaleString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit',
  }) + ' (this session)';
}

interface Store {
  role: Role;
  setRole: (id: RoleId) => void;
  employers: Employer[];
  /** Employer activities (timeline). Session state: a reload restores activities.json. */
  activities: Activity[];
  addActivity: (a: NewActivity) => void;
  updateEmployer: (id: string, patch: Partial<Employer>) => void;
  tasks: Task[];
  toggleTask: (id: string) => void;
  advisingCases: AdvisingCase[];
  toggleFollowUp: (caseId: string, fuId: string) => void;
  /** Director sets a case's assigned and backup advisor (session only). */
  assignAdvisors: (caseId: string, assigned: string, backup: string) => void;
  assignmentLog: AssignmentChange[];
  mergeReviews: MergeReview[];
  flagDuplicate: (a: string, b: string, note: string) => void;
  decideMerge: (id: string, approve: boolean) => void;
  addNote: (caseId: string, note: NewNote) => void;
  settingsRoles: RoleId[];
  setSettingsAccess: (id: RoleId, on: boolean) => void;
  /** R10: approval of the active-employer rule (session only). */
  rule: RuleState;
  approveRule: () => void;
  /** R14: who opened, or was blocked from, an advising case. No note content is stored. */
  noteLog: NoteAccessEntry[];
  logNoteAccess: (caseId: string, action: NoteAccessEntry['action']) => void;
  /** "Show project notes": feature IDs, badges, descriptions, sample tags and project pages. Memory only, off on every page load (clean CRM view). */
  showNotes: boolean;
  setShowNotes: (on: boolean) => void;
}

export interface NewActivity {
  employerId: string;
  type: string;
  date: string;
  title: string;
  body: string;
}

export interface NewNote {
  date: string;
  type: string;
  title: string;
  body: string;
  followUp: string;
  followUpDue: string;
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [roleId, setRoleId] = useState<RoleId>(readRole);
  const [employers, setEmployers] = useState<Employer[]>(employersData as Employer[]);
  const [tasks, setTasks] = useState<Task[]>(activitiesData.tasks as Task[]);
  const [activities, setActivities] = useState<Activity[]>(activitiesData.activities as Activity[]);
  const [advisingCases, setAdvising] = useState<AdvisingCase[]>(advisingData as AdvisingCase[]);
  const [mergeReviews, setMerge] = useState<MergeReview[]>(mergeData as MergeReview[]);
  const [settingsRoles, setSettingsRoles] = useState<RoleId[]>(SETTINGS_FIXED);
  const [rule, setRule] = useState<RuleState>({ status: 'Pending Director approval' });
  const [noteLog, setNoteLog] = useState<NoteAccessEntry[]>([]);
  const [assignmentLog, setAssignmentLog] = useState<AssignmentChange[]>([]);
  const [showNotes, setShowNotes] = useState(false);

  const value = useMemo<Store>(() => {
    const role = ROLES.find((r) => r.id === roleId) ?? ROLES[0];
    const log = (caseId: string, action: NoteAccessEntry['action']) =>
      setNoteLog((list) => [
        { id: `log-${Date.now()}-${list.length}`, caseId, who: role.user, role: role.label, action, at: nowLabel() },
        ...list,
      ]);
    return {
      role,
      setRole: (id) => { setRoleId(id); writeRole(id); },
      employers,
      activities,
      addActivity: (a) =>
        setActivities((list) => [...list, {
          id: `act-${Date.now()}-${list.length}`, employerId: a.employerId, date: a.date, type: a.type,
          title: a.title.trim(), body: a.body.trim(), loggedBy: role.user,
        }]),
      updateEmployer: (id, patch) =>
        setEmployers((list) => list.map((e) => (e.id === id ? { ...e, ...patch } : e))),
      tasks,
      toggleTask: (id) =>
        setTasks((list) => list.map((t) => (t.id === id ? { ...t, status: t.status === 'Open' ? 'Done' : 'Open' } : t))),
      advisingCases,
      toggleFollowUp: (caseId, fuId) =>
        setAdvising((list) => list.map((c) => c.id !== caseId ? c : {
          ...c,
          followUps: c.followUps.map((f) => f.id === fuId ? { ...f, status: f.status === 'Open' ? 'Done' : 'Open' } : f),
        })),
      assignAdvisors: (caseId, assigned, backup) => {
        const c = advisingCases.find((x) => x.id === caseId);
        if (!c || assigned === backup || (assigned === c.assignedAdvisor && backup === c.backupAdvisor)) return;
        // Only the starting assigned advisor's email is known; no email is invented for others.
        const orig = (advisingData as AdvisingCase[]).find((x) => x.id === caseId);
        const email = orig && assigned === orig.assignedAdvisor ? orig.assignedAdvisorEmail : '';
        setAdvising((list) => list.map((x) => x.id !== caseId ? x
          : { ...x, assignedAdvisor: assigned, assignedAdvisorEmail: email, backupAdvisor: backup }));
        setAssignmentLog((list) => [{
          id: `as-${Date.now()}-${list.length}`, at: nowLabel(), caseId, by: role.user,
          assignedFrom: c.assignedAdvisor, assignedTo: assigned, backupFrom: c.backupAdvisor, backupTo: backup,
        }, ...list]);
      },
      assignmentLog,
      mergeReviews,
      flagDuplicate: (a, b, note) =>
        setMerge((list) => [
          {
            id: `MR-${String(list.length + 1).padStart(4, '0')}`,
            recordA: a,
            recordB: b,
            flagSource: note.trim() ? `Staff: ${note.trim()}` : 'Staff: flagged as a possible duplicate',
            flaggedBy: role.user,
            flaggedAt: nowLabel(),
            routedTo: 'Employer Relations Manager',
            status: 'Pending manager decision',
          },
          ...list,
        ]),
      decideMerge: (id, approve) => {
        const c = mergeReviews.find((m) => m.id === id);
        if (!c) return;
        let outcome = 'Rejected: records stay separate';
        if (approve) {
          // Surviving record = recordA, merged record = recordB, each matched by name or alias.
          const find = (n: string) => employers.find((e) =>
            [e.name, ...e.aliases].some((v) => v.trim().toLowerCase() === n.trim().toLowerCase()));
          const keep = find(c.recordA);
          const gone = find(c.recordB);
          if (keep && gone && keep.id !== gone.id) {
            setEmployers((list) => list.filter((e) => e.id !== gone.id).map((e) => e.id !== keep.id ? e : {
              ...e,
              aliases: [...new Set([...e.aliases, gone.name, ...gone.aliases])].filter((a) => a !== e.name),
              contacts: [...e.contacts, ...gone.contacts.filter((g) => !e.contacts.some((k) => k.name === g.name))],
            }));
            setTasks((list) => list.map((t) => (t.employerId === gone.id ? { ...t, employerId: keep.id } : t)));
            setActivities((list) => list.map((x) => (x.employerId === gone.id ? { ...x, employerId: keep.id } : x)));
            outcome = `Merged into ${keep.name}; ${gone.name} kept as an alias`;
          } else if (keep && gone) {
            outcome = `Approved: ${c.recordA} and ${c.recordB} are already one record`;
          } else {
            outcome = 'Approved: no matching employer records to merge';
          }
        }
        setMerge((list) => list.map((m) => m.id !== id ? m : {
          ...m,
          status: approve ? 'Approved' : 'Rejected',
          decidedBy: role.user,
          decidedAt: nowLabel(),
          outcome,
        }));
      },
      addNote: (caseId, n) => {
        log(caseId, 'Added note');
        setAdvising((list) => list.map((c) => {
          if (c.id !== caseId) return c;
          const fu = n.followUp.trim();
          return {
            ...c,
            notes: [{ date: n.date, type: n.type, title: n.title.trim(), body: n.body.trim(), author: role.user, followUp: fu || undefined }, ...c.notes],
            followUps: fu
              ? [...c.followUps, {
                id: `fu-${Date.now()}`,
                title: fu,
                assignedTo: role.user,
                due: n.followUpDue ? formatDate(n.followUpDue) : 'No due date set',
                reminder: n.followUpDue ? '1 day before due date (sample)' : 'None',
                status: 'Open',
              }]
              : c.followUps,
          };
        }));
      },
      settingsRoles,
      setSettingsAccess: (id, on) =>
        setSettingsRoles((list) => SETTINGS_FIXED.includes(id) ? list
          : on ? [...new Set([...list, id])] : list.filter((x) => x !== id)),
      rule,
      approveRule: () => setRule({ status: 'Approved', approvedBy: role.user, approvedAt: nowLabel() }),
      noteLog,
      logNoteAccess: log,
      showNotes,
      setShowNotes,
    };
  }, [roleId, employers, activities, tasks, advisingCases, mergeReviews, settingsRoles, rule, noteLog, assignmentLog, showNotes]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore outside StoreProvider');
  return s;
}

export function formatDate(iso: string, upper = false) {
  const d = new Date(iso + 'T12:00:00');
  const s = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  return upper ? s.toUpperCase() : s;
}
