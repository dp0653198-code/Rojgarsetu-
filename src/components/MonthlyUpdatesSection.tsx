import React, { useMemo, useState } from 'react';
import { Bell, Calendar, CheckCircle2, RefreshCw } from 'lucide-react';
import {
  AlertSubscription,
  PortalLanguage,
  PortalUpdate,
  UpdateType,
  Vacancy,
} from '../types';

interface MonthlyUpdatesSectionProps {
  updates: PortalUpdate[];
  vacancies: Vacancy[];
  language: PortalLanguage;
  subscriptions: AlertSubscription[];
  onSubscribeAlert: (contact: string, channel: 'Mobile / WhatsApp' | 'Email') => void;
  onSyncNextMonth: () => { addedCount: number; monthLabel: string };
  onOpenVacancyById: (vacancyId: string) => void;
}

const UPDATE_TYPES: ('All' | UpdateType)[] = [
  'All',
  'New Form',
  'Admit Card',
  'Result',
  'Date Extended',
  'Notice',
];

export const MonthlyUpdatesSection: React.FC<MonthlyUpdatesSectionProps> = ({
  updates,
  language,
  subscriptions,
  onSubscribeAlert,
  onSyncNextMonth,
  onOpenVacancyById,
}) => {
  const [filterType, setFilterType] = useState<'All' | UpdateType>('All');
  const [contactInput, setContactInput] = useState('');
  const [channel, setChannel] = useState<'Mobile / WhatsApp' | 'Email'>('Mobile / WhatsApp');
  const [subFeedback, setSubFeedback] = useState('');
  const [syncMessage, setSyncMessage] = useState('');

  const filteredUpdates = useMemo(() => {
    if (filterType === 'All') return updates;
    return updates.filter((u) => u.type === filterType);
  }, [updates, filterType]);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const val = contactInput.trim();
    if (!val || val.length < 5) return;
    onSubscribeAlert(val, channel);
    setContactInput('');
    setSubFeedback(
      language === 'hi'
        ? 'मासिक वेकेंसी अलर्ट सक्रिय हो गया है!'
        : 'Subscribed! You will receive new monthly form updates.'
    );
    setTimeout(() => setSubFeedback(''), 4000);
  };

  const handleManualSync = () => {
    const result = onSyncNextMonth();
    if (result.addedCount > 0) {
      setSyncMessage(
        language === 'hi'
          ? `${result.monthLabel} के ${result.addedCount} नए फॉर्म पोर्टल पर जोड़े गए।`
          : `Released ${result.addedCount} new recruitment forms for ${result.monthLabel}.`
      );
    } else {
      setSyncMessage(
        language === 'hi'
          ? 'सभी नवीनतम मासिक फॉर्म पहले से अपडेट हैं।'
          : 'All upcoming monthly forms are already live and up to date.'
      );
    }
    setTimeout(() => setSyncMessage(''), 4500);
  };

  return (
    <section className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 border-t border-slate-200">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            {language === 'hi'
              ? 'मासिक नए अपडेट, एडमिट कार्ड एवं कैलेंडर'
              : 'Monthly Updates, Notices & Release Feed'}
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            {language === 'hi'
              ? 'हर महीने आने वाले नए फॉर्म, अंतिम तिथि विस्तार और परीक्षा सूचनाएं।'
              : 'Continuous monthly notifications, deadline extensions, admit cards, and upcoming exam drops.'}
          </p>
        </div>

        <button
          type="button"
          onClick={handleManualSync}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#1E3A8A] bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>
            {language === 'hi' ? 'आगामी माह के नए फॉर्म जांचें' : 'Sync Next Month Forms'}
          </span>
        </button>
      </div>

      {syncMessage && (
        <div className="mb-5 p-3 rounded-lg bg-[#F0FDF4] border border-emerald-200 text-sm text-[#15803D] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{syncMessage}</span>
        </div>
      )}

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-1.5 mb-6">
        {UPDATE_TYPES.map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => setFilterType(type)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              filterType === type
                ? 'bg-[#1E3A8A] text-white border-[#1E3A8A]'
                : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
            }`}
          >
            {type}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Updates Feed */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
          {filteredUpdates.map((item) => (
            <div key={item.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="font-semibold text-[#1E3A8A]">{item.type}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{item.publishedDate}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{item.monthKey}</span>
                </div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  {language === 'hi' ? item.titleHi : item.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {language === 'hi' ? item.detailsHi : item.details}
                </p>
              </div>

              {item.vacancyId && (
                <button
                  type="button"
                  onClick={() => onOpenVacancyById(item.vacancyId!)}
                  className="px-3.5 py-2 text-xs font-semibold text-slate-800 bg-slate-50 border border-slate-200 hover:bg-slate-100 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {language === 'hi' ? 'फॉर्म देखें' : 'Open Form'}
                </button>
              )}
            </div>
          ))}
        </div>

        {/* Right Column: Monthly Alert Subscription */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-slate-900">
            <Bell className="w-5 h-5 text-[#1E3A8A]" />
            <h3 className="font-display text-lg font-bold">
              {language === 'hi' ? 'मासिक फॉर्म अलर्ट पाएं' : 'Monthly Form Alerts'}
            </h3>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            {language === 'hi'
              ? 'हर महीने नया भर्ती फॉर्म आते ही तुरंत सूचना पाने के लिए अपना मोबाइल नंबर या ईमेल जोड़ें।'
              : 'Get instant alerts whenever new monthly forms, admit cards, or deadline extensions are published.'}
          </p>

          <form onSubmit={handleSubscribe} className="space-y-3">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {(['Mobile / WhatsApp', 'Email'] as const).map((ch) => (
                <button
                  key={ch}
                  type="button"
                  onClick={() => setChannel(ch)}
                  className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    channel === ch ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  {ch}
                </button>
              ))}
            </div>

            <input
              type={channel === 'Email' ? 'email' : 'text'}
              required
              value={contactInput}
              onChange={(e) => setContactInput(e.target.value)}
              placeholder={
                channel === 'Email' ? 'you@example.com' : '10-digit WhatsApp Number'
              }
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#1E3A8A]"
            />

            <button
              type="submit"
              className="w-full py-2.5 text-sm font-semibold text-white bg-[#1E3A8A] hover:bg-[#172D6B] rounded-lg transition-colors cursor-pointer"
            >
              {language === 'hi' ? 'मासिक अपडेट चालू करें' : 'Enable Monthly Alerts'}
            </button>
          </form>

          {subFeedback && (
            <p className="text-xs font-medium text-[#15803D]">{subFeedback}</p>
          )}

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              <span>{language === 'hi' ? 'सक्रिय सब्सक्राइबर' : 'Active Subscribers'}</span>
            </span>
            <span className="font-mono tabular-nums font-semibold text-slate-900">
              {(1240 + subscriptions.length).toLocaleString('en-IN')}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
