import React, { useEffect, useState } from 'react';
import {
  LuCheck,
  LuRotateCcw,
  LuShieldCheck,
  LuUser,
  LuUserCheck,
} from 'react-icons/lu';
import { useApp } from '../context/AppContext';
import { UserRole } from '../types';
import { ModalDialog } from '../components/ui/ModalDialog';
import { DemoBadge } from '../components/ui/DemoBadge';

export const SettingsPage: React.FC = () => {
  const {
    state,
    activeEntrepreneur,
    activeInvestor,
    setRole,
    setActiveEntrepreneur,
    setActiveInvestor,
    updateActiveEntrepreneurProfile,
    updateSettings,
    resetDemoData,
  } = useApp();

  const [name, setName] = useState(activeEntrepreneur.name);
  const [companyName, setCompanyName] = useState(activeEntrepreneur.companyName);
  const [location, setLocation] = useState(activeEntrepreneur.location);
  const [bio, setBio] = useState(activeEntrepreneur.bio);
  const [fundingReq, setFundingReq] = useState(String(activeEntrepreneur.fundingRequirement));
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [resetModalOpen, setResetModalOpen] = useState(false);

  useEffect(() => {
    setName(activeEntrepreneur.name);
    setCompanyName(activeEntrepreneur.companyName);
    setLocation(activeEntrepreneur.location);
    setBio(activeEntrepreneur.bio);
    setFundingReq(String(activeEntrepreneur.fundingRequirement));
  }, [activeEntrepreneur]);

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateActiveEntrepreneurProfile({
      name: name.trim() || activeEntrepreneur.name,
      companyName: companyName.trim() || activeEntrepreneur.companyName,
      location: location.trim() || activeEntrepreneur.location,
      bio: bio.trim() || activeEntrepreneur.bio,
      fundingRequirement: Math.max(50_000, Number(fundingReq) || activeEntrepreneur.fundingRequirement),
    });
    setSavedNotice('Profile saved and persisted to LocalStorage.');
    setTimeout(() => setSavedNotice(null), 3500);
  };

  const handleConfirmReset = () => {
    resetDemoData();
    setResetModalOpen(false);
    setSavedNotice('Demo dataset restored to original seeded state.');
    setTimeout(() => setSavedNotice(null), 4000);
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#20B99A]">
          Workspace Preferences & Demo Controls
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold text-[#0B172A] sm:text-3xl">
          Settings & Persona Switcher
        </h1>
        <p className="mt-1 text-sm text-[#5E6C80]">
          Switch between any of the 5 demo founders, 12 fictional investors, or Admin evaluator mode.
        </p>
      </div>

      {savedNotice && (
        <div className="flex items-center gap-2 rounded-xl border border-[#BCEBE0] bg-[#ECF9F6] px-4 py-3 text-xs font-medium text-[#0F6554]">
          <LuCheck className="h-4 w-4 text-[#20B99A]" />
          {savedNotice}
        </div>
      )}

      {/* Role & Persona Selector */}
      <div className="fc-card p-6">
        <div className="flex items-center gap-2">
          <LuUserCheck className="h-4 w-4 text-[#20B99A]" />
          <h2 className="font-display text-base font-semibold text-[#0B172A]">
            Active Role & Demo Persona
          </h2>
        </div>
        <p className="mt-1 text-xs text-[#5E6C80]">
          Test cross-role workflows seamlessly without signing out.
        </p>

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#334155]">
              Active Workspace Role
            </label>
            <select
              value={state.activeRole}
              onChange={(e) => setRole(e.target.value as UserRole)}
              className="fc-input"
            >
              <option value="entrepreneur">Entrepreneur Workspace</option>
              <option value="investor">Investor Deal Desk</option>
              <option value="admin">Admin / Evaluator Overview</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#334155]">
              Active Founder Persona ({state.entrepreneurs.length})
            </label>
            <select
              value={activeEntrepreneur.id}
              onChange={(e) => setActiveEntrepreneur(e.target.value)}
              className="fc-input"
            >
              {state.entrepreneurs.map((ent) => (
                <option key={ent.id} value={ent.id}>
                  {ent.name} — {ent.companyName} ({ent.industry})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#334155]">
              Active Investor Persona ({state.investors.length})
            </label>
            <select
              value={activeInvestor.id}
              onChange={(e) => setActiveInvestor(e.target.value)}
              className="fc-input"
            >
              {state.investors.map((inv) => (
                <option key={inv.id} value={inv.id}>
                  {inv.name} — {inv.firm}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Founder Profile Editor */}
      <div className="grid gap-6 lg:grid-cols-12">
        <form onSubmit={handleProfileSave} className="fc-card p-6 lg:col-span-7">
          <div className="flex items-center gap-2">
            <LuUser className="h-4 w-4 text-[#20B99A]" />
            <h2 className="font-display text-base font-semibold text-[#0B172A]">
              Edit Active Founder Profile
            </h2>
          </div>
          <p className="mt-1 text-xs text-[#5E6C80]">
            Persisted automatically to browser LocalStorage.
          </p>

          <div className="mt-5 space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#334155]">Founder Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="fc-input"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#334155]">Company Name</label>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="fc-input"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#334155]">Location</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="fc-input"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#334155]">
                  Target Capital Requirement (USD)
                </label>
                <input
                  type="number"
                  min={50000}
                  value={fundingReq}
                  onChange={(e) => setFundingReq(e.target.value)}
                  className="fc-input font-mono"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#334155]">Executive Bio</label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="fc-input resize-none"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="rounded-lg bg-[#0B172A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#172B49]"
              >
                Save Profile Changes
              </button>
            </div>
          </div>
        </form>

        {/* Preferences + Reset Demo Data */}
        <div className="space-y-6 lg:col-span-5">
          <div className="fc-card p-6">
            <div className="flex items-center gap-2">
              <LuShieldCheck className="h-4 w-4 text-[#20B99A]" />
              <h2 className="font-display text-base font-semibold text-[#0B172A]">
                Preferences & Accessibility
              </h2>
            </div>

            <div className="mt-4 space-y-3.5 text-xs">
              {[
                {
                  key: 'connectionAlerts' as const,
                  label: 'Investor Connection Alerts',
                  desc: 'Highlight incoming introductions & responses in the header.',
                },
                {
                  key: 'scoreThresholdAlerts' as const,
                  label: 'Cred Score Tier Alerts',
                  desc: 'Notify when your score crosses Institutional Ready (780+).',
                },
                {
                  key: 'reducedMotion' as const,
                  label: 'Reduce Workspace Animations',
                  desc: 'Disables GSAP reveal animations in addition to OS motion preferences.',
                },
              ].map((item) => (
                <label
                  key={item.key}
                  className="flex cursor-pointer items-start justify-between gap-3 rounded-lg border border-[#ECEAE2] bg-[#FAFAF7] p-3"
                >
                  <div>
                    <p className="font-semibold text-[#0B172A]">{item.label}</p>
                    <p className="mt-0.5 text-[11px] text-[#5E6C80]">{item.desc}</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={state.settings[item.key]}
                    onChange={(e) => updateSettings({ [item.key]: e.target.checked })}
                    className="mt-1 h-4 w-4 accent-[#20B99A]"
                  />
                </label>
              ))}
            </div>
          </div>

          <div className="fc-card border-[#EAE0C8] bg-[#FBF7EE]/60 p-6">
            <h2 className="font-display text-base font-semibold text-[#0B172A]">
              Reset Demo Environment
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#5E6C80]">
              Restore all 5 entrepreneurs, 12 fictional investors, 9 startups, financial ledger
              records, tasks, and connection requests back to the default presentation seed.
            </p>
            <button
              type="button"
              onClick={() => setResetModalOpen(true)}
              className="mt-4 inline-flex items-center gap-2 rounded-lg border border-[#D8C7A2] bg-white px-4 py-2 text-xs font-semibold text-[#0B172A] transition-colors hover:border-[#DC2626] hover:text-[#DC2626]"
            >
              <LuRotateCcw className="h-3.5 w-3.5" />
              Reset Demo Data
            </button>
          </div>
        </div>
      </div>

      <DemoBadge />

      {/* Safe Confirmation Dialog — autofocus on Cancel per Modern Web Guidance */}
      <ModalDialog
        open={resetModalOpen}
        onClose={() => setResetModalOpen(false)}
        title="Reset all demo data?"
        subtitle="Your custom transactions, tasks, bookmarks, and connection changes stored in LocalStorage will be restored to the initial showcase dataset."
      >
        <div className="flex justify-end gap-2.5 pt-2">
          <button
            type="button"
            autoFocus
            onClick={() => setResetModalOpen(false)}
            className="rounded-lg border border-[#E6E4DC] bg-white px-4 py-2 text-xs font-semibold text-[#0B172A] hover:bg-[#FAFAF7]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirmReset}
            className="rounded-lg bg-[#DC2626] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B91C1C]"
          >
            Yes, Reset Demo Data
          </button>
        </div>
      </ModalDialog>
    </div>
  );
};
