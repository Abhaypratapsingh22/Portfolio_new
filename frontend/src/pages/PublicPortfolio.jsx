import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import Footer from '../components/public/Footer';
import HeroSection from '../components/public/HeroSection';
import Navbar from '../components/public/Navbar';
import PortfolioSkeleton from '../components/public/PortfolioSkeleton';
import ProjectsShowcase from '../components/public/ProjectsShowcase';
import SkillsMatrix from '../components/public/SkillsMatrix';
import TimelineSection from '../components/public/TimelineSection';
import { usePortfolio } from '../context/PortfolioContext';

export default function PublicPortfolio() {
  const { data, loading, error, refreshPortfolio } = usePortfolio();
  const { profile, projects, timeline, skills } = data;
  const [timelineTab, setTimelineTab] = useState('experience');

  useEffect(() => {
    if (profile?.fullName) {
      document.title = `${profile.fullName} — Portfolio`;
    }
  }, [profile?.fullName]);

  if (loading) {
    return <PortfolioSkeleton />;
  }

  return (
    <div className="relative min-h-screen overflow-x-clip bg-slate-950 text-slate-100">
      {/* Ambient dark-mode background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -top-40 left-1/2 h-[520px] w-[760px] -translate-x-1/2 rounded-full bg-cyan-500/10 blur-[120px]" />
        <div className="absolute top-1/2 right-0 h-[420px] w-[420px] rounded-full bg-indigo-500/10 blur-[120px]" />
      </div>

      <Navbar profile={profile} onSelectTimelineTab={setTimelineTab} />

      <main className="mx-auto max-w-6xl px-4 sm:px-6">
        {error && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-200 backdrop-blur-md sm:text-sm">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => refreshPortfolio()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/30 bg-amber-500/20 px-3 py-1 font-medium text-amber-100 transition-colors hover:bg-amber-500/30"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Retry</span>
            </button>
          </div>
        )}

        <HeroSection profile={profile} />

        <div className="h-px bg-gradient-to-r from-transparent via-slate-800/80 to-transparent" />

        <SkillsMatrix skills={skills} />

        <div className="h-px bg-gradient-to-r from-transparent via-slate-800/80 to-transparent" />

        <ProjectsShowcase projects={projects} />

        <div className="h-px bg-gradient-to-r from-transparent via-slate-800/80 to-transparent" />

        <TimelineSection
          timeline={timeline}
          activeTab={timelineTab}
          onTabChange={setTimelineTab}
        />
      </main>

      <Footer profile={profile} />
    </div>
  );
}
