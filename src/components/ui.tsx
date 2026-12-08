import type { ReactNode } from 'react';
import { useStore } from '../store';
import type { Category } from '../types';

/**
 * Project-note markers inside data values, e.g. "(sample)", "(sample date)", "(demo role)",
 * "(this session)", "(Sprint 1 proposal)". Hidden in the clean CRM view; the data itself is unchanged.
 */
const NOTE_SUFFIX = /\s*\((?:sample(?: date)?|demo(?: role)?|this session|sprint \d+ proposal|simulated[^)]*)\)/gi;

/** Display text for the clean CRM view: drops project-note markers; a value that is only a project date becomes "—". */
export function cleanText(text: string) {
  const s = text.replace(NOTE_SUFFIX, '').trim().replace(/^demo administrator$/i, 'Administrator');
  return /^(?:sprint \d+|sample date)$/i.test(s) ? '—' : s;
}

/** Returns a function that shows a data value as is with project notes on, or cleaned with them off. */
export function useClean() {
  const { showNotes } = useStore();
  return (text: string) => (showNotes ? text : cleanText(text));
}

/** Renders its content only while "Show project notes" is on. */
export function ProjectNote({ children }: { children: ReactNode }) {
  const { showNotes } = useStore();
  return showNotes ? <>{children}</> : null;
}

/** Feature ID tag (R1 to R14, A1). Shown only while "Show project notes" is on. */
export function FeatureId({ id, onDark }: { id: string; onDark?: boolean }) {
  const { showNotes } = useStore();
  if (!showNotes) return null;
  return <span className={`feature-id${onDark ? ' on-dark' : ''}`}>{id}</span>;
}

/** Inline ID reference in body text, e.g. " (R3)". Renders nothing while IDs are hidden. */
export function IdRef({ ids }: { ids: string }) {
  const { showNotes } = useStore();
  return showNotes ? <> ({ids})</> : null;
}

/** Removes ID references such as " (R12)" or "(R14, " from a text label while IDs are hidden. */
export function stripIds(text: string) {
  return text
    .replace(/\s*\((?:R\d{1,2}|A1)(?:,\s*(?:R\d{1,2}|A1))*\)/g, '')
    .replace(/\((?:R\d{1,2}|A1)(?:,\s*(?:R\d{1,2}|A1))*,\s*/g, '(');
}

const BADGE_HELP: Record<Category, string> = {
  Configuration: 'Typical built-in CRM setting (team assumption)',
  Customization: 'Needs custom work or an add-on inside the CRM (team assumption)',
  Integration: 'Depends on a university system connection (team assumption)',
};

export function CategoryBadge({ category }: { category: Category }) {
  const { showNotes } = useStore();
  if (!showNotes) return null;
  return (
    <span className={`badge badge-${category.toLowerCase()}`} title={BADGE_HELP[category]}>
      {category}
    </span>
  );
}

/** A feature block: title + exactly one category badge + feature ID. */
export function Feature({
  id, title, category, description, children, actions,
}: {
  id: string;
  title: string;
  category: Category;
  description?: ReactNode;
  children: ReactNode;
  actions?: ReactNode;
}) {
  const { showNotes } = useStore();
  return (
    <section className="card feature" aria-labelledby={`f-${id}-${title}`}>
      <header className="feature-head">
        <div>
          {showNotes && (
            <div className="feature-meta">
              <CategoryBadge category={category} />
              <FeatureId id={id} />
            </div>
          )}
          <h2 id={`f-${id}-${title}`}>{title}</h2>
          {showNotes && description && <p className="muted">{description}</p>}
        </div>
        {actions && <div className="feature-actions">{actions}</div>}
      </header>
      {children}
    </section>
  );
}

export const SAMPLE_LABEL = 'Sample (team-created)';

/** Label for records the team added for the M4 merge review examples. */
export function SampleTag() {
  const { showNotes } = useStore();
  if (!showNotes) return null;
  return <span className="sample-tag">{SAMPLE_LABEL}</span>;
}

export function LockedPlaceholder({ what, why }: { what: string; why?: string }) {
  return (
    <div className="locked" role="note">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
        strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="5" y="11" width="14" height="10" rx="2" />
        <path d="M8 11V7a4 4 0 0 1 8 0v4" />
      </svg>
      <div>
        <strong>Hidden: your role has no access to {what}.</strong>
        {why && <div className="muted small">{why}</div>}
      </div>
    </div>
  );
}

export function Pill({ value }: { value: string }) {
  const cls =
    value === 'Active' || value === 'Approved' || value.startsWith('Done') || value === 'Matches' ? 'pill pill-active'
      : value === 'Dormant' || value === 'Rejected' || value === '(none)' ? 'pill pill-dormant'
        : value.startsWith('Pending') || value === 'Open' || value === 'Not connected'
          || value === 'Needs review' || value === 'Differs' || value === 'Blocked' ? 'pill pill-pending'
          : 'pill pill-blue';
  return <span className={cls}>{value}</span>;
}

export function PageHead({ eyebrow, title, sub }: { eyebrow: string; title: string; sub?: string }) {
  return (
    <div className="page-head">
      <div className="eyebrow">{eyebrow}</div>
      <h1>{title}</h1>
      {sub && <p className="muted lead">{sub}</p>}
    </div>
  );
}

export function ReadOnlyNote({ children }: { children: ReactNode }) {
  return <div className="note-info">{children}</div>;
}

export interface Tile {
  label: string;
  value: string;
  sub: string;
}

/** A row of metric tiles: label, large value, one line of context. */
export function Tiles({ tiles }: { tiles: Tile[] }) {
  return (
    <div className="tiles">
      {tiles.map((t) => (
        <div key={t.label} className="tile">
          <span className="tile-label">{t.label}</span>
          <span className="tile-value">{t.value}</span>
          {t.sub && <span className="tile-sub">{t.sub}</span>}
        </div>
      ))}
    </div>
  );
}
