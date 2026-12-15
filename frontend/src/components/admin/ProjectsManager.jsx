import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  FolderGit2,
  Loader2,
  Pencil,
  Plus,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import api from '../../services/api';
import CloudinaryUploader from './CloudinaryUploader';

const slugify = (value) =>
  String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const emptyProjectForm = (nextOrder = 0) => ({
  title: '',
  slug: '',
  category: '',
  summary: '',
  description: '',
  techStackInput: '',
  imageUrl: '',
  liveUrl: '',
  repoUrl: '',
  featured: false,
  order: nextOrder,
});

function ProjectModal({ project, nextOrder, onClose, onSaved, notify }) {
  const isEditing = Boolean(project?._id);
  const [slugEdited, setSlugEdited] = useState(isEditing);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState(() =>
    project
      ? {
          title: project.title || '',
          slug: project.slug || '',
          category: project.category || '',
          summary: project.summary || '',
          description: project.description || '',
          techStackInput: Array.isArray(project.techStack)
            ? project.techStack.join(', ')
            : '',
          imageUrl: project.imageUrl || '',
          liveUrl: project.liveUrl || '',
          repoUrl: project.repoUrl || '',
          featured: Boolean(project.featured),
          order: project.order ?? 0,
        }
      : emptyProjectForm(nextOrder)
  );

  const handleTitleChange = (value) => {
    setForm((prev) => ({
      ...prev,
      title: value,
      slug: slugEdited ? prev.slug : slugify(value),
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);

    const payload = {
      title: form.title.trim(),
      slug: slugify(form.slug || form.title),
      category: form.category.trim(),
      summary: form.summary.trim(),
      description: form.description.trim(),
      techStack: form.techStackInput
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
      imageUrl: form.imageUrl.trim(),
      liveUrl: form.liveUrl.trim(),
      repoUrl: form.repoUrl.trim(),
      featured: Boolean(form.featured),
      order: Number(form.order) || 0,
    };

    try {
      if (isEditing) {
        await api.put(`/api/projects/${project._id}`, payload);
        await onSaved('Project updated');
      } else {
        await api.post('/api/projects', payload);
        await onSaved('Project created');
      }
      onClose();
    } catch (err) {
      notify(
        err?.response?.data?.message || 'Failed to save project.',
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
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl"
      >
        <div className="mb-5 flex items-center justify-between border-b border-slate-800 pb-4">
          <h3 className="text-lg font-semibold text-white">
            {isEditing ? 'Edit Project' : 'Add New Project'}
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
                Title *
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="Realtime Analytics Engine"
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-sm text-white outline-none focus:border-cyan-500/60"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-400">
                Slug *
              </label>
              <input
                type="text"
                required
                value={form.slug}
                onChange={(e) => {
                  setSlugEdited(true);
                  setForm((prev) => ({ ...prev, slug: e.target.value }));
                }}
                placeholder="realtime-analytics-engine"
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 font-mono text-sm text-white outline-none focus:border-cyan-500/60"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-400">
                Category
              </label>
              <input
                type="text"
                value={form.category}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, category: e.target.value }))
                }
                placeholder="Full-Stack / AI / Systems"
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-sm text-white outline-none focus:border-cyan-500/60"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-400">
                Tech Stack (comma-separated)
              </label>
              <input
                type="text"
                value={form.techStackInput}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    techStackInput: e.target.value,
                  }))
                }
                placeholder="React, Node.js, MongoDB, Socket.IO"
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-sm text-white outline-none focus:border-cyan-500/60"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-400">
              Summary *
            </label>
            <input
              type="text"
              required
              value={form.summary}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, summary: e.target.value }))
              }
              placeholder="One-line elevator pitch shown on the card"
              className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-sm text-white outline-none focus:border-cyan-500/60"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-400">
              Description
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, description: e.target.value }))
              }
              placeholder="Architecture details, impact metrics, and engineering highlights..."
              className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-sm text-white outline-none focus:border-cyan-500/60"
            />
          </div>

          <CloudinaryUploader
            label="Project Screenshot"
            value={form.imageUrl}
            onChange={(url) => setForm((prev) => ({ ...prev, imageUrl: url }))}
            accept="image/*"
            helperText="Drop screenshot here or click to upload"
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-400">
                Live Demo URL
              </label>
              <input
                type="url"
                value={form.liveUrl}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, liveUrl: e.target.value }))
                }
                placeholder="https://app.example.com"
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-sm text-white outline-none focus:border-cyan-500/60"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-400">
                GitHub Repo URL
              </label>
              <input
                type="url"
                value={form.repoUrl}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, repoUrl: e.target.value }))
                }
                placeholder="https://github.com/user/repo"
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-sm text-white outline-none focus:border-cyan-500/60"
              />
            </div>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2.5 pt-1 text-sm text-slate-300">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, featured: e.target.checked }))
              }
              className="h-4 w-4 rounded border-slate-700 bg-slate-950 accent-cyan-400"
            />
            <span>Highlight as Featured Project</span>
          </label>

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
              <span>{isEditing ? 'Save Changes' : 'Create Project'}</span>
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

export default function ProjectsManager({
  projects = [],
  refreshPortfolio,
  notify,
}) {
  const [modalProject, setModalProject] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const openCreateModal = () => {
    setModalProject(null);
    setIsModalOpen(true);
  };

  const openEditModal = (project) => {
    setModalProject(project);
    setIsModalOpen(true);
  };

  const handleSaved = async (message) => {
    await refreshPortfolio('projects');
    notify(message);
  };

  const handleToggleFeatured = async (project) => {
    setBusyId(project._id);
    try {
      await api.put(`/api/projects/${project._id}`, {
        featured: !project.featured,
      });
      await refreshPortfolio('projects');
      notify(
        !project.featured
          ? `"${project.title}" marked as featured`
          : `"${project.title}" removed from featured`
      );
    } catch (err) {
      notify(
        err?.response?.data?.message || 'Failed to update featured status.',
        'error'
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleReorder = async (index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= projects.length) return;

    const reordered = [...projects];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);

    const orderedIds = reordered.map((item) => item._id);
    setBusyId(moved._id);

    try {
      await api.patch('/api/projects/reorder', { orderedIds });
      await refreshPortfolio('projects');
      notify('Project order updated');
    } catch (err) {
      notify(
        err?.response?.data?.message || 'Failed to reorder projects.',
        'error'
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (project) => {
    setBusyId(project._id);
    try {
      await api.delete(`/api/projects/${project._id}`);
      setConfirmDeleteId(null);
      await refreshPortfolio('projects');
      notify(`Deleted "${project.title}"`);
    } catch (err) {
      notify(
        err?.response?.data?.message || 'Failed to delete project.',
        'error'
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800/80 bg-slate-900/50 p-6 backdrop-blur-md">
        <div>
          <h2 className="text-lg font-semibold text-white">Projects Manager</h2>
          <p className="mt-1 text-xs text-slate-400">
            Reorder, feature, or edit showcase projects. Changes broadcast immediately.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-500/20 transition-all hover:bg-cyan-400"
        >
          <Plus className="h-4 w-4" />
          <span>Add Project</span>
        </button>
      </div>

      {projects.length === 0 ? (
        <div className="rounded-2xl border border-slate-800/80 bg-slate-900/40 p-10 text-center text-sm text-slate-400">
          No projects yet. Click &ldquo;Add Project&rdquo; to create your first one.
        </div>
      ) : (
        <div className="space-y-3">
          {projects.map((project, index) => {
            const isBusy = busyId === project._id;
            const isConfirming = confirmDeleteId === project._id;

            return (
              <div
                key={project._id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-800/80 bg-slate-900/50 p-4 backdrop-blur-md sm:flex-row sm:items-center"
              >
                <div className="flex min-w-0 items-center gap-4">
                  <div className="h-14 w-20 shrink-0 overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
                    {project.imageUrl ? (
                      <img
                        src={project.imageUrl}
                        alt={project.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-slate-700">
                        <FolderGit2 className="h-5 w-5" />
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="truncate text-sm font-semibold text-white sm:text-base">
                        {project.title}
                      </h3>
                      {project.category && (
                        <span className="rounded-full border border-slate-800 bg-slate-950 px-2 py-0.5 text-[11px] text-slate-300">
                          {project.category}
                        </span>
                      )}
                      {project.featured && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/30 bg-amber-500/10 px-2 py-0.5 text-[11px] font-medium text-amber-300">
                          <Star className="h-3 w-3 fill-amber-300" />
                          Featured
                        </span>
                      )}
                    </div>
                    <p className="truncate text-xs text-slate-400">
                      {project.summary}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 self-end sm:self-center">
                  <button
                    type="button"
                    disabled={index === 0 || isBusy}
                    onClick={() => handleReorder(index, -1)}
                    title="Move Up"
                    className="rounded-lg border border-slate-800 bg-slate-950/70 p-2 text-slate-300 transition-colors hover:border-slate-700 hover:text-white disabled:opacity-35"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={index === projects.length - 1 || isBusy}
                    onClick={() => handleReorder(index, 1)}
                    title="Move Down"
                    className="rounded-lg border border-slate-800 bg-slate-950/70 p-2 text-slate-300 transition-colors hover:border-slate-700 hover:text-white disabled:opacity-35"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleToggleFeatured(project)}
                    title={project.featured ? 'Unfeature' : 'Feature'}
                    className={`rounded-lg border p-2 transition-colors ${
                      project.featured
                        ? 'border-amber-400/40 bg-amber-500/15 text-amber-300'
                        : 'border-slate-800 bg-slate-950/70 text-slate-400 hover:text-amber-300'
                    }`}
                  >
                    <Star
                      className={`h-3.5 w-3.5 ${
                        project.featured ? 'fill-amber-300' : ''
                      }`}
                    />
                  </button>

                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Open Live Demo"
                      className="rounded-lg border border-slate-800 bg-slate-950/70 p-2 text-slate-400 hover:text-cyan-300"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => openEditModal(project)}
                    title="Edit Project"
                    className="rounded-lg border border-slate-800 bg-slate-950/70 p-2 text-slate-300 hover:border-cyan-500/40 hover:text-cyan-300"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>

                  {isConfirming ? (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleDelete(project)}
                        className="rounded-lg bg-rose-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-500"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="rounded-lg border border-slate-700 px-2 py-1.5 text-xs text-slate-300 hover:text-white"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => setConfirmDeleteId(project._id)}
                      title="Delete Project"
                      className="rounded-lg border border-slate-800 bg-slate-950/70 p-2 text-slate-400 hover:border-rose-500/40 hover:text-rose-400"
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

      <AnimatePresence>
        {isModalOpen && (
          <ProjectModal
            key={modalProject?._id || 'new-project'}
            project={modalProject}
            nextOrder={projects.length}
            onClose={() => setIsModalOpen(false)}
            onSaved={handleSaved}
            notify={notify}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
