import { useCallback, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Briefcase,
  Cpu,
  ExternalLink,
  FolderGit2,
  LogOut,
  Menu,
  Radio,
  Terminal,
  User,
  X,
} from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { TOKEN_STORAGE_KEY } from '../../services/api';
import ProfileEditor from './ProfileEditor';
import ProjectsManager from './ProjectsManager';
import SkillsManager from './SkillsManager';
import TimelineManager from './TimelineManager';
import ToastContainer from './ToastContainer';

const TABS = [
  { id: 'profile', label: 'Profile Editor', Icon: User },
  { id: 'projects', label: 'Projects Manager', Icon: FolderGit2 },
  { id: 'timeline', label: 'Timeline Manager', Icon: Briefcase },
  { id: 'skills', label: 'Skills Manager', Icon: Cpu },
];

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { data, refreshPortfolio } = usePortfolio();
  const [activeTab, setActiveTab] = useState('profile');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toasts, setToasts] = useState([]);
  const toastCounterRef = useRef(0);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const notify = useCallback(
    (message, type = 'success') => {
      toastCounterRef.current += 1;
      const id = `${Date.now()}-${toastCounterRef.current}`;
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => {
        dismissToast(id);
      }, 4000);
    },
    [dismissToast]
  );

  const handleLogout = () => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    navigate('/login', { replace: true });
  };

  const tabCounts = {
    profile: data.profile ? '1' : '0',
    projects: String(data.projects.length),
    timeline: String(data.timeline.length),
    skills: String(data.skills.length),
  };

  const handleSelectTab = (tabId) => {
    setActiveTab(tabId);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto flex min-h-screen max-w-7xl flex-col lg:flex-row">
        {/* Mobile Top Bar */}
        <header className="flex items-center justify-between border-b border-slate-800/80 bg-slate-950/90 px-4 py-3 backdrop-blur-xl lg:hidden">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-500/30 bg-cyan-500/10 text-cyan-400">
              <Terminal className="h-4 w-4" />
            </span>
            <span className="text-sm font-semibold text-white">
              Portfolio Admin
            </span>
          </div>

          <div className="flex items-center gap-2">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-200"
            >
              <span>View Live Site</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="rounded-lg border border-slate-800 bg-slate-900 p-2 text-slate-300"
              aria-label="Toggle admin navigation"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </header>

        {/* Sidebar */}
        <aside
          className={`${
            mobileMenuOpen ? 'flex' : 'hidden'
          } w-full shrink-0 flex-col justify-between border-b border-slate-800/80 bg-slate-900/40 p-5 backdrop-blur-xl lg:flex lg:w-72 lg:border-r lg:border-b-0`}
        >
          <div className="space-y-6">
            <div className="hidden items-center gap-3 px-2 lg:flex">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-500/30 bg-cyan-500/10 text-cyan-400">
                <Terminal className="h-4 w-4" />
              </span>
              <div>
                <h1 className="text-sm font-bold tracking-tight text-white">
                  Portfolio Admin
                </h1>
                <p className="inline-flex items-center gap-1.5 font-mono text-[11px] text-emerald-400">
                  <Radio className="h-3 w-3" />
                  <span>Real-time sync active</span>
                </p>
              </div>
            </div>

            <nav className="space-y-1.5" aria-label="Admin sections">
              {TABS.map(({ id, label, Icon }) => {
                const isActive = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleSelectTab(id)}
                    className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                      isActive
                        ? 'border border-cyan-500/35 bg-cyan-500/15 text-cyan-200 shadow-sm shadow-cyan-500/10'
                        : 'border border-transparent text-slate-400 hover:bg-slate-800/60 hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon
                        className={`h-4 w-4 ${
                          isActive ? 'text-cyan-400' : 'text-slate-500'
                        }`}
                      />
                      <span>{label}</span>
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 font-mono text-[11px] ${
                        isActive
                          ? 'bg-cyan-500/20 text-cyan-200'
                          : 'bg-slate-800/80 text-slate-400'
                      }`}
                    >
                      {tabCounts[id]}
                    </span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="mt-6 space-y-2.5 border-t border-slate-800/80 pt-5">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-cyan-500/40 bg-cyan-500/15 px-4 py-2.5 text-sm font-semibold text-cyan-200 transition-colors hover:bg-cyan-500/25 hover:text-white"
            >
              <span>View Live Site</span>
              <ExternalLink className="h-4 w-4" />
            </a>

            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-200"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-4 sm:p-8">
          <div className="mx-auto max-w-4xl">
            {activeTab === 'profile' && (
              <ProfileEditor
                profile={data.profile}
                refreshPortfolio={refreshPortfolio}
                notify={notify}
              />
            )}
            {activeTab === 'projects' && (
              <ProjectsManager
                projects={data.projects}
                refreshPortfolio={refreshPortfolio}
                notify={notify}
              />
            )}
            {activeTab === 'timeline' && (
              <TimelineManager
                timeline={data.timeline}
                refreshPortfolio={refreshPortfolio}
                notify={notify}
              />
            )}
            {activeTab === 'skills' && (
              <SkillsManager
                skills={data.skills}
                refreshPortfolio={refreshPortfolio}
                notify={notify}
              />
            )}
          </div>
        </main>
      </div>

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
