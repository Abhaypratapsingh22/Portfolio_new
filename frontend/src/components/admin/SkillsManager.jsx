import { useMemo, useState } from 'react';
import { Loader2, Plus, X } from 'lucide-react';
import api from '../../services/api';

const SKILL_CATEGORIES = [
  'Languages',
  'Frontend',
  'Backend',
  'Data & ML',
  'Tools & Cloud',
];

export default function SkillsManager({ skills = [], refreshPortfolio, notify }) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Languages');
  const [adding, setAdding] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const grouped = useMemo(() => {
    const map = new Map();
    SKILL_CATEGORIES.forEach((cat) => map.set(cat, []));
    skills.forEach((skill) => {
      const cat = skill?.category || 'Languages';
      if (!map.has(cat)) {
        map.set(cat, []);
      }
      map.get(cat).push(skill);
    });
    return Array.from(map.entries());
  }, [skills]);

  const handleAdd = async (event) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;

    setAdding(true);
    try {
      await api.post('/api/skills', {
        name: trimmed,
        category,
      });
      setName('');
      await refreshPortfolio('skills');
      notify(`Added "${trimmed}" to ${category}`);
    } catch (err) {
      notify(err?.response?.data?.message || 'Failed to add skill.', 'error');
    } finally {
      setAdding(false);
    }
  };

  const handleDelete = async (skill) => {
    setDeletingId(skill._id);
    try {
      await api.delete(`/api/skills/${skill._id}`);
      await refreshPortfolio('skills');
      notify(`Removed "${skill.name}"`);
    } catch (err) {
      notify(
        err?.response?.data?.message || 'Failed to remove skill.',
        'error'
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-800/80 bg-slate-900/50 p-6 backdrop-blur-md">
        <h2 className="text-lg font-semibold text-white">Skills Manager</h2>
        <p className="mt-1 text-xs text-slate-400">
          Quick-add skills by category or click a chip&apos;s remove icon to delete it.
        </p>

        <form
          onSubmit={handleAdd}
          className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center"
        >
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Skill name (e.g., TypeScript, Docker, PyTorch)"
            className="flex-1 rounded-xl border border-slate-800 bg-slate-950/80 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-500/60"
          />

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl border border-slate-800 bg-slate-950/80 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-500/60"
          >
            {SKILL_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <button
            type="submit"
            disabled={adding}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-500/20 transition-all hover:bg-cyan-400 disabled:opacity-60"
          >
            {adding ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
            <span>Add Skill</span>
          </button>
        </form>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {grouped.map(([cat, items]) => (
          <div
            key={cat}
            className="rounded-2xl border border-slate-800/80 bg-slate-900/50 p-5 backdrop-blur-md"
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">{cat}</h3>
              <span className="rounded-full bg-slate-800 px-2 py-0.5 font-mono text-xs text-slate-300">
                {items.length}
              </span>
            </div>

            {items.length === 0 ? (
              <p className="text-xs text-slate-500">No skills in {cat} yet.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {items.map((skill) => {
                  const isDeleting = deletingId === skill._id;
                  return (
                    <span
                      key={skill._id}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-950/80 py-1.5 pr-2 pl-3 text-xs font-medium text-slate-200"
                    >
                      <span>{skill.name}</span>
                      <button
                        type="button"
                        disabled={isDeleting}
                        onClick={() => handleDelete(skill)}
                        aria-label={`Remove ${skill.name}`}
                        className="rounded p-0.5 text-slate-500 transition-colors hover:bg-rose-500/20 hover:text-rose-300 disabled:opacity-40"
                      >
                        {isDeleting ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          <X className="h-3 w-3" />
                        )}
                      </button>
                    </span>
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
