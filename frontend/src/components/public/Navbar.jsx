import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, Lock, Menu, Terminal, X } from 'lucide-react';

const NAV_LINKS = [
  { label: 'About', href: '#about' },
  { label: 'Skills', href: '#skills' },
  { label: 'Projects', href: '#projects' },
  { label: 'Experience', href: '#experience' },
  { label: 'Education', href: '#education' },
];

  export default function Navbar({ profile }) {
    const [mobileOpen, setMobileOpen] = useState(false);

    const resumeUrl = profile?.resumeUrl?.trim();
    const brandName = profile?.fullName?.trim() || 'Portfolio';

      const handleNavClick = () => {
        setMobileOpen(false);
      };

      return (
        <header className="sticky top-0 z-50 border-b border-slate-800/70 bg-slate-950/75 backdrop-blur-xl">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
            <a
              href="#about"
              className="group flex items-center gap-2.5 text-sm font-semibold tracking-tight text-white"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-500/30 bg-cyan-500/10 text-cyan-400 transition-colors group-hover:border-cyan-400/50 group-hover:bg-cyan-500/20">
                <Terminal className="h-4 w-4" />
              </span>
              <span className="truncate max-w-[180px] sm:max-w-none">{brandName}</span>
            </a>

            <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={handleNavClick}
                  className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-800/60 hover:text-white"
                >
                  {item.label}
                </a>
              ))}
            </nav>

            <div className="flex items-center gap-2.5">
              {resumeUrl ? (
                <a
                  href={resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-cyan-500/40 bg-cyan-500/15 px-3.5 py-2 text-xs font-semibold text-cyan-200 shadow-sm shadow-cyan-500/10 transition-all hover:border-cyan-400/60 hover:bg-cyan-500/25 hover:text-white sm:text-sm"
                >
                  <Download className="h-4 w-4" />
                  <span>Download Resume</span>
                </a>
              ) : (
                <span
                  title="Resume link not configured yet"
                  className="hidden items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/50 px-3.5 py-2 text-xs font-medium text-slate-500 sm:inline-flex"
                >
                  <Download className="h-4 w-4" />
                  <span>Resume</span>
                </span>
              )}

              <Link
                to="/login"
                className="hidden items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/70 px-3.5 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-cyan-500/40 hover:bg-slate-800/80 hover:text-white sm:inline-flex sm:text-sm"
              >
                <Lock className="h-3.5 w-3.5 text-cyan-400" />
                <span>Admin Login</span>
              </Link>

              <button
                type="button"
                onClick={() => setMobileOpen((prev) => !prev)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700 hover:text-white md:hidden"
                aria-label="Toggle navigation menu"
                aria-expanded={mobileOpen}
              >
                {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {mobileOpen && (
            <div className="border-t border-slate-800/70 bg-slate-950/95 px-4 py-3 backdrop-blur-xl md:hidden">
              <nav className="flex flex-col gap-1" aria-label="Mobile">
                {NAV_LINKS.map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    onClick={handleNavClick}
                    className="rounded-lg px-3 py-2 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-800/70 hover:text-white"
                  >
                    {item.label}
                  </a>
                ))}
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="mt-1 inline-flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2 text-sm font-medium text-slate-200 transition-colors hover:border-cyan-500/40 hover:bg-slate-800/80 hover:text-white sm:hidden"
                >
                  <Lock className="h-4 w-4 text-cyan-400" />
                  <span>Admin Login</span>
                </Link>
              </nav>
            </div>
          )}
        </header>
      );
    }
