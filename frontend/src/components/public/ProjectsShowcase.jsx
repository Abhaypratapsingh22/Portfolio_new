import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ExternalLink,
  FolderGit2,
  Layers,
  Star,
} from 'lucide-react';
import { GitHubIcon } from './SocialLinks';

export default function ProjectsShowcase({ projects = [] }) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [brokenImages, setBrokenImages] = useState({});

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(
        projects
          .map((project) => project?.category?.trim())
          .filter(Boolean)
      )
    );
    return ['All', ...unique];
  }, [projects]);

  const activeCategory = categories.includes(selectedCategory)
    ? selectedCategory
    : 'All';

  const filteredProjects = useMemo(() => {
    const list =
      activeCategory === 'All'
        ? projects
        : projects.filter(
            (project) => project?.category?.trim() === activeCategory
          );

    // Keep backend order while bubbling featured projects first if order is equal
    return [...list].sort((a, b) => {
      if (Boolean(a?.featured) !== Boolean(b?.featured)) {
        return a?.featured ? -1 : 1;
      }
      return (a?.order ?? 0) - (b?.order ?? 0);
    });
  }, [projects, activeCategory]);

  return (
    <section id="projects" className="scroll-mt-24 py-16">
      <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-cyan-400">
            02 / Selected Work
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Projects
          </h2>
        </div>

        {categories.length > 1 && (
          <div
            className="flex flex-wrap gap-2"
            role="tablist"
            aria-label="Filter projects by category"
          >
            {categories.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedCategory(category)}
                  className={`relative rounded-xl px-3.5 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
                    isActive
                      ? 'text-slate-950'
                      : 'border border-slate-800 bg-slate-900/50 text-slate-300 hover:border-slate-700 hover:text-white'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="project-category-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-xl bg-cyan-400"
                    />
                  )}
                  <span className="relative z-10">{category}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {filteredProjects.length === 0 ? (
        <div className="rounded-2xl border border-slate-800/80 bg-slate-900/40 p-10 text-center text-sm text-slate-400 backdrop-blur-md">
          No projects published yet. Projects added in the admin panel will appear here in real time.
        </div>
      ) : (
        <motion.div layout className="grid gap-6 md:grid-cols-2">
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((project) => {
              const id = project._id || project.slug || project.title;
              const imageUrl = project.imageUrl?.trim();
              const showImage = Boolean(imageUrl) && !brokenImages[id];
              const isFeatured = Boolean(project.featured);

              return (
                <motion.article
                  key={id}
                  layout
                  initial={{ opacity: 0, y: 16, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.25 }}
                  className={`group flex flex-col overflow-hidden rounded-2xl border backdrop-blur-md transition-colors ${
                    isFeatured
                      ? 'border-cyan-500/40 bg-slate-900/65 shadow-lg shadow-cyan-500/5 hover:border-cyan-400/60'
                      : 'border-slate-800/80 bg-slate-900/45 hover:border-slate-700 hover:bg-slate-900/65'
                  }`}
                >
                  <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-slate-800/80 bg-slate-950">
                    {showImage ? (
                      <img
                        src={imageUrl}
                        alt={project.title}
                        loading="lazy"
                        onError={() =>
                          setBrokenImages((prev) => ({ ...prev, [id]: true }))
                        }
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900">
                        <FolderGit2 className="h-10 w-10 text-slate-700" />
                      </div>
                    )}

                    <div className="absolute top-3 left-3 flex flex-wrap items-center gap-2">
                      {isFeatured && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-slate-950/80 px-2.5 py-1 text-[11px] font-semibold text-amber-300 backdrop-blur-md">
                          <Star className="h-3 w-3 fill-amber-300 text-amber-300" />
                          Featured
                        </span>
                      )}
                      {project.category && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-slate-700/80 bg-slate-950/80 px-2.5 py-1 text-[11px] font-medium text-slate-300 backdrop-blur-md">
                          <Layers className="h-3 w-3 text-cyan-400" />
                          {project.category}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div className="space-y-3">
                      <h3 className="text-xl font-semibold tracking-tight text-white transition-colors group-hover:text-cyan-300">
                        {project.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-slate-300">
                        {project.summary}
                      </p>
                      {project.description && (
                        <p className="line-clamp-3 text-xs leading-relaxed text-slate-400">
                          {project.description}
                        </p>
                      )}
                    </div>

                    <div className="mt-6 space-y-4">
                      {Array.isArray(project.techStack) &&
                        project.techStack.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {project.techStack.map((tech) => (
                              <span
                                key={tech}
                                className="rounded-md border border-slate-800 bg-slate-950/80 px-2.5 py-1 font-mono text-[11px] text-slate-300"
                              >
                                {tech}
                              </span>
                            ))}
                          </div>
                        )}

                      {(project.liveUrl || project.repoUrl) && (
                        <div className="flex flex-wrap items-center gap-3 border-t border-slate-800/70 pt-4">
                          {project.liveUrl && (
                            <a
                              href={project.liveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-300 transition-colors hover:bg-cyan-500/25 hover:text-white"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                              <span>Live Demo</span>
                            </a>
                          )}
                          {project.repoUrl && (
                            <a
                              href={project.repoUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-slate-700 hover:text-white"
                            >
                              <GitHubIcon className="h-3.5 w-3.5" />
                              <span>GitHub Repo</span>
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </motion.div>
      )}
    </section>
  );
}
