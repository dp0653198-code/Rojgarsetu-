import React, { useMemo, useState } from 'react';
import { CheckCircle2, Clock, Printer, Search, XCircle } from 'lucide-react';
import { ApplicationRecord, PortalLanguage } from '../types';

interface TrackApplicationViewProps {
  applications: ApplicationRecord[];
  initialSearchId?: string;
  language: PortalLanguage;
  onBackToVacancies: () => void;
}

export const TrackApplicationView: React.FC<TrackApplicationViewProps> = ({
  applications,
  initialSearchId = '',
  language,
  onBackToVacancies,
}) => {
  const [query, setQuery] = useState(initialSearchId);
  const [selectedId, setSelectedId] = useState<string>(initialSearchId || applications[0]?.id || '');

  const matchingApps = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return applications;
    return applications.filter(
      (a) =>
        a.id.toLowerCase().includes(q) ||
        a.mobile.toLowerCase().includes(q) ||
        a.utrNumber.toLowerCase().includes(q) ||
        a.fullName.toLowerCase().includes(q)
    );
  }, [applications, query]);

  const activeApp = useMemo(() => {
    return (
      applications.find((a) => a.id === selectedId) ||
      matchingApps[0] ||
      null
    );
  }, [applications, selectedId, matchingApps]);

  const statusDisplay = (app: ApplicationRecord) => {
    if (app.paymentStatus === 'Verified') {
      return {
        label: language === 'hi' ? 'पेमेंट सत्यापित (Approved)' : 'Payment Verified · Approved',
        color: 'text-[#15803D]',
        icon: <CheckCircle2 className="w-4 h-4 text-[#15803D]" />,
      };
    }
    if (app.paymentStatus === 'Rejected') {
      return {
        label: language === 'hi' ? 'अस्वीकृत (Rejected)' : 'Payment Rejected',
        color: 'text-red-700',
        icon: <XCircle className="w-4 h-4 text-red-700" />,
      };
    }
    return {
      label: language === 'hi' ? 'UPI सत्यापन लंबित' : 'Pending UPI Verification',
      color: 'text-[#B45309]',
      icon: <Clock className="w-4 h-4 text-[#B45309]" />,
    };
  };

  return (
    <section className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 no-print">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            {language === 'hi'
              ? 'आवेदन एवं UPI पेमेंट स्टेटस ट्रैक करें'
              : 'Track Application & Payment Status'}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {language === 'hi'
              ? 'Application ID, मोबाइल नंबर या UTR नंबर डालकर अपनी रसीद व सत्यापन स्थिति देखें।'
              : 'Search by Application ID, Mobile Number, or UPI UTR number to check verification status and print your slip.'}
          </p>
        </div>

        <button
          type="button"
          onClick={onBackToVacancies}
          className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer self-start"
        >
          ← {language === 'hi' ? 'सभी वेकेंसी देखें' : 'Back to Vacancies'}
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-xl mb-8 no-print">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={
            language === 'hi'
              ? 'उदाहरण: RS-202612-84102 या मोबाइल / UTR नंबर...'
              : 'Search Application ID (e.g. RS-202612-84102), Mobile, or UTR...'
          }
          className="w-full pl-10 pr-4 py-3 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#1E3A8A]"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Application List */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl overflow-hidden no-print">
          <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-700 flex justify-between">
            <span>{language === 'hi' ? 'जमा किए गए फॉर्म' : 'Submitted Applications'}</span>
            <span className="font-mono tabular-nums">{matchingApps.length}</span>
          </div>

          {matchingApps.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              {language === 'hi' ? 'कोई आवेदन नहीं मिला।' : 'No matching application record found.'}
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {matchingApps.map((app) => {
                const st = statusDisplay(app);
                const isSelected = activeApp?.id === app.id;
                return (
                  <button
                    key={app.id}
                    type="button"
                    onClick={() => setSelectedId(app.id)}
                    className={`w-full text-left p-4 transition-colors cursor-pointer ${
                      isSelected ? 'bg-slate-50' : 'hover:bg-slate-50/70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono font-semibold text-[#1E3A8A]">{app.id}</span>
                      <span className={`inline-flex items-center gap-1 font-medium ${st.color}`}>
                        {st.icon}
                        <span>{app.paymentStatus}</span>
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-slate-900 mt-1">{app.fullName}</p>
                    <p className="text-xs text-slate-600 truncate">{app.vacancyTitle}</p>
                    <p className="text-xs text-slate-400 font-mono tabular-nums mt-1">
                      UTR: {app.utrNumber} · ₹{app.feeAmount}
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Detailed Slip & Status */}
        <div className="lg:col-span-7">
          {activeApp ? (
            <div className="printable-receipt bg-white border border-slate-200 rounded-xl p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-200">
                <div>
                  <p className="text-xs text-slate-500">Application Reference</p>
                  <h2 className="font-mono text-xl font-bold text-[#1E3A8A]">
                    {activeApp.id}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Submitted: {activeApp.submittedAt}
                  </p>
                </div>

                <div className="text-left sm:text-right">
                  {(() => {
                    const st = statusDisplay(activeApp);
                    return (
                      <div className={`inline-flex items-center gap-1.5 text-sm font-semibold ${st.color}`}>
                        {st.icon}
                        <span>{st.label}</span>
                      </div>
                    );
                  })()}
                  <p className="text-xs text-slate-600 mt-0.5">
                    Form Status: {activeApp.applicationStatus}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-xs text-slate-500">Candidate Name</p>
                  <p className="font-semibold text-slate-900">{activeApp.fullName}</p>
                  <p className="text-xs text-slate-600">
                    S/D/O {activeApp.fatherName} · {activeApp.category} · {activeApp.gender}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Vacancy & Department</p>
                  <p className="font-semibold text-slate-900">{activeApp.vacancyTitle}</p>
                  <p className="text-xs text-slate-600">{activeApp.department}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Mobile & Email</p>
                  <p className="font-mono tabular-nums text-slate-900">{activeApp.mobile}</p>
                  <p className="text-xs text-slate-600">{activeApp.email}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Qualification</p>
                  <p className="text-slate-900">
                    {activeApp.qualification} ({activeApp.percentage})
                  </p>
                  <p className="text-xs text-slate-600">{activeApp.address}</p>
                </div>
              </div>

              <div className="p-4 rounded-lg bg-[#F8FAFC] border border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                <div>
                  <p className="text-xs text-slate-500">Fee Amount</p>
                  <p className="font-mono tabular-nums font-bold text-slate-900">
                    ₹{activeApp.feeAmount}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">UPI Receiver</p>
                  <p className="font-mono text-xs font-semibold text-slate-900 mt-0.5">
                    {activeApp.paymentUpiId}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">UTR Number</p>
                  <p className="font-mono tabular-nums font-semibold text-slate-900">
                    {activeApp.utrNumber}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">UPI App</p>
                  <p className="font-medium text-slate-900">{activeApp.paymentApp}</p>
                </div>
              </div>

              {activeApp.remarks && (
                <p className="text-xs text-slate-600">
                  <span className="font-semibold text-slate-800">Admin Note:</span>{' '}
                  {activeApp.remarks}
                </p>
              )}

              <div className="pt-2 flex justify-end no-print">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>{language === 'hi' ? 'प्रिंट स्लिप' : 'Print Confirmation Slip'}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
              {language === 'hi'
                ? 'विवरण देखने के लिए बाईं सूची से कोई आवेदन चुनें।'
                : 'Select an application from the list to inspect details.'}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
