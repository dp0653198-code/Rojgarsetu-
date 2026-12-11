import React, { useMemo, useState } from 'react';
import { Calendar, CheckCircle2, Clock, FileText, Search } from 'lucide-react';
import { PortalLanguage, Vacancy, VacancyCategory } from '../types';

interface VacancyCatalogProps {
  vacancies: Vacancy[];
  monthOptions: { key: string; labelEn: string; labelHi: string }[];
  selectedMonth: string;
  onSelectMonth: (monthKey: string) => void;
  onViewDetails: (vacancy: Vacancy) => void;
  onApply: (vacancy: Vacancy) => void;
  language: PortalLanguage;
}

const CATEGORIES: ('All' | VacancyCategory)[] = [
  'All',
  'Government',
  'Railway',
  'Banking',
  'Defence',
  'Teaching',
  'Technical',
];

export const VacancyCatalog: React.FC<VacancyCatalogProps> = ({
  vacancies,
  monthOptions,
  selectedMonth,
  onSelectMonth,
  onViewDetails,
  onApply,
  language,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | VacancyCategory>('All');

  const filteredVacancies = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return vacancies.filter((v) => {
      const matchMonth = selectedMonth === 'all' || v.monthKey === selectedMonth;
      const matchCategory = selectedCategory === 'All' || v.category === selectedCategory;
      const matchQuery =
        !q ||
        v.title.toLowerCase().includes(q) ||
        v.titleHi.toLowerCase().includes(q) ||
        v.department.toLowerCase().includes(q) ||
        v.departmentHi.toLowerCase().includes(q) ||
        v.qualification.toLowerCase().includes(q);
      return matchMonth && matchCategory && matchQuery;
    });
  }, [vacancies, selectedMonth, selectedCategory, searchQuery]);

  const statusMeta = (status: Vacancy['status']) => {
    if (status === 'Open') {
      return {
        label: language === 'hi' ? 'आवेदन चालू' : 'Open Now',
        textClass: 'text-[#15803D]',
        icon: <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D] shrink-0" />,
      };
    }
    if (status === 'Closing Soon') {
      return {
        label: language === 'hi' ? 'अंतिम सप्ताह' : 'Closing Soon',
        textClass: 'text-[#B45309]',
        icon: <Clock className="w-3.5 h-3.5 text-[#B45309] shrink-0" />,
      };
    }
    if (status === 'Upcoming') {
      return {
        label: language === 'hi' ? 'आगामी माह' : 'Upcoming',
        textClass: 'text-[#1E3A8A]',
        icon: <Calendar className="w-3.5 h-3.5 text-[#1E3A8A] shrink-0" />,
      };
    }
    return {
      label: language === 'hi' ? 'बंद' : 'Closed',
      textClass: 'text-slate-500',
      icon: <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />,
    };
  };

  return (
    <section id="vacancies-section" className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            {language === 'hi'
              ? 'मासिक वेकेंसी एवं ऑनलाइन फॉर्म सूची'
              : 'Monthly Recruitment Forms & Vacancies'}
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            {language === 'hi'
              ? 'माह या विभाग चुनें, पात्रता देखें और ऑनलाइन आवेदन के बाद QR द्वारा शुल्क जमा करें।'
              : 'Filter by release month or sector, inspect eligibility, and submit your form with UPI fee confirmation.'}
          </p>
        </div>

        {/* Live Search */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              language === 'hi'
                ? 'पद, विभाग या योग्यता खोजें...'
                : 'Search post, board, or qualification...'
            }
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1E3A8A]"
          />
        </div>
      </div>

      {/* Month Filter Tabs */}
      <div id="monthly-calendar" className="mb-4 overflow-x-auto pb-1">
        <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
          {monthOptions.map((m) => (
            <button
              key={m.key}
              type="button"
              onClick={() => onSelectMonth(m.key)}
              className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedMonth === m.key
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {language === 'hi' ? m.labelHi : m.labelEn}
            </button>
          ))}
        </div>
      </div>

      {/* Sector Category Filter Buttons */}
      <div className="flex flex-wrap items-center gap-1.5 mb-8">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              selectedCategory === cat
                ? 'bg-[#1E3A8A] text-white border-[#1E3A8A]'
                : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:text-slate-900'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Vacancies List */}
      {filteredVacancies.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <FileText className="w-8 h-8 text-slate-400 mx-auto mb-3" />
          <h3 className="font-display text-lg font-semibold text-slate-900">
            {language === 'hi' ? 'कोई वेकेंसी नहीं मिली' : 'No matching vacancies found'}
          </h3>
          <p className="text-sm text-slate-600 mt-1 max-w-md mx-auto">
            {language === 'hi'
              ? 'कृपया खोज शब्द बदलें या "सभी माह" विकल्प चुनें।'
              : 'Try clearing your search filter or switching back to All Months.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('All');
              onSelectMonth('all');
            }}
            className="mt-4 px-4 py-2 text-sm font-medium text-[#1E3A8A] border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
          >
            {language === 'hi' ? 'फ़िल्टर रीसेट करें' : 'Reset Filters'}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredVacancies.map((vacancy) => {
            const st = statusMeta(vacancy.status);
            return (
              <article
                key={vacancy.id}
                className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between transition-colors hover:border-slate-300"
              >
                <div>
                  {/* Quiet 1-line unboxed metadata with typographic separators */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 mb-2.5">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-slate-700">
                        {language === 'hi' ? vacancy.monthLabelHi : vacancy.monthLabel}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{vacancy.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums text-slate-700">
                        {vacancy.totalPosts.toLocaleString('en-IN')}{' '}
                        {language === 'hi' ? 'पद' : 'Posts'}
                      </span>
                    </div>

                    <span className={`inline-flex items-center gap-1.5 font-medium ${st.textClass}`}>
                      {st.icon}
                      <span>{st.label}</span>
                    </span>
                  </div>

                  {/* Primary Vacancy Title */}
                  <h3 className="font-display text-lg font-bold text-slate-900 leading-snug mb-1">
                    {language === 'hi' ? vacancy.titleHi : vacancy.title}
                  </h3>
                  <p className="text-sm font-medium text-slate-600 mb-3">
                    {language === 'hi' ? vacancy.departmentHi : vacancy.department}
                  </p>

                  <p className="text-sm text-slate-600 leading-relaxed mb-4">
                    {language === 'hi' ? vacancy.summaryHi : vacancy.summary}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100">
                  <div className="grid grid-cols-3 gap-3 text-xs mb-4">
                    <div>
                      <p className="text-slate-500">
                        {language === 'hi' ? 'अंतिम तिथि' : 'Last Date'}
                      </p>
                      <p className="font-mono tabular-nums font-semibold text-slate-900 mt-0.5">
                        {vacancy.lastDate}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-500">
                        {language === 'hi' ? 'आवेदन शुल्क' : 'Form Fee'}
                      </p>
                      <p className="font-mono tabular-nums font-semibold text-slate-900 mt-0.5">
                        ₹{vacancy.feeGeneral} / ₹{vacancy.feeReserved}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-500">
                        {language === 'hi' ? 'वेतनमान' : 'Pay Scale'}
                      </p>
                      <p className="font-mono tabular-nums font-semibold text-slate-900 mt-0.5 truncate">
                        {vacancy.salary.split('(')[0].trim()}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => onViewDetails(vacancy)}
                      className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {language === 'hi' ? 'विवरण देखें' : 'View Notice'}
                    </button>

                    <button
                      type="button"
                      disabled={vacancy.status === 'Closed'}
                      onClick={() => onApply(vacancy)}
                      className="px-4 py-2 text-sm font-semibold text-white bg-[#1E3A8A] hover:bg-[#172D6B] disabled:bg-slate-300 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {vacancy.status === 'Closed'
                        ? language === 'hi'
                          ? 'आवेदन बंद'
                          : 'Closed'
                        : language === 'hi'
                        ? 'फॉर्म भरें एवं पेमेंट करें'
                        : 'Apply & Pay Fee'}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
