import React, { useState } from 'react';
import { Check, PlusCircle, RefreshCw, X } from 'lucide-react';
import {
  ApplicationRecord,
  PortalLanguage,
  PortalUpdate,
  UpdateType,
  Vacancy,
  VacancyCategory,
} from '../types';
import { PORTAL_UPI_ID } from '../data/vacancyData';

interface AdminPanelViewProps {
  vacancies: Vacancy[];
  updates: PortalUpdate[];
  applications: ApplicationRecord[];
  language: PortalLanguage;
  onAddVacancy: (vacancy: Vacancy) => void;
  onAddUpdate: (update: PortalUpdate) => void;
  onUpdatePaymentStatus: (
    appId: string,
    paymentStatus: ApplicationRecord['paymentStatus'],
    applicationStatus: ApplicationRecord['applicationStatus']
  ) => void;
  onSyncNextMonth: () => { addedCount: number; monthLabel: string };
}

export const AdminPanelView: React.FC<AdminPanelViewProps> = ({
  vacancies,
  applications,
  language,
  onAddVacancy,
  onAddUpdate,
  onUpdatePaymentStatus,
  onSyncNextMonth,
}) => {
  const [activeTab, setActiveTab] = useState<'payments' | 'publish_vacancy' | 'post_update'>(
    'payments'
  );
  const [bannerNotice, setBannerNotice] = useState('');

  // Publish Monthly Vacancy State
  const [title, setTitle] = useState('');
  const [titleHi, setTitleHi] = useState('');
  const [department, setDepartment] = useState('');
  const [category, setCategory] = useState<VacancyCategory>('Government');
  const [monthKey, setMonthKey] = useState('2027-01');
  const [totalPosts, setTotalPosts] = useState('1200');
  const [qualification, setQualification] = useState('12th Pass / Graduate');
  const [ageLimit, setAgeLimit] = useState('18 – 30 Years');
  const [salary, setSalary] = useState('₹25,500 – ₹81,100');
  const [lastDate, setLastDate] = useState('31 Jan 2027');
  const [feeGeneral, setFeeGeneral] = useState('150');
  const [feeReserved, setFeeReserved] = useState('75');
  const [summary, setSummary] = useState('');

  // Post Update State
  const [updType, setUpdType] = useState<UpdateType>('New Form');
  const [updTitle, setUpdTitle] = useState('');
  const [updTitleHi, setUpdTitleHi] = useState('');
  const [updMonthKey, setUpdMonthKey] = useState('2026-12');
  const [updVacancyId, setUpdVacancyId] = useState(vacancies[0]?.id || '');
  const [updDetails, setUpdDetails] = useState('');

  const showBanner = (msg: string) => {
    setBannerNotice(msg);
    setTimeout(() => setBannerNotice(''), 4000);
  };

  const monthNamesMap: Record<string, { en: string; hi: string }> = {
    '2026-12': { en: 'December 2026', hi: 'दिसंबर 2026' },
    '2027-01': { en: 'January 2027', hi: 'जनवरी 2027' },
    '2027-02': { en: 'February 2027', hi: 'फरवरी 2027' },
    '2027-03': { en: 'March 2027', hi: 'मार्च 2027' },
  };

  const handlePublishVacancy = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !department.trim()) return;

    const mInfo = monthNamesMap[monthKey] || { en: monthKey, hi: monthKey };
    const newVac: Vacancy = {
      id: `vac-${Date.now()}`,
      title: title.trim(),
      titleHi: titleHi.trim() || title.trim(),
      department: department.trim(),
      departmentHi: department.trim(),
      category,
      monthKey,
      monthLabel: mInfo.en,
      monthLabelHi: mInfo.hi,
      totalPosts: Number(totalPosts) || 500,
      qualification: qualification.trim(),
      qualificationHi: qualification.trim(),
      ageLimit: ageLimit.trim(),
      salary: salary.trim(),
      startDate: new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      lastDate: lastDate.trim(),
      examDate: 'To Be Announced',
      feeGeneral: Number(feeGeneral) || 100,
      feeReserved: Number(feeReserved) || 50,
      status: 'Open',
      summary:
        summary.trim() ||
        `Monthly recruitment notice for ${title.trim()} under ${department.trim()}.`,
      summaryHi:
        summary.trim() ||
        `${department.trim()} के अंतर्गत ${titleHi.trim() || title.trim()} की मासिक भर्ती।`,
      highlights: [
        'Online Form + Direct UPI QR Payment',
        `Scheduled for ${mInfo.en} Recruitment Cycle`,
      ],
      isNewThisMonth: true,
    };

    onAddVacancy(newVac);
    setTitle('');
    setTitleHi('');
    setDepartment('');
    setSummary('');
    showBanner(
      language === 'hi'
        ? `नया मासिक फॉर्म "${newVac.titleHi}" सफलतापूर्वक लाइव हो गया!`
        : `Published "${newVac.title}" for ${mInfo.en}!`
    );
  };

  const handlePublishUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!updTitle.trim()) return;

    const newUpdate: PortalUpdate = {
      id: `upd-${Date.now()}`,
      type: updType,
      title: updTitle.trim(),
      titleHi: updTitleHi.trim() || updTitle.trim(),
      monthKey: updMonthKey,
      publishedDate: new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      vacancyId: updVacancyId || undefined,
      details: updDetails.trim() || 'Official monthly recruitment notice updated on portal.',
      detailsHi: updDetails.trim() || 'पोर्टल पर नया आधिकारिक मासिक अपडेट जारी किया गया है।',
    };

    onAddUpdate(newUpdate);
    setUpdTitle('');
    setUpdTitleHi('');
    setUpdDetails('');
    showBanner(
      language === 'hi' ? 'नया अपडेट लाइव फ़ीड में जुड़ गया!' : 'New monthly update published!'
    );
  };

  const totalCollected = applications
    .filter((a) => a.paymentStatus === 'Verified')
    .reduce((acc, cur) => acc + cur.feeAmount, 0);
  const pendingCount = applications.filter((a) => a.paymentStatus === 'Pending Verification').length;

  return (
    <section className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            {language === 'hi'
              ? 'एडमिन व मासिक फॉर्म प्रबंधन पैनल'
              : 'Admin Console — Monthly Forms & UPI Verification'}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {language === 'hi'
              ? `हर महीने के नए फॉर्म जारी करें, अपडेट डालें और ${PORTAL_UPI_ID} पर प्राप्त UPI पेमेंट सत्यापित करें।`
              : `Publish new monthly recruitment forms, post live notices, and verify candidate UTR payments sent to ${PORTAL_UPI_ID}.`}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            const res = onSyncNextMonth();
            showBanner(
              res.addedCount > 0
                ? `${res.addedCount} new forms released for ${res.monthLabel}!`
                : 'Next month batch is already released on the portal.'
            );
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#1E3A8A] hover:bg-[#172D6B] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>
            {language === 'hi' ? 'अगले माह का नया बैच जारी करें' : 'Release Next Month Batch'}
          </span>
        </button>
      </div>

      {/* Admin Summary Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <p className="text-xs text-slate-500">Total Live Forms</p>
          <p className="font-mono tabular-nums text-2xl font-bold text-slate-900 mt-1">
            {vacancies.length}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <p className="text-xs text-slate-500">Submitted Applications</p>
          <p className="font-mono tabular-nums text-2xl font-bold text-slate-900 mt-1">
            {applications.length}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <p className="text-xs text-slate-500">Pending UTR Review</p>
          <p className="font-mono tabular-nums text-2xl font-bold text-[#B45309] mt-1">
            {pendingCount}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <p className="text-xs text-slate-500">Verified UPI Collection</p>
          <p className="font-mono tabular-nums text-2xl font-bold text-[#15803D] mt-1">
            ₹{totalCollected.toLocaleString('en-IN')}
          </p>
        </div>
      </div>

      {bannerNotice && (
        <div className="mb-6 p-3.5 rounded-lg bg-[#F0FDF4] border border-emerald-200 text-sm text-[#15803D] font-medium">
          {bannerNotice}
        </div>
      )}

      {/* Admin Tab Switcher */}
      <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg mb-6 overflow-x-auto max-w-full">
        <button
          type="button"
          onClick={() => setActiveTab('payments')}
          className={`px-4 py-2 text-xs font-semibold rounded-md whitespace-nowrap cursor-pointer ${
            activeTab === 'payments' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
          }`}
        >
          {language === 'hi' ? 'UPI पेमेंट एवं आवेदन सत्यापन' : 'Verify UPI Payments'}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('publish_vacancy')}
          className={`px-4 py-2 text-xs font-semibold rounded-md whitespace-nowrap cursor-pointer ${
            activeTab === 'publish_vacancy'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600'
          }`}
        >
          {language === 'hi' ? '+ नया मासिक फॉर्म जोड़ें' : '+ Publish Monthly Form'}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('post_update')}
          className={`px-4 py-2 text-xs font-semibold rounded-md whitespace-nowrap cursor-pointer ${
            activeTab === 'post_update' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
          }`}
        >
          {language === 'hi' ? '+ नया अपडेट / नोटिस डालें' : '+ Post New Update'}
        </button>
      </div>

      {/* Tab 1: Verify UPI Payments Table */}
      {activeTab === 'payments' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4">App ID</th>
                  <th className="py-3 px-4">Candidate</th>
                  <th className="py-3 px-4">Vacancy Form</th>
                  <th className="py-3 px-4">UTR Reference</th>
                  <th className="py-3 px-4 text-right">Fee</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {applications.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-50/60">
                    <td className="py-3 px-4 font-mono text-xs font-semibold text-[#1E3A8A] whitespace-nowrap">
                      {app.id}
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-medium text-slate-900">{app.fullName}</p>
                      <p className="text-xs text-slate-500 font-mono tabular-nums">{app.mobile}</p>
                    </td>
                    <td className="py-3 px-4 max-w-[220px]">
                      <p className="text-slate-800 truncate">{app.vacancyTitle}</p>
                      <p className="text-xs text-slate-500">{app.category}</p>
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-800 whitespace-nowrap">
                      {app.utrNumber}
                      <span className="block text-slate-400">{app.paymentApp}</span>
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap">
                      ₹{app.feeAmount}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap text-xs font-semibold">
                      {app.paymentStatus === 'Verified' && (
                        <span className="text-[#15803D]">Verified</span>
                      )}
                      {app.paymentStatus === 'Pending Verification' && (
                        <span className="text-[#B45309]">Pending</span>
                      )}
                      {app.paymentStatus === 'Rejected' && (
                        <span className="text-red-700">Rejected</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdatePaymentStatus(
                              app.id,
                              'Verified',
                              'Approved & Admit Card Ready'
                            )
                          }
                          title="Verify Payment"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#15803D] bg-[#F0FDF4] border border-emerald-200 hover:bg-emerald-100 rounded cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Verify</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdatePaymentStatus(app.id, 'Rejected', 'Rejected')
                          }
                          title="Reject Payment"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-red-700 bg-red-50 border border-red-200 hover:bg-red-100 rounded cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>Reject</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Publish New Monthly Vacancy */}
      {activeTab === 'publish_vacancy' && (
        <form
          onSubmit={handlePublishVacancy}
          className="bg-white border border-slate-200 rounded-xl p-6 space-y-4 max-w-3xl"
        >
          <h2 className="font-display text-lg font-bold text-slate-900">
            {language === 'hi'
              ? 'नया मासिक वेकेंसी फॉर्म प्रकाशित करें'
              : 'Publish New Monthly Vacancy Form'}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Post Title (English) *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. State Clerk & Computer Operator"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#1E3A8A]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Post Title (Hindi - Optional)
              </label>
              <input
                type="text"
                value={titleHi}
                onChange={(e) => setTitleHi(e.target.value)}
                placeholder="उदा. राज्य क्लर्क एवं कंप्यूटर ऑपरेटर भर्ती"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#1E3A8A]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Department / Board *
              </label>
              <input
                type="text"
                required
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder="e.g. State Selection Board"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#1E3A8A]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Target Month
              </label>
              <select
                value={monthKey}
                onChange={(e) => setMonthKey(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg"
              >
                <option value="2026-12">December 2026</option>
                <option value="2027-01">January 2027</option>
                <option value="2027-02">February 2027</option>
                <option value="2027-03">March 2027</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as VacancyCategory)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg"
              >
                <option value="Government">Government</option>
                <option value="Railway">Railway</option>
                <option value="Banking">Banking</option>
                <option value="Defence">Defence</option>
                <option value="Teaching">Teaching</option>
                <option value="Technical">Technical</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Total Posts</label>
              <input
                type="number"
                value={totalPosts}
                onChange={(e) => setTotalPosts(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Gen/OBC Fee (₹)
              </label>
              <input
                type="number"
                value={feeGeneral}
                onChange={(e) => setFeeGeneral(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                SC/ST Fee (₹)
              </label>
              <input
                type="number"
                value={feeReserved}
                onChange={(e) => setFeeReserved(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Last Date</label>
              <input
                type="text"
                value={lastDate}
                onChange={(e) => setLastDate(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Qualification</label>
              <input
                type="text"
                value={qualification}
                onChange={(e) => setQualification(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Age Limit</label>
              <input
                type="text"
                value={ageLimit}
                onChange={(e) => setAgeLimit(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Salary Range</label>
              <input
                type="text"
                value={salary}
                onChange={(e) => setSalary(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Short Summary / Instructions
            </label>
            <textarea
              rows={2}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Recruitment details and eligibility notes..."
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
            />
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1E3A8A] hover:bg-[#172D6B] rounded-lg cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>{language === 'hi' ? 'नया फॉर्म लाइव करें' : 'Publish Vacancy Live'}</span>
          </button>
        </form>
      )}

      {/* Tab 3: Post New Monthly Update */}
      {activeTab === 'post_update' && (
        <form
          onSubmit={handlePublishUpdate}
          className="bg-white border border-slate-200 rounded-xl p-6 space-y-4 max-w-2xl"
        >
          <h2 className="font-display text-lg font-bold text-slate-900">
            {language === 'hi'
              ? 'नया अपडेट / एडमिट कार्ड / रिजल्ट पोस्ट करें'
              : 'Post New Recruitment Update / Notice'}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Update Type</label>
              <select
                value={updType}
                onChange={(e) => setUpdType(e.target.value as UpdateType)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg"
              >
                <option value="New Form">New Form</option>
                <option value="Admit Card">Admit Card</option>
                <option value="Result">Result</option>
                <option value="Date Extended">Date Extended</option>
                <option value="Notice">Notice</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Month</label>
              <select
                value={updMonthKey}
                onChange={(e) => setUpdMonthKey(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg"
              >
                <option value="2026-12">December 2026</option>
                <option value="2027-01">January 2027</option>
                <option value="2027-02">February 2027</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Update Headline (English) *
            </label>
            <input
              type="text"
              required
              value={updTitle}
              onChange={(e) => setUpdTitle(e.target.value)}
              placeholder="e.g. January 2027 Admit Card & Exam Date Released"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Update Headline (Hindi - Optional)
            </label>
            <input
              type="text"
              value={updTitleHi}
              onChange={(e) => setUpdTitleHi(e.target.value)}
              placeholder="उदा. जनवरी 2027 परीक्षा का एडमिट कार्ड जारी"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Link to Vacancy Form (Optional)
            </label>
            <select
              value={updVacancyId}
              onChange={(e) => setUpdVacancyId(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg"
            >
              <option value="">None</option>
              {vacancies.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.title} ({v.monthLabel})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Details</label>
            <textarea
              rows={3}
              value={updDetails}
              onChange={(e) => setUpdDetails(e.target.value)}
              placeholder="Important instructions for candidates..."
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
            />
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1E3A8A] hover:bg-[#172D6B] rounded-lg cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>{language === 'hi' ? 'अपडेट प्रकाशित करें' : 'Publish Update'}</span>
          </button>
        </form>
      )}
    </section>
  );
};
