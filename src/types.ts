export type RoleId =
  | 'staff'
  | 'manager'
  | 'advisorAssigned'
  | 'advisorBackup'
  | 'advisorOther'
  | 'director'
  | 'it'
  | 'admin';

export type MatrixColumn = 'staff' | 'manager' | 'advisor' | 'director' | 'it' | 'admin';

export interface Role {
  id: RoleId;
  label: string;
  user: string;
  matrixColumn: MatrixColumn;
}

export type Category = 'Configuration' | 'Customization' | 'Integration';

export interface Person {
  name: string;
  title: string;
  email: string;
}

export interface Employer {
  id: string;
  name: string;
  aliases: string[];
  owner: Person;
  contacts: Person[];
  contactNote?: string;
  relationshipStatus: string;
  recruitingStage: string;
  /** Latest "Last Activity" from the case packet spreadsheet (no year or type given). */
  importedLastActivity?: string;
  /** M4: sample record created by the team (not from the case packet). */
  sample?: boolean;
  /** Free-text note on the record (used by the M4 sample records). */
  recordNote?: string;
}

export interface EventDetails {
  participation: string;
  representative: string;
  source: string;
  lastImported: string;
}

export interface Activity {
  id: string;
  employerId: string;
  date: string;
  type: string;
  title: string;
  body: string;
  loggedBy?: string;
  event?: EventDetails;
  /** Sample record created by the team (not from the case packet). */
  sample?: boolean;
}

export interface Task {
  id: string;
  employerId?: string;
  title: string;
  assignedTo: string;
  due: string;
  reminder: string;
  status: 'Open' | 'Done';
  /** Sample record created by the team (not from the case packet). */
  sample?: boolean;
}

export interface AdvisingNote {
  date: string;
  type: string;
  title: string;
  body: string;
  author: string;
  followUp?: string;
}

export interface AdvisingCase {
  id: string;
  student: string;
  assignedAdvisor: string;
  assignedAdvisorEmail: string;
  backupAdvisor: string;
  accessRoles: RoleId[];
  notes: AdvisingNote[];
  followUps: Task[];
}

/** One entry in the advising-note access log (R14). Holds no note content. */
export interface NoteAccessEntry {
  id: string;
  caseId: string;
  who: string;
  role: string;
  action: 'Opened case' | 'Added note' | 'Blocked: no access';
  at: string;
}

/** One change made on the Advisor assignment page (session only). */
export interface AssignmentChange {
  id: string;
  at: string;
  caseId: string;
  by: string;
  assignedFrom: string;
  assignedTo: string;
  backupFrom: string;
  backupTo: string;
}

/** Approval state of the "Active employer" rule (R10), for this browser session. */
export interface RuleState {
  status: 'Pending Director approval' | 'Approved';
  approvedBy?: string;
  approvedAt?: string;
}

export interface MergeReview {
  id: string;
  recordA: string;
  recordB: string;
  flagSource: string;
  flaggedBy: string;
  flaggedAt: string;
  routedTo: string;
  status: 'Pending manager decision' | 'Approved' | 'Rejected';
  decidedBy?: string;
  decidedAt?: string;
  outcome?: string;
  /** M4: sample case created by the team (not from the case packet). */
  sample?: boolean;
}
