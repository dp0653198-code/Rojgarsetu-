import React from 'react';
import { X } from 'lucide-react';
import { PortalLanguage, Vacancy } from '../types';
import { PORTAL_UPI_ID } from '../data/vacancyData';

interface VacancyDetailModalProps {
  vacancy: Vacancy;
  language: PortalLanguage;
  onClose: () => void;
  onApply: (vacancy: Vacancy) => void;
}

export const VacancyDetailModal: React.FC<VacancyDetailModalProps> = ({
  vacancy,
  language,
  onClose,
  onApply,
}) => {
  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="vacancy-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500">
              {language === 'hi' ? vacancy.monthLabelHi : vacancy.monthLabel} · {vacancy.category} ·{' '}
              <span className="font-mono tabular-nums">
                {vacancy.totalPosts.toLocaleString('en-IN')} {language === 'hi' ? 'पद' : 'Posts'}
              </span>
            </p>
            <h2
              id="vacancy-modal-title"
              className="font-display text-xl font-bold text-slate-900 mt-1"
            >
              {language === 'hi' ? vacancy.titleHi : vacancy.title}
            </h2>
            <p className="text-sm text-slate-600">
              {language === 'hi' ? vacancy.departmentHi : vacancy.department}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close notification"
            className="p-2 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-sm">
          <p className="text-slate-700 leading-relaxed">
            {language === 'hi' ? vacancy.summaryHi : vacancy.summary}
          </p>

          {/* Key Dates & Eligibility Table */}
          <div className="border border-slate-200 rounded-lg overflow-hidden">
            <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200 font-semibold text-slate-900">
              {language === 'hi' ? 'पात्रता एवं महत्वपूर्ण तिथियां' : 'Eligibility & Schedule'}
            </div>
            <div className="divide-y divide-slate-200">
              <div className="px-4 py-2.5 flex justify-between gap-4">
                <span className="text-slate-500">
                  {language === 'hi' ? 'शैक्षणिक योग्यता' : 'Qualification'}
                </span>
                <span className="font-medium text-slate-900 text-right">
                  {language === 'hi' ? vacancy.qualificationHi : vacancy.qualification}
                </span>
              </div>
              <div className="px-4 py-2.5 flex justify-between gap-4">
                <span className="text-slate-500">
                  {language === 'hi' ? 'आयु सीमा' : 'Age Limit'}
                </span>
                <span className="font-medium text-slate-900 font-mono tabular-nums text-right">
                  {vacancy.ageLimit}
                </span>
              </div>
              <div className="px-4 py-2.5 flex justify-between gap-4">
                <span className="text-slate-500">
                  {language === 'hi' ? 'वेतनमान' : 'Salary / Pay Level'}
                </span>
                <span className="font-medium text-slate-900 font-mono tabular-nums text-right">
                  {vacancy.salary}
                </span>
              </div>
              <div className="px-4 py-2.5 flex justify-between gap-4">
                <span className="text-slate-500">
                  {language === 'hi' ? 'आवेदन प्रारंभ' : 'Form Start Date'}
                </span>
                <span className="font-medium text-slate-900 font-mono tabular-nums">
                  {vacancy.startDate}
                </span>
              </div>
              <div className="px-4 py-2.5 flex justify-between gap-4">
                <span className="text-slate-500">
                  {language === 'hi' ? 'अंतिम तिथि' : 'Application Last Date'}
                </span>
                <span className="font-semibold text-[#B45309] font-mono tabular-nums">
                  {vacancy.lastDate}
                </span>
              </div>
              <div className="px-4 py-2.5 flex justify-between gap-4">
                <span className="text-slate-500">
                  {language === 'hi' ? 'संभावित परीक्षा तिथि' : 'Expected Exam'}
                </span>
                <span className="font-medium text-slate-900 font-mono tabular-nums">
                  {vacancy.examDate}
                </span>
              </div>
            </div>
          </div>

          {/* Fee Structure */}
          <div className="border border-slate-200 rounded-lg overflow-hidden">
            <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200 font-semibold text-slate-900">
              {language === 'hi'
                ? 'आवेदन शुल्क (UPI QR भुगतान)'
                : 'Application Fee Structure (UPI QR)'}
            </div>
            <div className="grid grid-cols-2 divide-x divide-slate-200">
              <div className="p-4">
                <p className="text-xs text-slate-500">General / OBC / EWS</p>
                <p className="text-xl font-bold text-slate-900 font-mono tabular-nums mt-1">
                  ₹{vacancy.feeGeneral}
                </p>
              </div>
              <div className="p-4">
                <p className="text-xs text-slate-500">SC / ST / Female</p>
                <p className="text-xl font-bold text-slate-900 font-mono tabular-nums mt-1">
                  ₹{vacancy.feeReserved}
                </p>
              </div>
            </div>
            <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-200 text-xs text-slate-600">
              {language === 'hi'
                ? `फॉर्म भरने के बाद भुगतान पोर्टल के Paytm UPI (${PORTAL_UPI_ID}) पर करना अनिवार्य है।`
                : `After completing the application form, fee payment must be completed via the portal Paytm UPI QR (${PORTAL_UPI_ID}).`}
            </div>
          </div>

          {/* Key Highlights */}
          <div>
            <h3 className="font-semibold text-slate-900 mb-2">
              {language === 'hi' ? 'मुख्य बिंदु' : 'Important Instructions'}
            </h3>
            <ul className="space-y-1.5 text-slate-600 list-disc pl-5">
              {vacancy.highlights.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg cursor-pointer"
          >
            {language === 'hi' ? 'बंद करें' : 'Close'}
          </button>
          <button
            type="button"
            disabled={vacancy.status === 'Closed'}
            onClick={() => onApply(vacancy)}
            className="px-5 py-2 text-sm font-semibold text-white bg-[#1E3A8A] hover:bg-[#172D6B] disabled:bg-slate-300 rounded-lg cursor-pointer"
          >
            {language === 'hi' ? 'ऑनलाइन फॉर्म भरें' : 'Proceed to Apply Form'}
          </button>
        </div>
      </div>
    </div>
  );
};
