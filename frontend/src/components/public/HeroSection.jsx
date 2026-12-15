import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Mail, MapPin } from 'lucide-react';
import SocialLinks from './SocialLinks';

const getInitials = (name) => {
  if (!name) return 'DEV';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

export default function HeroSection({ profile }) {
  const [imageFailed, setImageFailed] = useState(false);

  const fullName = profile?.fullName || 'Developer Portfolio';
  const headline = profile?.headline || 'Full-Stack Software Engineer';
  const bio =
    profile?.bio ||
    'Designing and building resilient, real-time web applications and developer tools.';
  const availabilityBadge = profile?.availabilityBadge?.trim();
  const location = profile?.location?.trim();
  const avatarUrl = profile?.avatarUrl?.trim();
  const email = profile?.email?.trim();

  return (
    <section id="about" className="scroll-mt-24 pt-12 pb-16 sm:pt-20 sm:pb-24">
      <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="space-y-6 lg:col-span-8"
        >
          {availabilityBadge && (
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-medium text-emerald-300 backdrop-blur-md">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              <span>{availabilityBadge}</span>
            </div>
          )}

          <div className="space-y-3">
            <h1 className="bg-gradient-to-br from-white via-slate-100 to-slate-400 bg-clip-text text-4xl font-extrabold tracking-tight text-transparent sm:text-5xl lg:text-6xl">
              {fullName}
            </h1>
            <p className="text-xl font-medium tracking-tight text-cyan-400 sm:text-2xl">
              {headline}
            </p>
          </div>

          <p className="max-w-2xl text-base leading-relaxed text-slate-300/90 sm:text-lg">
            {bio}
          </p>

          <div className="flex flex-wrap items-center gap-4 text-sm text-slate-400">
            {location && (
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800/80 bg-slate-900/50 px-3 py-1.5 text-slate-300">
                <MapPin className="h-3.5 w-3.5 text-cyan-400" />
                {location}
              </span>
            )}
            {email && (
              <a
                href={`mailto:${email}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800/80 bg-slate-900/50 px-3 py-1.5 text-slate-300 transition-colors hover:border-cyan-500/40 hover:text-cyan-300"
              >
                <Mail className="h-3.5 w-3.5 text-cyan-400" />
                <span>{email}</span>
              </a>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <a
              href="#projects"
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-500/20 transition-all hover:bg-cyan-400"
            >
              <span>View Projects</span>
              <ArrowUpRight className="h-4 w-4" />
            </a>
            <SocialLinks socialLinks={profile?.socialLinks} />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45, delay: 0.08, ease: 'easeOut' }}
          className="flex justify-start lg:col-span-4 lg:justify-end"
        >
          <div className="relative">
            <div className="absolute -inset-1 rounded-3xl bg-gradient-to-tr from-cyan-500/30 via-indigo-500/20 to-slate-800/10 blur-xl" />
            <div className="relative h-56 w-56 overflow-hidden rounded-3xl border border-slate-800/90 bg-slate-900/80 p-1.5 shadow-2xl backdrop-blur-md sm:h-64 sm:w-64">
              {avatarUrl && !imageFailed ? (
                <img
                  src={avatarUrl}
                  alt={fullName}
                  onError={() => setImageFailed(true)}
                  className="h-full w-full rounded-2xl object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800">
                  <span className="font-mono text-4xl font-bold tracking-wider text-cyan-400">
                    {getInitials(fullName)}
                  </span>
                  <span className="mt-2 font-mono text-xs text-slate-500">
                    ~/portfolio
                  </span>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
