import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertSubscription,
  ApplicationRecord,
  PortalLanguage,
  PortalUpdate,
  Vacancy,
} from './types';
import {
  INITIAL_APPLICATIONS,
  INITIAL_MONTH_OPTIONS,
  INITIAL_UPDATES,
  INITIAL_VACANCIES,
  MONTHLY_TEMPLATES_POOL,
  PORTAL_UPI_ID,
} from './data/vacancyData';
import { ActiveView, Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { VacancyCatalog } from './components/VacancyCatalog';
import { VacancyDetailModal } from './components/VacancyDetailModal';
import { ApplicationPaymentModal } from './components/ApplicationPaymentModal';
import { MonthlyUpdatesSection } from './components/MonthlyUpdatesSection';
import { TrackApplicationView } from './components/TrackApplicationView';
import { AdminPanelView } from './components/AdminPanelView';

const STORAGE_KEYS = {
  vacancies: 'rozgarsetu_vacancies_v1',
  updates: 'rozgarsetu_updates_v1',
  applications: 'rozgarsetu_applications_v1',
  subscriptions: 'rozgarsetu_subscriptions_v1',
  language: 'rozgarsetu_language_v1',
};

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export const App: React.FC = () => {
  const [language, setLanguage] = useState<PortalLanguage>(() =>
    loadFromStorage<PortalLanguage>(STORAGE_KEYS.language, 'hi')
  );
  const [vacancies, setVacancies] = useState<Vacancy[]>(() =>
    loadFromStorage<Vacancy[]>(STORAGE_KEYS.vacancies, INITIAL_VACANCIES)
  );
  const [updates, setUpdates] = useState<PortalUpdate[]>(() =>
    loadFromStorage<PortalUpdate[]>(STORAGE_KEYS.updates, INITIAL_UPDATES)
  );
  const [applications, setApplications] = useState<ApplicationRecord[]>(() =>
    loadFromStorage<ApplicationRecord[]>(STORAGE_KEYS.applications, INITIAL_APPLICATIONS)
  );
  const [subscriptions, setSubscriptions] = useState<AlertSubscription[]>(() =>
    loadFromStorage<AlertSubscription[]>(STORAGE_KEYS.subscriptions, [])
  );

  const [activeView, setActiveView] = useState<ActiveView>('home');
  const [selectedMonth, setSelectedMonth] = useState<string>('all');
  const [detailVacancy, setDetailVacancy] = useState<Vacancy | null>(null);
  const [applyModalVacancy, setApplyModalVacancy] = useState<Vacancy | null>(null);
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [trackSearchId, setTrackSearchId] = useState('');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.language, JSON.stringify(language));
  }, [language]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.vacancies, JSON.stringify(vacancies));
  }, [vacancies]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.updates, JSON.stringify(updates));
  }, [updates]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.applications, JSON.stringify(applications));
  }, [applications]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.subscriptions, JSON.stringify(subscriptions));
  }, [subscriptions]);

  const monthOptions = useMemo(() => {
    const knownKeys = new Set(INITIAL_MONTH_OPTIONS.map((m) => m.key));
    const extraMonths: { key: string; labelEn: string; labelHi: string }[] = [];
    vacancies.forEach((v) => {
      if (!knownKeys.has(v.monthKey)) {
        knownKeys.add(v.monthKey);
        extraMonths.push({
          key: v.monthKey,
          labelEn: v.monthLabel,
          labelHi: v.monthLabelHi,
        });
      }
    });
    return [...INITIAL_MONTH_OPTIONS, ...extraMonths];
  }, [vacancies]);

  const totalOpenPosts = useMemo(
    () =>
      vacancies
        .filter((v) => v.status !== 'Closed')
        .reduce((sum, v) => sum + v.totalPosts, 0),
    [vacancies]
  );

  const handleNavigate = (view: ActiveView, sectionId?: string) => {
    setActiveView(view);
    if (view === 'home' && sectionId) {
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleOpenApplyModal = (vacancy: Vacancy | null) => {
    setDetailVacancy(null);
    setApplyModalVacancy(vacancy);
    setIsApplyModalOpen(true);
  };

  const handleSubmitApplication = (record: ApplicationRecord) => {
    setApplications((prev) => [record, ...prev]);
  };

  const handleAddVacancy = (newVacancy: Vacancy) => {
    setVacancies((prev) => [newVacancy, ...prev]);
    const autoUpdate: PortalUpdate = {
      id: `upd-auto-${Date.now()}`,
      type: 'New Form',
      title: `New Form Live (${newVacancy.monthLabel}): ${newVacancy.title}`,
      titleHi: `नया फॉर्म जारी (${newVacancy.monthLabelHi}): ${newVacancy.titleHi}`,
      monthKey: newVacancy.monthKey,
      publishedDate: newVacancy.startDate,
      vacancyId: newVacancy.id,
      details: `${newVacancy.totalPosts.toLocaleString('en-IN')} posts under ${newVacancy.department}. Last date: ${newVacancy.lastDate}.`,
      detailsHi: `${newVacancy.departmentHi} में ${newVacancy.totalPosts.toLocaleString('en-IN')} पद। अंतिम तिथि: ${newVacancy.lastDate}।`,
    };
    setUpdates((prev) => [autoUpdate, ...prev]);
  };

  const handleAddUpdate = (newUpdate: PortalUpdate) => {
    setUpdates((prev) => [newUpdate, ...prev]);
  };

  const handleUpdatePaymentStatus = (
    appId: string,
    paymentStatus: ApplicationRecord['paymentStatus'],
    applicationStatus: ApplicationRecord['applicationStatus']
  ) => {
    setApplications((prev) =>
      prev.map((app) =>
        app.id === appId
          ? {
              ...app,
              paymentStatus,
              applicationStatus,
              remarks:
                paymentStatus === 'Verified'
                  ? `UTR ${app.utrNumber} verified on ${PORTAL_UPI_ID}.`
                  : `Payment could not be matched with UTR ${app.utrNumber}.`,
            }
          : app
      )
    );
  };

  const handleSubscribeAlert = (contact: string, channel: 'Mobile / WhatsApp' | 'Email') => {
    const entry: AlertSubscription = {
      id: `sub-${Date.now()}`,
      contact,
      channel,
      subscribedAt: new Date().toLocaleDateString('en-IN'),
    };
    setSubscriptions((prev) => [entry, ...prev]);
  };

  const handleSyncNextMonth = (): { addedCount: number; monthLabel: string } => {
    // Release February 2027 monthly batch if not yet released, or March 2027 if Feb already exists
    const targetCycles = [
      {
        key: '2027-02',
        labelEn: 'February 2027',
        labelHi: 'फरवरी 2027',
        startDate: '01 Feb 2027',
        lastDate: '28 Feb 2027',
        examDate: 'Apr 2027',
      },
      {
        key: '2027-03',
        labelEn: 'March 2027',
        labelHi: 'मार्च 2027',
        startDate: '01 Mar 2027',
        lastDate: '31 Mar 2027',
        examDate: 'May 2027',
      },
    ];

    const target = targetCycles.find(
      (cycle) => !vacancies.some((v) => v.monthKey === cycle.key)
    );

    if (!target) {
      return { addedCount: 0, monthLabel: '2027' };
    }

    const generatedVacancies: Vacancy[] = MONTHLY_TEMPLATES_POOL.map((tpl, idx) => ({
      id: `vac-${target.key}-${idx + 1}`,
      title: tpl.titlePrefix,
      titleHi: tpl.titleHiPrefix,
      department: tpl.department,
      departmentHi: tpl.departmentHi,
      category: tpl.category,
      monthKey: target.key,
      monthLabel: target.labelEn,
      monthLabelHi: target.labelHi,
      totalPosts: tpl.posts,
      qualification: tpl.qualification,
      qualificationHi: tpl.qualificationHi,
      ageLimit: tpl.ageLimit,
      salary: tpl.salary,
      startDate: target.startDate,
      lastDate: target.lastDate,
      examDate: target.examDate,
      feeGeneral: tpl.feeGeneral,
      feeReserved: tpl.feeReserved,
      status: 'Open',
      summary: `Fresh ${target.labelEn} recruitment drive under ${tpl.department}. Online form open with UPI QR verification.`,
      summaryHi: `${target.labelHi} माह की नई भर्ती — ${tpl.departmentHi}। ऑनलाइन फॉर्म भरने के बाद UPI QR द्वारा भुगतान करें।`,
      highlights: [
        `Released in ${target.labelEn} Monthly Update`,
        'Direct UPI QR Payment & Instant Application Slip',
      ],
      isNewThisMonth: true,
    }));

    const batchUpdate: PortalUpdate = {
      id: `upd-${target.key}-batch`,
      type: 'New Form',
      title: `${target.labelEn} Monthly Forms Released (${generatedVacancies.length} New Drives)`,
      titleHi: `${target.labelHi} माह के ${generatedVacancies.length} नए भर्ती फॉर्म जारी`,
      monthKey: target.key,
      publishedDate: new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      vacancyId: generatedVacancies[0].id,
      details: `New monthly recruitment batch for ${target.labelEn} is now live for online applications.`,
      detailsHi: `${target.labelHi} माह के सभी नए ऑनलाइन फॉर्म अब आवेदन के लिए उपलब्ध हैं।`,
    };

    setVacancies((prev) => [...generatedVacancies, ...prev]);
    setUpdates((prev) => [batchUpdate, ...prev]);
    setSelectedMonth(target.key);

    return {
      addedCount: generatedVacancies.length,
      monthLabel: language === 'hi' ? target.labelHi : target.labelEn,
    };
  };

  const handleOpenVacancyById = (vacancyId: string) => {
    const found = vacancies.find((v) => v.id === vacancyId);
    if (found) {
      setDetailVacancy(found);
    } else {
      setActiveView('home');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <Navbar
        activeView={activeView}
        onNavigate={handleNavigate}
        onQuickApply={() => handleOpenApplyModal(vacancies[0] || null)}
        language={language}
      />

      <main className="flex-1">
        {activeView === 'home' && (
          <>
            <HeroSection
              language={language}
              onLanguageChange={setLanguage}
              totalVacancies={vacancies.length}
              totalPosts={totalOpenPosts}
              activeMonthLabel={language === 'hi' ? 'दिसंबर 2026 बैच सक्रिय' : 'December 2026 Cycle Active'}
              onBrowseForms={() =>
                document.getElementById('vacancies-section')?.scrollIntoView({ behavior: 'smooth' })
              }
              onTrackForm={() => handleNavigate('track')}
            />

            <VacancyCatalog
              vacancies={vacancies}
              monthOptions={monthOptions}
              selectedMonth={selectedMonth}
              onSelectMonth={setSelectedMonth}
              onViewDetails={(vac) => setDetailVacancy(vac)}
              onApply={(vac) => handleOpenApplyModal(vac)}
              language={language}
            />

            <MonthlyUpdatesSection
              updates={updates}
              vacancies={vacancies}
              language={language}
              subscriptions={subscriptions}
              onSubscribeAlert={handleSubscribeAlert}
              onSyncNextMonth={handleSyncNextMonth}
              onOpenVacancyById={handleOpenVacancyById}
            />
          </>
        )}

        {activeView === 'updates' && (
          <MonthlyUpdatesSection
            updates={updates}
            vacancies={vacancies}
            language={language}
            subscriptions={subscriptions}
            onSubscribeAlert={handleSubscribeAlert}
            onSyncNextMonth={handleSyncNextMonth}
            onOpenVacancyById={handleOpenVacancyById}
          />
        )}

        {activeView === 'track' && (
          <TrackApplicationView
            applications={applications}
            initialSearchId={trackSearchId}
            language={language}
            onBackToVacancies={() => handleNavigate('home')}
          />
        )}

        {activeView === 'admin' && (
          <AdminPanelView
            vacancies={vacancies}
            updates={updates}
            applications={applications}
            language={language}
            onAddVacancy={handleAddVacancy}
            onAddUpdate={handleAddUpdate}
            onUpdatePaymentStatus={handleUpdatePaymentStatus}
            onSyncNextMonth={handleSyncNextMonth}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="bg-white border-t border-slate-200 py-8 no-print">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            <p className="font-display font-bold text-slate-900 text-sm">RozgarSetu</p>
            <p className="mt-1">
              {language === 'hi'
                ? `मासिक भर्ती एवं ऑनलाइन फॉर्म पोर्टल · आधिकारिक UPI: ${PORTAL_UPI_ID}`
                : `Monthly Recruitment & Online Form Portal · Official UPI: ${PORTAL_UPI_ID}`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-slate-600 font-medium">
            <button
              type="button"
              onClick={() => handleNavigate('home', 'vacancies-section')}
              className="hover:text-slate-900 cursor-pointer"
            >
              {language === 'hi' ? 'रिक्तियां' : 'Vacancies'}
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('updates')}
              className="hover:text-slate-900 cursor-pointer"
            >
              {language === 'hi' ? 'मासिक अपडेट' : 'Updates'}
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('track')}
              className="hover:text-slate-900 cursor-pointer"
            >
              {language === 'hi' ? 'आवेदन ट्रैक' : 'Track Form'}
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('admin')}
              className="hover:text-slate-900 cursor-pointer"
            >
              {language === 'hi' ? 'एडमिन पैनल' : 'Admin Panel'}
            </button>
          </div>
        </div>
      </footer>

      {/* Vacancy Notification Modal */}
      {detailVacancy && (
        <VacancyDetailModal
          vacancy={detailVacancy}
          language={language}
          onClose={() => setDetailVacancy(null)}
          onApply={(vac) => handleOpenApplyModal(vac)}
        />
      )}

      {/* Application Form + Mandatory Paytm UPI QR Payment Modal */}
      {isApplyModalOpen && (
        <ApplicationPaymentModal
          vacancies={vacancies}
          initialVacancy={applyModalVacancy}
          language={language}
          onSubmitApplication={handleSubmitApplication}
          onClose={() => setIsApplyModalOpen(false)}
          onGoToTrack={(appId) => {
            setIsApplyModalOpen(false);
            setTrackSearchId(appId);
            setActiveView('track');
          }}
        />
      )}
    </div>
  );
};

export default App;
