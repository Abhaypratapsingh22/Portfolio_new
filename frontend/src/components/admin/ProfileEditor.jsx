import { useState } from 'react';
import { Loader2, Save } from 'lucide-react';
import api from '../../services/api';
import CloudinaryUploader from './CloudinaryUploader';

const buildInitialForm = (profile) => ({
  fullName: profile?.fullName || '',
  headline: profile?.headline || '',
  bio: profile?.bio || '',
  location: profile?.location || '',
  email: profile?.email || '',
  availabilityBadge: profile?.availabilityBadge || '',
  avatarUrl: profile?.avatarUrl || '',
  resumeUrl: profile?.resumeUrl || '',
  socialLinks: {
    github: profile?.socialLinks?.github || '',
    linkedin: profile?.socialLinks?.linkedin || '',
    twitter: profile?.socialLinks?.twitter || '',
    leetcode: profile?.socialLinks?.leetcode || '',
  },
});

function ProfileEditorForm({ profile, refreshPortfolio, notify }) {
  const [form, setForm] = useState(() => buildInitialForm(profile));
  const [saving, setSaving] = useState(false);

  const handleFieldChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSocialChange = (key, value) => {
    setForm((prev) => ({
      ...prev,
      socialLinks: {
        ...prev.socialLinks,
        [key]: value,
      },
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);

    try {
      await api.put('/api/profile', form);
      await refreshPortfolio('profile');
      notify('Profile updated');
    } catch (err) {
      notify(
        err?.response?.data?.message || 'Failed to update profile.',
        'error'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-400">
            Full Name *
          </label>
          <input
            type="text"
            required
            value={form.fullName}
            onChange={(e) => handleFieldChange('fullName', e.target.value)}
            placeholder="Alex Rivera"
            className="w-full rounded-xl border border-slate-800 bg-slate-950/80 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-500/60"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-400">
            Contact Email *
          </label>
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => handleFieldChange('email', e.target.value)}
            placeholder="alex@example.com"
            className="w-full rounded-xl border border-slate-800 bg-slate-950/80 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-500/60"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-400">
            Headline *
          </label>
          <input
            type="text"
            required
            value={form.headline}
            onChange={(e) => handleFieldChange('headline', e.target.value)}
            placeholder="Full-Stack Engineer & Distributed Systems Builder"
            className="w-full rounded-xl border border-slate-800 bg-slate-950/80 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-500/60"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-400">
            Availability Badge
          </label>
          <input
            type="text"
            value={form.availabilityBadge}
            onChange={(e) =>
              handleFieldChange('availabilityBadge', e.target.value)
            }
            placeholder="Open to Senior Backend / Full-Stack Roles"
            className="w-full rounded-xl border border-slate-800 bg-slate-950/80 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-500/60"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-400">
            Location
          </label>
          <input
            type="text"
            value={form.location}
            onChange={(e) => handleFieldChange('location', e.target.value)}
            placeholder="San Francisco, CA / Remote"
            className="w-full rounded-xl border border-slate-800 bg-slate-950/80 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-500/60"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-400">
            Bio *
          </label>
          <textarea
            rows={4}
            required
            value={form.bio}
            onChange={(e) => handleFieldChange('bio', e.target.value)}
            placeholder="Write a concise summary of what you build and care about..."
            className="w-full rounded-xl border border-slate-800 bg-slate-950/80 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-500/60"
          />
        </div>
      </div>

      <div className="grid gap-6 border-t border-slate-800/80 pt-6 md:grid-cols-2">
        <CloudinaryUploader
          label="Avatar Image"
          value={form.avatarUrl}
          onChange={(url) => handleFieldChange('avatarUrl', url)}
          accept="image/*"
          helperText="Drop profile photo here or click to browse"
        />

        <CloudinaryUploader
          label="Resume PDF"
          value={form.resumeUrl}
          onChange={(url) => handleFieldChange('resumeUrl', url)}
          accept="application/pdf"
          helperText="Drop resume PDF here or click to browse"
        />
      </div>

      <div className="space-y-4 border-t border-slate-800/80 pt-6">
        <h3 className="text-sm font-semibold text-white">Social Links</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-400">
              GitHub URL
            </label>
            <input
              type="url"
              value={form.socialLinks.github}
              onChange={(e) => handleSocialChange('github', e.target.value)}
              placeholder="https://github.com/username"
              className="w-full rounded-xl border border-slate-800 bg-slate-950/80 px-3.5 py-2 text-sm text-white outline-none focus:border-cyan-500/60"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-400">
              LinkedIn URL
            </label>
            <input
              type="url"
              value={form.socialLinks.linkedin}
              onChange={(e) => handleSocialChange('linkedin', e.target.value)}
              placeholder="https://linkedin.com/in/username"
              className="w-full rounded-xl border border-slate-800 bg-slate-950/80 px-3.5 py-2 text-sm text-white outline-none focus:border-cyan-500/60"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-400">
              Twitter / X URL
            </label>
            <input
              type="url"
              value={form.socialLinks.twitter}
              onChange={(e) => handleSocialChange('twitter', e.target.value)}
              placeholder="https://x.com/username"
              className="w-full rounded-xl border border-slate-800 bg-slate-950/80 px-3.5 py-2 text-sm text-white outline-none focus:border-cyan-500/60"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-400">
              LeetCode URL
            </label>
            <input
              type="url"
              value={form.socialLinks.leetcode}
              onChange={(e) => handleSocialChange('leetcode', e.target.value)}
              placeholder="https://leetcode.com/u/username"
              className="w-full rounded-xl border border-slate-800 bg-slate-950/80 px-3.5 py-2 text-sm text-white outline-none focus:border-cyan-500/60"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end border-t border-slate-800/80 pt-5">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-500/20 transition-all hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          <span>{saving ? 'Saving...' : 'Save Profile'}</span>
        </button>
      </div>
    </form>
  );
}

export default function ProfileEditor({ profile, refreshPortfolio, notify }) {
  return (
    <div className="rounded-2xl border border-slate-800/80 bg-slate-900/50 p-6 backdrop-blur-md sm:p-8">
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-white">Profile Settings</h2>
        <p className="mt-1 text-xs text-slate-400">
          Update your hero details, availability status, avatar, resume PDF, and social links.
        </p>
      </div>

      <ProfileEditorForm
        key={profile?.updatedAt || profile?._id || 'empty-profile'}
        profile={profile}
        refreshPortfolio={refreshPortfolio}
        notify={notify}
      />
    </div>
  );
}
