import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Copy, Lock, Mail } from 'lucide-react';
import SocialLinks from './SocialLinks';

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer({ profile }) {
  const [copied, setCopied] = useState(false);

  const email = profile?.email?.trim();
  const fullName = profile?.fullName?.trim() || 'Portfolio';

  const handleCopyEmail = async () => {
    if (!email) return;
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback if clipboard API is unavailable
      const textarea = document.createElement('textarea');
      textarea.value = email;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <footer className="mt-12 border-t border-slate-800/80 bg-slate-950/80">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-col justify-between gap-8 rounded-2xl border border-slate-800/80 bg-slate-900/40 p-6 backdrop-blur-md sm:flex-row sm:items-center sm:p-8">
          <div className="space-y-2">
            <p className="font-mono text-xs uppercase tracking-widest text-cyan-400">
              Get in touch
            </p>
            <h3 className="text-xl font-semibold text-white">
              Let&apos;s build something together
            </h3>
            <p className="text-sm text-slate-400">
              {email
                ? 'Copy my email address or reach out directly.'
                : 'Connect through any of the platforms below.'}
            </p>
          </div>

          <div className="flex flex-col items-start gap-4 sm:items-end">
            {email && (
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={`mailto:${email}`}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/70 px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-500/40 hover:text-cyan-300 sm:text-sm"
                >
                  <Mail className="h-4 w-4 text-cyan-400" />
                  <span>{email}</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/15 px-3.5 py-2 text-xs font-semibold text-cyan-200 transition-colors hover:bg-cyan-500/25 hover:text-white sm:text-sm"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-400" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            )}

            <SocialLinks socialLinks={profile?.socialLinks} size="sm" />
          </div>
        </div>

        <div className="mt-8 flex items-center justify-between text-xs text-slate-500">
          <span>
            &copy; {CURRENT_YEAR} {fullName}. All rights reserved.
          </span>
          <Link
            to="/login"
            aria-label="Admin login"
            title="Admin login"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800/80 bg-slate-900/60 px-2.5 py-1.5 text-slate-400 transition-colors hover:border-cyan-500/40 hover:bg-slate-900 hover:text-slate-200"
          >
            <Lock className="h-3.5 w-3.5 text-cyan-400" />
            <span>Admin Login</span>
          </Link>
        </div>
      </div>
    </footer>
  );
}
