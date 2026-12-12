/**
 * Sanctuary Dashboard — adapted from Stitch caregiver_sanctuary_dashboard.
 *
 * Sections:
 *   - Daily Insight: a "Communication Progress" clarity ring + AI-style summary
 *   - Active Boards: the caregiver's boards as soft list rows
 *   - Care Journal: mindful reflections (reads/writes via the CareNote API)
 *
 * Communication Progress is derived from real data (share of icons that have
 * a recorded audio clip), so it's meaningful without a new analytics backend.
 */
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { useAuth } from '../context/AuthContext';
import {
  boards as boardApi,
  icons as iconApi,
  children as childApi,
  journal as journalApi,
} from '../api/endpoints';
import { toast } from '../components/Toaster';

const Icon = ({ name, className = '' }) => (
  <span className={`material-symbols-outlined ${className}`} aria-hidden>{name}</span>
);

const BOARD_ICONS = ['restaurant', 'park', 'bedtime', 'school', 'pets', 'favorite'];

function timeAgo(iso) {
  if (!iso) return '';
  const diff = (Date.now() - new Date(iso)) / 1000;
  if (diff < 86400)      return 'Today';
  if (diff < 86400 * 2)  return 'Yesterday';
  return new Date(iso).toLocaleDateString(undefined, { weekday: 'long' });
}

/* SVG progress ring */
function ClarityRing({ percent }) {
  const r = 70, c = 2 * Math.PI * r;
  const off = c - (percent / 100) * c;
  return (
    <div className="relative w-44 h-44">
      <svg viewBox="0 0 160 160" className="w-full h-full vb-ring">
        <circle cx="80" cy="80" r={r} fill="none" stroke="#E2E3E0" strokeWidth="14" />
        <circle cx="80" cy="80" r={r} fill="none" stroke="#52625D" strokeWidth="14"
                strokeLinecap="round" strokeDasharray={c} strokeDashoffset={off}
                style={{ transition: 'stroke-dashoffset 1s ease' }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-serif-display text-3xl font-bold text-on-surface">{percent}%</span>
        <span className="text-xs uppercase tracking-widest text-on-surface-variant">Clarity</span>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [boards, setBoards] = useState([]);
  const [children, setChildren] = useState([]);
  const [clarity, setClarity] = useState(0);
  const [insight, setInsight] = useState('');
  const [notes, setNotes] = useState([]);
  const [draft, setDraft] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    boardApi.list().then(({ data }) => setBoards(data.results ?? data)).catch(() => {});
    childApi.list().then(({ data }) => setChildren(data.results ?? data)).catch(() => {});

    // Communication Progress = % of icons that have a recorded voice clip.
    iconApi.list().then(({ data }) => {
      const list = data.results ?? data;
      if (list.length) {
        const withAudio = list.filter((i) => i.audio).length;
        const pct = Math.round((withAudio / list.length) * 100);
        setClarity(pct);
        setInsight(`${withAudio} of ${list.length} cards now play a recorded voice. `
          + `Boards with personal audio help your child recognise words faster.`);
      } else {
        setClarity(0);
        setInsight('Add cards with recorded audio to start tracking communication clarity.');
      }
    }).catch(() => {});

    // Care journal (optional backend; fails soft to empty)
    journalApi?.list?.()
      .then(({ data }) => setNotes((data.results ?? data).slice(0, 3)))
      .catch(() => {});
  }, []);

  const activeChild = children[0];
  const saveNote = async () => {
    if (!draft.trim()) return;
    setSaving(true);
    try {
      const { data } = await journalApi.create({
        text: draft.trim(),
        child: activeChild?.id || null,
      });
      setNotes((n) => [data, ...n].slice(0, 3));
      setDraft('');
      toast.success('Reflection saved.');
    } catch {
      // Backend not present yet → keep it locally so the demo still flows
      setNotes((n) => [{ id: Date.now(), text: draft.trim(),
                         created_at: new Date().toISOString() }, ...n].slice(0, 3));
      setDraft('');
      toast.info('Saved locally (Care Journal backend not enabled).');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">

      {/* ===== Top row: Daily Insight + Active Boards ===== */}
      <div className="grid lg:grid-cols-[1fr_340px] gap-6 items-start">

        {/* Daily Insight */}
        <div className="vb-card">
          <div className="flex items-start justify-between mb-2">
            <span className="vb-chip bg-tertiary-container text-on-tertiary-container">
              Daily Insight
            </span>
            <div className="w-10 h-10 rounded-full bg-sanctuary-sky flex items-center
                            justify-center text-primary">
              <Icon name="monitoring" />
            </div>
          </div>
          <h2 className="font-serif-display text-3xl font-bold text-on-surface mb-5">
            Communication Progress
          </h2>

          <div className="flex flex-col sm:flex-row items-center gap-6">
            <ClarityRing percent={clarity} />
            <div className="flex-1">
              <p className="font-serif-display italic text-lg text-on-surface-variant
                            leading-relaxed mb-4">
                “{insight}”
              </p>
              <div className="flex flex-wrap gap-2">
                <span className="vb-chip bg-tertiary-container/60 text-on-tertiary-container">
                  {boards.length} {boards.length === 1 ? 'board' : 'boards'} active
                </span>
                <span className="vb-chip bg-secondary-container text-on-secondary-container">
                  {children.length} {children.length === 1 ? 'child' : 'children'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Active Boards */}
        <div className="vb-card">
          <h2 className="font-serif-display text-2xl font-bold text-on-surface mb-5">
            Active Boards
          </h2>

          {boards.length === 0 ? (
            <p className="text-sm text-on-surface-variant py-4">
              No boards yet. Create your first one below.
            </p>
          ) : (
            <div className="flex flex-col gap-2 mb-4">
              {boards.slice(0, 3).map((b, i) => (
                <Link key={b.id} to={`/boards/${b.id}/edit`}
                      className="flex items-center gap-3 p-3 rounded-2xl
                                 hover:bg-surface-container transition-colors">
                  <div className="w-11 h-11 rounded-full bg-primary-fixed flex items-center
                                  justify-center text-primary shrink-0">
                    <Icon name={BOARD_ICONS[i % BOARD_ICONS.length]} />
                  </div>
                  <div className="min-w-0">
                    <div className="font-semibold text-on-surface truncate">{b.name}</div>
                    <div className="text-xs text-on-surface-variant">
                      {(b.items?.length ?? 0)} icons · {b.rows}×{b.cols}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}

          <Link to="/boards/new"
                className="flex items-center justify-center gap-2 w-full py-3 rounded-2xl
                           border-2 border-dashed border-outline-variant
                           text-on-surface-variant font-semibold
                           hover:border-primary hover:text-primary transition-colors">
            <Icon name="add" /> New Board
          </Link>
        </div>
      </div>

      {/* ===== Care Journal ===== */}
      <div className="vb-card">
        <div className="grid md:grid-cols-[300px_1fr] gap-6">
          <div>
            <h2 className="font-serif-display text-2xl font-bold text-on-surface mb-2">
              Care Journal
            </h2>
            <p className="text-on-surface-variant text-sm mb-5">
              Capture the soft moments and small victories. This space is for your
              mindful reflections.
            </p>
            <div className="border-l-2 border-primary-fixed pl-4 flex flex-col gap-4">
              {notes.length === 0 ? (
                <p className="text-sm text-on-surface-variant italic">
                  No entries yet. Your first reflection will appear here.
                </p>
              ) : notes.map((n) => (
                <div key={n.id}>
                  <div className="text-[11px] uppercase tracking-wide text-on-surface-variant">
                    {timeAgo(n.created_at)}
                  </div>
                  <div className="font-semibold text-on-surface text-sm">
                    “{n.text}”
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-surface-container rounded-2xl p-4 flex flex-col">
            <textarea value={draft} onChange={(e) => setDraft(e.target.value)}
                      placeholder="Start writing your thoughts for today…"
                      className="flex-1 min-h-[140px] bg-transparent resize-none outline-none
                                 text-on-surface placeholder:text-on-surface-variant/70" />
            <div className="flex items-center justify-end gap-2 pt-2">
              <button className="w-10 h-10 rounded-full flex items-center justify-center
                                 text-on-surface-variant hover:bg-surface-container-high"
                      title="Voice note (coming soon)">
                <Icon name="mic" />
              </button>
              <button onClick={saveNote} disabled={saving || !draft.trim()}
                      className="px-5 py-2.5 rounded-full bg-secondary text-on-secondary
                                 font-semibold hover:opacity-90 disabled:opacity-50">
                {saving ? 'Saving…' : 'Save Note'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
