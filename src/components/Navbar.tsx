import React from 'react';
import { Menu, X } from 'lucide-react';
import { PortalLanguage } from '../types';

export type ActiveView = 'home' | 'updates' | 'track' | 'admin';

interface NavbarProps {
  activeView: ActiveView;
  onNavigate: (view: ActiveView, sectionId?: string) => void;
  onQuickApply: () => void;
  language: PortalLanguage;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeView,
  onNavigate,
  onQuickApply,
  language,
}) => {
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const labels = {
    vacancies: language === 'hi' ? 'रिक्तियां' : 'Vacancies',
    monthly: language === 'hi' ? 'मासिक फॉर्म' : 'Monthly Forms',
    updates: language === 'hi' ? 'नए अपडेट' : 'Updates',
    track: language === 'hi' ? 'आवेदन ट्रैक' : 'Track Form',
    admin: language === 'hi' ? 'एडमिन पैनल' : 'Admin Panel',
    apply: language === 'hi' ? 'ऑनलाइन आवेदन' : 'Apply Online',
  };

  const handleLinkClick = (view: ActiveView, sectionId?: string) => {
    setMobileOpen(false);
    onNavigate(view, sectionId);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200 no-print">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single clean text wordmark */}
        <button
          type="button"
          onClick={() => handleLinkClick('home')}
          className="text-xl font-bold tracking-tight text-slate-900 font-display whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A]"
        >
          RozgarSetu
        </button>

        {/* Zone 2: 5 single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
        >
          <button
            type="button"
            onClick={() => handleLinkClick('home', 'vacancies-section')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              activeView === 'home'
                ? 'border-[#1E3A8A] text-slate-900 font-semibold'
                : 'border-transparent hover:text-slate-900 hover:border-slate-300'
            }`}
          >
            {labels.vacancies}
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('home', 'monthly-calendar')}
            className="whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:text-slate-900 hover:border-slate-300 transition-colors cursor-pointer"
          >
            {labels.monthly}
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('updates')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              activeView === 'updates'
                ? 'border-[#1E3A8A] text-slate-900 font-semibold'
                : 'border-transparent hover:text-slate-900 hover:border-slate-300'
            }`}
          >
            {labels.updates}
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('track')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              activeView === 'track'
                ? 'border-[#1E3A8A] text-slate-900 font-semibold'
                : 'border-transparent hover:text-slate-900 hover:border-slate-300'
            }`}
          >
            {labels.track}
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('admin')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              activeView === 'admin'
                ? 'border-[#1E3A8A] text-slate-900 font-semibold'
                : 'border-transparent hover:text-slate-900 hover:border-slate-300'
            }`}
          >
            {labels.admin}
          </button>
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onQuickApply}
            className="px-4 py-2 text-sm font-semibold text-white bg-[#1E3A8A] hover:bg-[#172D6B] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A]"
          >
            {labels.apply}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className="md:hidden p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Compact Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 flex flex-col gap-1">
          <button
            type="button"
            onClick={() => handleLinkClick('home', 'vacancies-section')}
            className="text-left px-3 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50 rounded-md"
          >
            {labels.vacancies}
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('home', 'monthly-calendar')}
            className="text-left px-3 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50 rounded-md"
          >
            {labels.monthly}
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('updates')}
            className="text-left px-3 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50 rounded-md"
          >
            {labels.updates}
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('track')}
            className="text-left px-3 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50 rounded-md"
          >
            {labels.track}
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('admin')}
            className="text-left px-3 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50 rounded-md"
          >
            {labels.admin}
          </button>
        </div>
      )}
    </header>
  );
};
