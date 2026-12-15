import { useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Briefcase, Calendar, GraduationCap, MapPin } from 'lucide-react';

const formatMonthYear = (dateValue) => {
  if (!dateValue) return '';
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return '';
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  });
};

const sortChronologically = (entries) =>
  [...entries].sort((a, b) => {
    if (Boolean(a?.current) !== Boolean(b?.current)) {
      return a?.current ? -1 : 1;
    }
    const dateA = new Date(a?.startDate || 0).getTime();
    const dateB = new Date(b?.startDate || 0).getTime();
    if (dateA !== dateB) return dateB - dateA;
    return (a?.order ?? 0) - (b?.order ?? 0);
  });

export default function TimelineSection({
  timeline = [],
  activeTab = 'experience',
  onTabChange,
}) {
  const experienceEntries = useMemo(
    () =>
      sortChronologically(
        timeline.filter((item) => item?.type === 'experience')
      ),
    [timeline]
  );

  const educationEntries = useMemo(
    () =>
      sortChronologically(
        timeline.filter((item) => item?.type === 'education')
      ),
    [timeline]
  );

  const visibleEntries =
    activeTab === 'education' ? educationEntries : experienceEntries;

  const tabs = [
    {
      id: 'experience',
      label: 'Experience',
      count: experienceEntries.length,
      Icon: Briefcase,
    },
    {
      id: 'education',
      label: 'Education',
      count: educationEntries.length,
      Icon: GraduationCap,
    },
  ];

  return (
    <section id="timeline" className="scroll-mt-24 py-16">
      {/* Anchor targets for Experience & Education navbar links */}
      <span id="experience" className="scroll-mt-24 block" aria-hidden="true" />
      <span id="education" className="scroll-mt-24 block" aria-hidden="true" />

      <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-cyan-400">
            03 / Background
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Experience &amp; Education
          </h2>
        </div>

        <div
          className="inline-flex rounded-xl border border-slate-800/80 bg-slate-900/60 p-1 backdrop-blur-md"
          role="tablist"
          aria-label="Timeline sections"
        >
          {tabs.map(({ id, label, count, Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onTabChange?.(id)}
                className={`relative inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-medium transition-colors sm:text-sm ${
                  isActive
                    ? 'text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="timeline-tab-pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-lg bg-cyan-400"
                  />
                )}
                <Icon className="relative z-10 h-4 w-4" />
                <span className="relative z-10">{label}</span>
                <span
                  className={`relative z-10 rounded-full px-1.5 py-0.5 font-mono text-[11px] ${
                    isActive
                      ? 'bg-slate-950/15 text-slate-950'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
        >
          {visibleEntries.length === 0 ? (
            <div className="rounded-2xl border border-slate-800/80 bg-slate-900/40 p-10 text-center text-sm text-slate-400 backdrop-blur-md">
              No {activeTab} entries added yet.
            </div>
          ) : (
            <div className="relative space-y-6 before:absolute before:top-3 before:bottom-3 before:left-4 before:w-px before:bg-slate-800 sm:before:left-5">
              {visibleEntries.map((entry) => {
                const startLabel = formatMonthYear(entry.startDate);
                const endLabel = entry.current
                  ? 'Present'
                  : formatMonthYear(entry.endDate);
                const dateRange = [startLabel, endLabel]
                  .filter(Boolean)
                  .join(' — ');

                return (
                  <article
                    key={entry._id || `${entry.title}-${entry.startDate}`}
                    className="relative pl-11 sm:pl-14"
                  >
                    <span
                      className={`absolute top-6 left-2.5 flex h-3 w-3 items-center justify-center rounded-full ring-4 ring-slate-950 sm:left-3.5 ${
                        entry.current
                          ? 'bg-cyan-400 shadow-sm shadow-cyan-400/60'
                          : 'bg-slate-600'
                      }`}
                    />

                    <div className="rounded-2xl border border-slate-800/80 bg-slate-900/45 p-6 backdrop-blur-md transition-colors hover:border-slate-700/90 hover:bg-slate-900/65">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-lg font-semibold text-white">
                              {entry.title}
                            </h3>
                            {entry.current && (
                              <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                                Current
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-sm font-medium text-cyan-400">
                            {entry.organization}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-slate-400 sm:flex-col sm:items-end sm:gap-1">
                          {dateRange && (
                            <span className="inline-flex items-center gap-1.5">
                              <Calendar className="h-3.5 w-3.5 text-slate-500" />
                              {dateRange}
                            </span>
                          )}
                          {entry.location && (
                            <span className="inline-flex items-center gap-1.5">
                              <MapPin className="h-3.5 w-3.5 text-slate-500" />
                              {entry.location}
                            </span>
                          )}
                        </div>
                      </div>

                      {Array.isArray(entry.highlights) &&
                        entry.highlights.length > 0 && (
                          <ul className="mt-4 space-y-2 border-t border-slate-800/70 pt-4 text-sm text-slate-300">
                            {entry.highlights.map((highlight, idx) => (
                              <li key={idx} className="flex items-start gap-2.5">
                                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400/80" />
                                <span className="leading-relaxed">
                                  {highlight}
                                </span>
                              </li>
                            ))}
                          </ul>
                        )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
