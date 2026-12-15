import { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Brain,
  Code2,
  Cpu,
  Layout,
  Server,
  Sparkles,
  Wrench,
} from 'lucide-react';

const CATEGORY_ORDER = [
  'Languages',
  'Frontend',
  'Backend',
  'Data & ML',
  'Tools & Cloud',
];

const CATEGORY_ICONS = {
  Languages: Code2,
  Frontend: Layout,
  Backend: Server,
  'Data & ML': Brain,
  'Tools & Cloud': Wrench,
};

export default function SkillsMatrix({ skills = [] }) {
  const groupedCategories = useMemo(() => {
    const groups = new Map();

    skills.forEach((skill) => {
      const category = skill?.category || 'Other';
      if (!groups.has(category)) {
        groups.set(category, []);
      }
      groups.get(category).push(skill);
    });

    const sortedKeys = Array.from(groups.keys()).sort((a, b) => {
      const idxA = CATEGORY_ORDER.indexOf(a);
      const idxB = CATEGORY_ORDER.indexOf(b);
      if (idxA !== -1 && idxB !== -1) return idxA - idxB;
      if (idxA !== -1) return -1;
      if (idxB !== -1) return 1;
      return a.localeCompare(b);
    });

    return sortedKeys.map((category) => ({
      category,
      items: groups.get(category),
      Icon: CATEGORY_ICONS[category] || Cpu,
    }));
  }, [skills]);

  return (
    <section id="skills" className="scroll-mt-24 py-16">
      <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-cyan-400">
            01 / Capabilities
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Technical Skills
          </h2>
        </div>
        <p className="text-sm text-slate-400">
          Core languages, frameworks, and infrastructure tools.
        </p>
      </div>

      {groupedCategories.length === 0 ? (
        <div className="rounded-2xl border border-slate-800/80 bg-slate-900/40 p-8 text-center text-sm text-slate-400 backdrop-blur-md">
          No skills added yet. Add skills from the admin dashboard to populate this matrix.
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {groupedCategories.map(({ category, items, Icon }, index) => (
            <motion.div
              key={category}
              layout
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.3, delay: index * 0.04 }}
              className="group rounded-2xl border border-slate-800/80 bg-slate-900/45 p-6 backdrop-blur-md transition-colors hover:border-slate-700/90 hover:bg-slate-900/65"
            >
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-500/25 bg-cyan-500/10 text-cyan-400">
                    <Icon className="h-4 w-4" />
                  </span>
                  <h3 className="text-base font-semibold text-white">
                    {category}
                  </h3>
                </div>
                <span className="rounded-full border border-slate-800 bg-slate-950/70 px-2.5 py-0.5 font-mono text-xs text-slate-400">
                  {items.length}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {items.map((skill) => (
                  <span
                    key={skill._id || `${category}-${skill.name}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-1.5 text-xs font-medium text-slate-200 transition-all hover:border-cyan-500/40 hover:bg-cyan-500/10 hover:text-cyan-200"
                  >
                    <Sparkles className="h-3 w-3 text-cyan-400/75" />
                    <span>{skill.name}</span>
                  </span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </section>
  );
}
