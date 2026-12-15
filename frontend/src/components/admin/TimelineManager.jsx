import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Briefcase,
  GraduationCap,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import api from '../../services/api';

const toDateInput = (value) => {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 10);
};

const formatPeriod = (entry) => {
  const fmt = (val) => {
    if (!val) return '';
    const d = new Date(val);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  };
  const start = fmt(entry.startDate);
  const end = entry.current ? 'Present' : fmt(entry.endDate);
  return [start, end].filter(Boolean).join(' — ');
};

function TimelineModal({ entry, defaultType, onClose, onSaved, notify }) {
  const isEditing = Boolean(entry?._id);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState(() =>
    entry
      ? {
          type: entry.type || 'experience',
          title: entry.title || '',
          organization: entry.organization || '',
          location: entry.location || '',
          startDate: toDateInput(entry.startDate),
          endDate: toDateInput(entry.endDate),
          current: Boolean(entry.current),
          highlightsText: Array.isArray(entry.highlights)
            ? entry.highlights.join('\n')
            : '',
          order: entry.order ?? 0,
        }
      : {
          type: defaultType || 'experience',
          title: '',
          organization: '',
          location: '',
          startDate: '',
          endDate: '',
          current: false,
          highlightsText: '',
          order: 0,
        }
  );

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);

    const payload = {
      type: form.type,
      title: form.title.trim(),
      organization: form.organization.trim(),
      location: form.location.trim(),
      startDate: form.startDate,
      endDate: form.current || !form.endDate ? null : form.endDate,
      current: Boolean(form.current),
      highlights: form.highlightsText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
      order: Number(form.order) || 0,
    };

    try {
      if (isEditing) {
        await api.put(`/api/timeline/${entry._id}`, payload);
        await onSaved('Timeline entry updated');
      } else {
        await api.post('/api/timeline', payload);
        await onSaved('Timeline entry added');
      }
      onClose();
    } catch (err) {
      notify(
        err?.response?.data?.message || 'Failed to save timeline entry.',
        'error'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl"
      >
        <div className="mb-5 flex items-center justify-between border-b border-slate-800 pb-4">
          <h3 className="text-lg font-semibold text-white">
            {isEditing ? 'Edit Timeline Entry' : 'Add Timeline Entry'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-400">
                Type *
              </label>
              <select
                value={form.type}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, type: e.target.value }))
                }
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-sm text-white outline-none focus:border-cyan-500/60"
              >
                <option value="experience">Experience</option>
                <option value="education">Education</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-400">
                Location
              </label>
              <input
                type="text"
                value={form.location}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, location: e.target.value }))
                }
                placeholder="San Francisco, CA / Remote"
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-sm text-white outline-none focus:border-cyan-500/60"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-medium text-slate-400">
                {form.type === 'education' ? 'Degree / Program *' : 'Role / Title *'}
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, title: e.target.value }))
                }
                placeholder={
                  form.type === 'education'
                    ? 'B.S. in Computer Science'
                    : 'Senior Software Engineer'
                }
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-sm text-white outline-none focus:border-cyan-500/60"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-medium text-slate-400">
                {form.type === 'education' ? 'Institution *' : 'Company / Organization *'}
              </label>
              <input
                type="text"
                required
                value={form.organization}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, organization: e.target.value }))
                }
                placeholder={
                  form.type === 'education' ? 'MIT / Stanford' : 'Acme Corp'
                }
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-sm text-white outline-none focus:border-cyan-500/60"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-400">
                Start Date *
              </label>
              <input
                type="date"
                required
                value={form.startDate}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, startDate: e.target.value }))
                }
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-sm text-white outline-none focus:border-cyan-500/60"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-400">
                End Date
              </label>
              <input
                type="date"
                disabled={form.current}
                value={form.current ? '' : form.endDate}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, endDate: e.target.value }))
                }
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-sm text-white outline-none focus:border-cyan-500/60 disabled:opacity-40"
              />
            </div>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-slate-300">
            <input
              type="checkbox"
              checked={form.current}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, current: e.target.checked }))
              }
              className="h-4 w-4 rounded border-slate-700 bg-slate-950 accent-cyan-400"
            />
            <span>Currently active (Present)</span>
          </label>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-400">
              Highlights (one bullet per line)
            </label>
            <textarea
              rows={4}
              value={form.highlightsText}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, highlightsText: e.target.value }))
              }
              placeholder={'Led migration to event-driven microservices\nReduced API p95 latency by 40%'}
              className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-sm text-white outline-none focus:border-cyan-500/60"
            />
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-800 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 hover:border-slate-600 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-60"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{isEditing ? 'Save Changes' : 'Add Entry'}</span>
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

export default function TimelineManager({
  timeline = [],
  refreshPortfolio,
  notify,
}) {
  const [modalEntry, setModalEntry] = useState(null);
  const [defaultType, setDefaultType] = useState('experience');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const experience = useMemo(
    () => timeline.filter((item) => item?.type === 'experience'),
    [timeline]
  );

  const education = useMemo(
    () => timeline.filter((item) => item?.type === 'education'),
    [timeline]
  );

  const openAdd = (type) => {
    setDefaultType(type);
    setModalEntry(null);
    setIsModalOpen(true);
  };

  const openEdit = (entry) => {
    setDefaultType(entry.type);
    setModalEntry(entry);
    setIsModalOpen(true);
  };

  const handleSaved = async (message) => {
    await refreshPortfolio('timeline');
    notify(message);
  };

  const handleDelete = async (entry) => {
    setBusyId(entry._id);
    try {
      await api.delete(`/api/timeline/${entry._id}`);
      setConfirmDeleteId(null);
      await refreshPortfolio('timeline');
      notify(`Deleted "${entry.title}"`);
    } catch (err) {
      notify(
        err?.response?.data?.message || 'Failed to delete timeline entry.',
        'error'
      );
    } finally {
      setBusyId(null);
    }
  };

  const renderGroup = (title, items, type, Icon) => (
    <div className="space-y-3 rounded-2xl border border-slate-800/80 bg-slate-900/50 p-5 backdrop-blur-md">
      <div className="flex items-center justify-between border-b border-slate-800/80 pb-3.5">
        <div className="flex items-center gap-2.5">
          <Icon className="h-4 w-4 text-cyan-400" />
          <h3 className="text-base font-semibold text-white">{title}</h3>
          <span className="rounded-full bg-slate-800 px-2 py-0.5 font-mono text-xs text-slate-300">
            {items.length}
          </span>
        </div>

        <button
          type="button"
          onClick={() => openAdd(type)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add {type === 'experience' ? 'Experience' : 'Education'}</span>
        </button>
      </div>

      {items.length === 0 ? (
        <p className="py-6 text-center text-xs text-slate-400">
          No {type} entries yet.
        </p>
      ) : (
        <div className="space-y-3">
          {items.map((entry) => {
            const isBusy = busyId === entry._id;
            const isConfirming = confirmDeleteId === entry._id;

            return (
              <div
                key={entry._id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/60 p-4 sm:flex-row sm:items-start"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-sm font-semibold text-white">
                      {entry.title}
                    </h4>
                    {entry.current && (
                      <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
                        Current
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-medium text-cyan-400">
                    {entry.organization}
                    {entry.location ? ` · ${entry.location}` : ''}
                  </p>
                  <p className="font-mono text-[11px] text-slate-400">
                    {formatPeriod(entry)}
                  </p>
                  {Array.isArray(entry.highlights) &&
                    entry.highlights.length > 0 && (
                      <p className="pt-1 text-xs text-slate-400">
                        {entry.highlights.length} highlight
                        {entry.highlights.length > 1 ? 's' : ''}
                      </p>
                    )}
                </div>

                <div className="flex items-center gap-1.5 self-end sm:self-start">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => openEdit(entry)}
                    title="Edit Entry"
                    className="rounded-lg border border-slate-800 bg-slate-900 p-2 text-slate-300 hover:border-cyan-500/40 hover:text-cyan-300"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>

                  {isConfirming ? (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleDelete(entry)}
                        className="rounded-lg bg-rose-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-500"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="rounded-lg border border-slate-700 px-2 py-1.5 text-xs text-slate-300"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => setConfirmDeleteId(entry._id)}
                      title="Delete Entry"
                      className="rounded-lg border border-slate-800 bg-slate-900 p-2 text-slate-400 hover:border-rose-500/40 hover:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-800/80 bg-slate-900/50 p-6 backdrop-blur-md">
        <h2 className="text-lg font-semibold text-white">Timeline Manager</h2>
        <p className="mt-1 text-xs text-slate-400">
          Manage your work experience and academic history shown in the portfolio timeline.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {renderGroup('Experience', experience, 'experience', Briefcase)}
        {renderGroup('Education', education, 'education', GraduationCap)}
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <TimelineModal
            key={modalEntry?._id || `new-${defaultType}`}
            entry={modalEntry}
            defaultType={defaultType}
            onClose={() => setIsModalOpen(false)}
            onSaved={handleSaved}
            notify={notify}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
