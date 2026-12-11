import React, { useState } from 'react';
import { ArrowRight, BookOpen } from 'lucide-react';
import { PortalLanguage } from '../types';
import { HERO_IMAGE_PATH, PORTAL_UPI_ID } from '../data/vacancyData';

interface HeroSectionProps {
  language: PortalLanguage;
  onLanguageChange: (lang: PortalLanguage) => void;
  totalVacancies: number;
  totalPosts: number;
  activeMonthLabel: string;
  onBrowseForms: () => void;
  onTrackForm: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  language,
  onLanguageChange,
  totalVacancies,
  totalPosts,
  activeMonthLabel,
  onBrowseForms,
  onTrackForm,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <section className="bg-white border-b border-slate-200">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-8 pb-10">
        {/* Workspace Language & Monthly Cycle Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 border-b border-slate-100">
          <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-600">
            <span className="font-medium text-slate-900">
              {language === 'hi' ? 'मासिक भर्ती पोर्टल' : 'Monthly Recruitment Portal'}
            </span>
            <span aria-hidden="true">·</span>
            <span>{activeMonthLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-slate-700">{PORTAL_UPI_ID}</span>
          </div>

          <div
            role="group"
            aria-label="Language switch"
            className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg"
          >
            <button
              type="button"
              onClick={() => onLanguageChange('hi')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                language === 'hi'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              हिंदी / Hinglish
            </button>
            <button
              type="button"
              onClick={() => onLanguageChange('en')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                language === 'en'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              English
            </button>
          </div>
        </div>

        {/* 2-Column Hero Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-center">
            <p className="text-sm font-medium text-[#1E3A8A] mb-3">
              {language === 'hi'
                ? 'दिसंबर 2026 एवं मासिक नई भर्तियां'
                : 'December 2026 & Monthly Recruitment Cycle'}
            </p>
            <h1
              className="font-display font-bold text-slate-900 tracking-tight leading-[1.12] mb-4 max-w-2xl"
              style={{
                fontSize: 'clamp(2.15rem, 3.8vw, 3.35rem)',
                textWrap: 'balance',
              }}
            >
              {language === 'hi'
                ? 'सरकारी एवं विभागीय वेकेंसी फॉर्म भरें और तुरंत UPI पेमेंट करें'
                : 'Apply for Monthly Job Vacancies with Direct UPI Fee Verification'}
            </h1>
            <p className="text-base text-slate-600 leading-relaxed max-w-[65ch] mb-7">
              {language === 'hi'
                ? 'हर महीने नए सरकारी, रेलवे, बैंकिंग, पुलिस और तकनीकी भर्ती फॉर्म यहाँ अपडेट होते हैं। ऑनलाइन फॉर्म भरें, आधिकारिक Paytm UPI QR कोड पर शुल्क जमा करें और तुरंत आवेदन रसीद प्राप्त करें।'
                : 'Fresh monthly recruitment forms across Government, Railway, Banking, Defence, and Technical boards. Complete your online application, pay the exact fee via the verified Paytm UPI QR, and download your stamped confirmation slip.'}
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onBrowseForms}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#1E3A8A] hover:bg-[#172D6B] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>
                  {language === 'hi' ? 'दिसंबर के नए फॉर्म देखें' : 'Browse Active Forms'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onTrackForm}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {language === 'hi' ? 'अपना फॉर्म और पेमेंट ट्रैक करें' : 'Track Application Status'}
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="h-full min-h-[260px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
              {!imgFailed ? (
                <img
                  src={HERO_IMAGE_PATH}
                  alt="Candidate preparing and filling online recruitment application forms"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-slate-100 to-slate-200">
                  <BookOpen className="w-10 h-10 text-[#1E3A8A] mb-3" />
                  <p className="font-display font-semibold text-slate-900">
                    RozgarSetu Recruitment Portal
                  </p>
                  <p className="text-sm text-slate-600 mt-1">
                    Monthly Updated Vacancies & UPI Fee Portal
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-8 pt-8 border-t border-slate-200">
          <div className="p-4 rounded-lg border border-slate-200 bg-[#F8FAFC]">
            <p className="text-xs font-medium text-slate-500">
              {language === 'hi' ? 'सक्रिय भर्ती फॉर्म' : 'Active Recruitment Forms'}
            </p>
            <p className="mt-1 text-2xl font-bold text-slate-900 font-mono tabular-nums">
              {totalVacancies}
            </p>
          </div>
          <div className="p-4 rounded-lg border border-slate-200 bg-[#F8FAFC]">
            <p className="text-xs font-medium text-slate-500">
              {language === 'hi' ? 'कुल उपलब्ध पद' : 'Total Open Vacancies'}
            </p>
            <p className="mt-1 text-2xl font-bold text-slate-900 font-mono tabular-nums">
              {totalPosts.toLocaleString('en-IN')}
            </p>
          </div>
          <div className="p-4 rounded-lg border border-slate-200 bg-[#F8FAFC]">
            <p className="text-xs font-medium text-slate-500">
              {language === 'hi' ? 'आधिकारिक पेमेंट UPI' : 'Verified Fee UPI ID'}
            </p>
            <p className="mt-1 text-base sm:text-lg font-semibold text-[#1E3A8A] font-mono truncate">
              {PORTAL_UPI_ID}
            </p>
          </div>
          <div className="p-4 rounded-lg border border-slate-200 bg-[#F8FAFC]">
            <p className="text-xs font-medium text-slate-500">
              {language === 'hi' ? 'अपडेट आवृत्ति' : 'Portal Update Schedule'}
            </p>
            <p className="mt-1 text-base sm:text-lg font-semibold text-slate-900">
              {language === 'hi' ? 'हर माह नया अपडेट' : 'Every Month Auto-Cycle'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
