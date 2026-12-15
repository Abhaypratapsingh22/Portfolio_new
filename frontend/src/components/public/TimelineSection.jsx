import { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Award,
  Briefcase,
  Calendar,
  GraduationCap,
  MapPin,
} from 'lucide-react';
import {
  formatPercentage,
  formatPeriod,
  sortChronologically,
} from '../../utils/timeline';

function TimelineListSection({
  id,
  eyebrow,
  title,
  subtitle,
  emptyMessage,
  Icon,
  entries,
}) {
  return (
    <section id={id} className="scroll-mt-24 py-16">
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-cyan-400">
            {eyebrow}
          </p>
          <div className="mt-1 flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-500/25 bg-cyan-500/10 text-cyan-400">
              <Icon className="h-4 w-4" />
            </span>
            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {title}
            </h2>
            <span className="rounded-full border border-slate-800 bg-slate-900/70 px-2.5 py-0.5 font-mono text-xs text-slate-400">
              {entries.length}
            </span>
          </div>
        </div>

        <p className="text-sm text-slate-400">{subtitle}</p>
      </div>

        {
          entries.length === 0 ? (
            <div className="rounded-2xl border border-slate-800/80 bg-slate-900/40 p-10 text-center text-sm text-slate-400 backdrop-blur-md">
              {emptyMessage}
            </div>
          ) : (
            <div className="relative space-y-6 before:absolute before:top-3 before:bottom-3 before:left-4 before:w-px before:bg-slate-800 sm:before:left-5">
              {entries.map((entry, index) => {
                const dateRange = formatPeriod(entry);
                const percentageLabel =
                  entry.type === 'education'
                    ? formatPercentage(entry.percentage)
                    : '';

                return (
                  <motion.article
                    key={entry._id || `${entry.title}-${entry.startDate}`}
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.3, delay: Math.min(index * 0.05, 0.25) }}
                    className="relative pl-11 sm:pl-14"
                  >
                    <span
                      className={`absolute top-6 left-2.5 flex h-3 w-3 items-center justify-center rounded-full ring-4 ring-slate-950 sm:left-3.5 ${entry.current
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
                            {percentageLabel && (
                              <span className="inline-flex items-center gap-1 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 font-mono text-[11px] font-medium text-cyan-300">
                                <Award className="h-3 w-3" />
                                <span>Percentage: {percentageLabel}</span>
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
                  </motion.article>
                );
              })}
            </div>
          )
        }
    </section>
  );
}

export function ExperienceSection({ timeline = [] }) {
  const experienceEntries = useMemo(
    () =>
      sortChronologically(
        timeline.filter((item) => item?.type === 'experience')
      ),
    [timeline]
  );

  return (
    <TimelineListSection
      id="experience"
      eyebrow="03 / Career"
      title="Experience"
      subtitle="Work history, engineering roles, and impact."
      emptyMessage="No experience entries added yet."
      Icon={Briefcase}
      entries={experienceEntries}
    />
  );
}

export function EducationSection({ timeline = [] }) {
  const educationEntries = useMemo(
    () =>
      sortChronologically(
        timeline.filter((item) => item?.type === 'education')
      ),
    [timeline]
  );

  return (
    <TimelineListSection
      id="education"
      eyebrow="04 / Academic"
      title="Education"
      subtitle="Degrees, institutions, and academic performance."
      emptyMessage="No education entries added yet."
      Icon={GraduationCap}
      entries={educationEntries}
    />
  );
}

export default function TimelineSection({ timeline = [] }) {
  return (
    <>
      <ExperienceSection timeline={timeline} />
      <div className="h-px bg-gradient-to-r from-transparent via-slate-800/80 to-transparent" />
      <EducationSection timeline={timeline} />
    </>
  );
}
