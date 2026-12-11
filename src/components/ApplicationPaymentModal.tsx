import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Printer,
  QrCode,
  Upload,
  X,
} from 'lucide-react';
import {
  ApplicantCategory,
  ApplicationRecord,
  PaymentApp,
  PortalLanguage,
  Vacancy,
} from '../types';
import { PORTAL_QR_IMAGE, PORTAL_UPI_ID, PORTAL_UPI_NAME } from '../data/vacancyData';

interface ApplicationPaymentModalProps {
  vacancies: Vacancy[];
  initialVacancy: Vacancy | null;
  language: PortalLanguage;
  onSubmitApplication: (record: ApplicationRecord) => void;
  onClose: () => void;
  onGoToTrack: (appId: string) => void;
}

export const ApplicationPaymentModal: React.FC<ApplicationPaymentModalProps> = ({
  vacancies,
  initialVacancy,
  language,
  onSubmitApplication,
  onClose,
  onGoToTrack,
}) => {
  const openVacancies = useMemo(
    () => vacancies.filter((v) => v.status !== 'Closed'),
    [vacancies]
  );

  const [selectedVacancyId, setSelectedVacancyId] = useState<string>(
    initialVacancy?.id || openVacancies[0]?.id || ''
  );
  const selectedVacancy = useMemo(
    () => vacancies.find((v) => v.id === selectedVacancyId) || openVacancies[0] || null,
    [vacancies, selectedVacancyId, openVacancies]
  );

  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Step 1: Candidate Form State
  const [fullName, setFullName] = useState('');
  const [fatherName, setFatherName] = useState('');
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other'>('Male');
  const [category, setCategory] = useState<ApplicantCategory>('General');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [qualification, setQualification] = useState('');
  const [percentage, setPercentage] = useState('');
  const [idLastFour, setIdLastFour] = useState('');
  const [address, setAddress] = useState('');
  const [photoName, setPhotoName] = useState('');
  const [signatureName, setSignatureName] = useState('');
  const [formError, setFormError] = useState('');

  // Step 2: UPI Payment State
  const [draftAppId] = useState(() => {
    const now = new Date();
    const ym = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}`;
    const rand = Math.floor(10000 + Math.random() * 89999);
    return `RS-${ym}-${rand}`;
  });
  const [paymentApp, setPaymentApp] = useState<PaymentApp>('Paytm');
  const [utrNumber, setUtrNumber] = useState('');
  const [paymentProofName, setPaymentProofName] = useState('');
  const [confirmedDeclaration, setConfirmedDeclaration] = useState(false);
  const [paymentError, setPaymentError] = useState('');
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [qrImgFailed, setQrImgFailed] = useState(false);

  // Step 3: Submitted Record
  const [submittedRecord, setSubmittedRecord] = useState<ApplicationRecord | null>(null);

  const feeAmount = useMemo(() => {
    if (!selectedVacancy) return 100;
    const isReserved = category === 'SC' || category === 'ST';
    return isReserved ? selectedVacancy.feeReserved : selectedVacancy.feeGeneral;
  }, [selectedVacancy, category]);

  const upiDeepLink = useMemo(() => {
    const params = new URLSearchParams({
      pa: PORTAL_UPI_ID,
      pn: PORTAL_UPI_NAME,
      am: String(feeAmount),
      cu: 'INR',
      tn: `${draftAppId} Form Fee`,
    });
    return `upi://pay?${params.toString()}`;
  }, [feeAmount, draftAppId]);

  const handleCopyUpi = async () => {
    try {
      await navigator.clipboard.writeText(PORTAL_UPI_ID);
      setCopiedUpi(true);
      setTimeout(() => setCopiedUpi(false), 2000);
    } catch {
      setCopiedUpi(false);
    }
  };

  const handleProceedToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!selectedVacancy) {
      setFormError(language === 'hi' ? 'कृपया एक वेकेंसी चुनें।' : 'Please select a vacancy.');
      return;
    }
    if (!fullName.trim() || !fatherName.trim() || !dob) {
      setFormError(
        language === 'hi'
          ? 'कृपया नाम, पिता का नाम और जन्मतिथि दर्ज करें।'
          : 'Please enter Full Name, Father Name, and Date of Birth.'
      );
      return;
    }
    if (!/^[6-9]\d{9}$/.test(mobile.trim())) {
      setFormError(
        language === 'hi'
          ? 'कृपया सही 10 अंकों का मोबाइल नंबर दर्ज करें।'
          : 'Please enter a valid 10-digit Indian mobile number.'
      );
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormError(
        language === 'hi'
          ? 'कृपया सही ईमेल पता दर्ज करें।'
          : 'Please enter a valid email address.'
      );
      return;
    }
    if (!qualification.trim() || !address.trim()) {
      setFormError(
        language === 'hi'
          ? 'कृपया शैक्षणिक योग्यता और पूरा पता भरें।'
          : 'Please enter your Qualification and Full Postal Address.'
      );
      return;
    }

    setStep(2);
  };

  const handleConfirmPayment = (e: React.FormEvent) => {
    e.preventDefault();
    setPaymentError('');

    const cleanUtr = utrNumber.trim().toUpperCase();
    if (!/^[A-Z0-9]{10,22}$/.test(cleanUtr)) {
      setPaymentError(
        language === 'hi'
          ? 'कृपया कम से कम 10-12 अंकों का सही UPI UTR / ट्रांजैक्शन नंबर दर्ज करें।'
          : 'Please enter a valid 10–22 character UPI UTR / Reference number.'
      );
      return;
    }
    if (!confirmedDeclaration) {
      setPaymentError(
        language === 'hi'
          ? 'कृपया घोषणा बॉक्स पर टिक करें।'
          : 'Please check the payment confirmation declaration.'
      );
      return;
    }
    if (!selectedVacancy) return;

    const nowFormatted = new Date().toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    const newRecord: ApplicationRecord = {
      id: draftAppId,
      vacancyId: selectedVacancy.id,
      vacancyTitle: language === 'hi' ? selectedVacancy.titleHi : selectedVacancy.title,
      department: language === 'hi' ? selectedVacancy.departmentHi : selectedVacancy.department,
      monthKey: selectedVacancy.monthKey,
      fullName: fullName.trim(),
      fatherName: fatherName.trim(),
      dob,
      gender,
      category,
      mobile: mobile.trim(),
      email: email.trim(),
      qualification: qualification.trim(),
      percentage: percentage.trim() || 'Pass',
      idLastFour: idLastFour.trim() || 'N/A',
      address: address.trim(),
      photoName: photoName || 'Uploaded',
      signatureName: signatureName || 'Uploaded',
      feeAmount,
      paymentUpiId: PORTAL_UPI_ID,
      utrNumber: cleanUtr,
      paymentApp,
      paymentProofName: paymentProofName || undefined,
      paymentStatus: 'Pending Verification',
      applicationStatus: 'Under Review',
      submittedAt: nowFormatted,
      remarks: `Paid ₹${feeAmount} via ${paymentApp} to ${PORTAL_UPI_ID}`,
    };

    onSubmitApplication(newRecord);
    setSubmittedRecord(newRecord);
    setStep(3);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="apply-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Top Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4 no-print">
          <div>
            <h2 id="apply-modal-title" className="font-display text-lg sm:text-xl font-bold text-slate-900">
              {language === 'hi' ? 'ऑनलाइन आवेदन एवं UPI शुल्क भुगतान' : 'Online Application & UPI Fee Payment'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 font-mono tabular-nums">
              {language === 'hi' ? 'आवेदन क्रमांक:' : 'Draft ID:'} {draftAppId}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close application modal"
            className="p-2 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 3-Step Indicator Bar */}
        <div className="px-6 py-3 bg-slate-50 border-b border-slate-200 flex items-center gap-4 text-xs font-medium no-print overflow-x-auto">
          <div className={`flex items-center gap-2 whitespace-nowrap ${step === 1 ? 'text-[#1E3A8A] font-semibold' : 'text-slate-500'}`}>
            <span className="font-mono tabular-nums">01.</span>
            <span>{language === 'hi' ? 'आवेदन फॉर्म भरें' : 'Application Form'}</span>
          </div>
          <span className="text-slate-300">/</span>
          <div className={`flex items-center gap-2 whitespace-nowrap ${step === 2 ? 'text-[#1E3A8A] font-semibold' : 'text-slate-500'}`}>
            <span className="font-mono tabular-nums">02.</span>
            <span>{language === 'hi' ? 'UPI QR पेमेंट करें' : 'UPI QR Payment'}</span>
          </div>
          <span className="text-slate-300">/</span>
          <div className={`flex items-center gap-2 whitespace-nowrap ${step === 3 ? 'text-[#15803D] font-semibold' : 'text-slate-500'}`}>
            <span className="font-mono tabular-nums">03.</span>
            <span>{language === 'hi' ? 'रसीद डाउनलोड करें' : 'Confirmation Slip'}</span>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1">
          {step === 1 && (
            <form onSubmit={handleProceedToPayment} className="space-y-5">
              {/* Vacancy Selector */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {language === 'hi' ? 'भर्ती पद चुनें (Select Vacancy)' : 'Selected Vacancy Form'}
                </label>
                <select
                  value={selectedVacancyId}
                  onChange={(e) => setSelectedVacancyId(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-[#1E3A8A]"
                >
                  {openVacancies.map((v) => (
                    <option key={v.id} value={v.id}>
                      {language === 'hi' ? v.titleHi : v.title} ({v.monthLabel}) — ₹{v.feeGeneral} / ₹{v.feeReserved}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    {language === 'hi' ? 'अभ्यर्थी का पूरा नाम *' : 'Candidate Full Name *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Amit Kumar Patel"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#1E3A8A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    {language === 'hi' ? 'पिता / माता का नाम *' : "Father's / Mother's Name *"}
                  </label>
                  <input
                    type="text"
                    required
                    value={fatherName}
                    onChange={(e) => setFatherName(e.target.value)}
                    placeholder="e.g. Rajesh Kumar Patel"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#1E3A8A]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    {language === 'hi' ? 'जन्मतिथि *' : 'Date of Birth *'}
                  </label>
                  <input
                    type="date"
                    required
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#1E3A8A] font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    {language === 'hi' ? 'लिंग (Gender)' : 'Gender'}
                  </label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value as 'Male' | 'Female' | 'Other')}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#1E3A8A]"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    {language === 'hi' ? 'वर्ग (Category) *' : 'Category (Sets Fee) *'}
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ApplicantCategory)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#1E3A8A]"
                  >
                    <option value="General">General (₹{selectedVacancy?.feeGeneral ?? 100})</option>
                    <option value="OBC">OBC (₹{selectedVacancy?.feeGeneral ?? 100})</option>
                    <option value="EWS">EWS (₹{selectedVacancy?.feeGeneral ?? 100})</option>
                    <option value="SC">SC (₹{selectedVacancy?.feeReserved ?? 50})</option>
                    <option value="ST">ST (₹{selectedVacancy?.feeReserved ?? 50})</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    {language === 'hi' ? 'मोबाइल नंबर (10 अंक) *' : 'Mobile Number (10 digits) *'}
                  </label>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                    placeholder="9876543210"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg font-mono focus:outline-none focus:border-[#1E3A8A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    {language === 'hi' ? 'ईमेल पता *' : 'Email Address *'}
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="candidate@example.com"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#1E3A8A]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    {language === 'hi' ? 'उच्चतम योग्यता *' : 'Highest Qualification *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={qualification}
                    onChange={(e) => setQualification(e.target.value)}
                    placeholder="12th Pass / B.Sc / ITI"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#1E3A8A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    {language === 'hi' ? 'प्रतिशत (%)' : 'Marks Percentage'}
                  </label>
                  <input
                    type="text"
                    value={percentage}
                    onChange={(e) => setPercentage(e.target.value)}
                    placeholder="e.g. 76.5%"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg font-mono focus:outline-none focus:border-[#1E3A8A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    {language === 'hi' ? 'आधार अंतिम 4 अंक' : 'Aadhar Last 4 Digits'}
                  </label>
                  <input
                    type="text"
                    maxLength={4}
                    value={idLastFour}
                    onChange={(e) => setIdLastFour(e.target.value.replace(/\D/g, ''))}
                    placeholder="4512"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg font-mono focus:outline-none focus:border-[#1E3A8A]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  {language === 'hi' ? 'पूरा डाक पता (जिला व पिनकोड सहित) *' : 'Full Postal Address (with District & PIN) *'}
                </label>
                <textarea
                  rows={2}
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House No, Street, District, State - PIN"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#1E3A8A]"
                />
              </div>

              {/* Photo & Signature Upload */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex items-center justify-between gap-3 p-3 border border-dashed border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-700">
                      {language === 'hi' ? 'पासपोर्ट फोटो अपलोड करें' : 'Upload Passport Photo'}
                    </p>
                    <p className="text-xs text-slate-500 truncate mt-0.5">
                      {photoName || (language === 'hi' ? 'JPG / PNG चुनें' : 'Choose JPG / PNG')}
                    </p>
                  </div>
                  <Upload className="w-4 h-4 text-slate-500 shrink-0" />
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => setPhotoName(e.target.files?.[0]?.name || '')}
                  />
                </label>

                <label className="flex items-center justify-between gap-3 p-3 border border-dashed border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-700">
                      {language === 'hi' ? 'हस्ताक्षर (Signature) अपलोड करें' : 'Upload Signature'}
                    </p>
                    <p className="text-xs text-slate-500 truncate mt-0.5">
                      {signatureName || (language === 'hi' ? 'JPG / PNG चुनें' : 'Choose JPG / PNG')}
                    </p>
                  </div>
                  <Upload className="w-4 h-4 text-slate-500 shrink-0" />
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => setSignatureName(e.target.files?.[0]?.name || '')}
                  />
                </label>
              </div>

              {formError && (
                <div className="flex items-center gap-2 p-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
                <div className="text-sm">
                  <span className="text-slate-500">
                    {language === 'hi' ? 'देय आवेदन शुल्क:' : 'Payable Application Fee:'}
                  </span>{' '}
                  <span className="font-mono tabular-nums font-bold text-slate-900 text-base">
                    ₹{feeAmount}
                  </span>
                </div>
                <button
                  type="submit"
                  className="px-6 py-2.5 text-sm font-semibold text-white bg-[#1E3A8A] hover:bg-[#172D6B] rounded-lg cursor-pointer"
                >
                  {language === 'hi'
                    ? 'फॉर्म सेव करें और पेमेंट करें →'
                    : 'Save Form & Proceed to UPI Pay →'}
                </button>
              </div>
            </form>
          )}

          {step === 2 && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
              {/* Left Column: User's Official Paytm UPI QR Code */}
              <div className="md:col-span-5 bg-[#F8FAFC] border border-slate-200 rounded-xl p-5 text-center">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                  {language === 'hi' ? 'आधिकारिक Paytm UPI QR' : 'Official Paytm UPI QR'}
                </p>
                <p className="font-mono tabular-nums text-2xl font-bold text-slate-900 mb-3">
                  ₹{feeAmount}
                </p>

                <div className="w-full max-w-[230px] mx-auto bg-white border border-slate-200 rounded-xl overflow-hidden mb-3">
                  {!qrImgFailed ? (
                    <img
                      src={PORTAL_QR_IMAGE}
                      alt={`Paytm UPI QR Code for ${PORTAL_UPI_ID}`}
                      referrerPolicy="no-referrer"
                      onError={() => setQrImgFailed(true)}
                      className="w-full h-auto object-contain"
                    />
                  ) : (
                    <div className="p-8 flex flex-col items-center justify-center text-slate-500">
                      <QrCode className="w-16 h-16 mb-2 text-[#1E3A8A]" />
                      <p className="text-xs font-mono">{PORTAL_UPI_ID}</p>
                    </div>
                  )}
                </div>

                {/* Copy UPI ID */}
                <div className="flex items-center justify-between gap-2 px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs mb-3">
                  <span className="font-mono font-semibold text-slate-800 truncate">
                    {PORTAL_UPI_ID}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyUpi}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#1E3A8A] hover:bg-slate-100 rounded cursor-pointer shrink-0"
                  >
                    {copiedUpi ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#15803D]" />
                        <span className="text-[#15803D]">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Direct UPI App Launch Link */}
                <a
                  href={upiDeepLink}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#1E3A8A] bg-white border border-[#1E3A8A] hover:bg-slate-50 rounded-lg transition-colors"
                >
                  <span>
                    {language === 'hi' ? 'Paytm / PhonePe / GPay खोलें' : 'Open UPI App Directly'}
                  </span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              {/* Right Column: Payment Confirmation & UTR Input */}
              <form onSubmit={handleConfirmPayment} className="md:col-span-7 space-y-4">
                <div className="p-4 rounded-lg border border-slate-200 bg-white">
                  <p className="text-xs text-slate-500">
                    {language === 'hi' ? 'आवेदक एवं पद' : 'Applicant & Post'}
                  </p>
                  <p className="text-sm font-semibold text-slate-900 mt-0.5">
                    {fullName} ({category})
                  </p>
                  <p className="text-xs text-slate-600 mt-0.5">
                    {language === 'hi' ? selectedVacancy?.titleHi : selectedVacancy?.title}
                  </p>
                </div>

                <div className="text-xs text-slate-600 leading-relaxed">
                  {language === 'hi'
                    ? `कृपया बाईं ओर दिए गए QR कोड को स्कैन करके ₹${feeAmount} का भुगतान करें। भुगतान सफल होने के बाद 12 अंकों का UTR / Ref No. नीचे दर्ज करें।`
                    : `Scan the QR code on the left or tap "Open UPI App Directly" to pay ₹${feeAmount} to ${PORTAL_UPI_ID}. After payment, enter your 12-digit UTR / Reference number below to complete form submission.`}
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    {language === 'hi' ? 'किस ऐप से पेमेंट किया?' : 'Payment App Used'}
                  </label>
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
                    {(['Paytm', 'PhonePe', 'Google Pay', 'BHIM UPI', 'Other'] as PaymentApp[]).map(
                      (app) => (
                        <button
                          key={app}
                          type="button"
                          onClick={() => setPaymentApp(app)}
                          className={`px-2 py-2 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                            paymentApp === app
                              ? 'bg-[#1E3A8A] text-white border-[#1E3A8A]'
                              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          {app}
                        </button>
                      )
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    {language === 'hi'
                      ? 'UPI UTR / ट्रांजैक्शन रेफरेंस नंबर *'
                      : 'UPI UTR / Transaction Reference Number *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={utrNumber}
                    onChange={(e) => setUtrNumber(e.target.value)}
                    placeholder="e.g. 634519820412"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg font-mono uppercase focus:outline-none focus:border-[#1E3A8A]"
                  />
                  <p className="text-xs text-slate-500 mt-1">
                    {language === 'hi'
                      ? 'Paytm / PhonePe / GPay पेमेंट रसीद में 12 अंकों का UTR नंबर देखें।'
                      : 'Find the 12-digit UTR / UPI Ref ID on your payment success screen.'}
                  </p>
                </div>

                <label className="flex items-center justify-between gap-3 p-3 border border-dashed border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-700">
                      {language === 'hi'
                        ? 'पेमेंट स्क्रीनशॉट संलग्न करें (वैकल्पिक)'
                        : 'Attach Payment Screenshot (Optional)'}
                    </p>
                    <p className="text-xs text-slate-500 truncate mt-0.5">
                      {paymentProofName || 'JPG / PNG / PDF'}
                    </p>
                  </div>
                  <Upload className="w-4 h-4 text-slate-500 shrink-0" />
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    className="hidden"
                    onChange={(e) => setPaymentProofName(e.target.files?.[0]?.name || '')}
                  />
                </label>

                <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={confirmedDeclaration}
                    onChange={(e) => setConfirmedDeclaration(e.target.checked)}
                    className="mt-0.5 rounded border-slate-300 text-[#1E3A8A]"
                  />
                  <span>
                    {language === 'hi'
                      ? `मैं पुष्टि करता/करती हूँ कि मैंने ₹${feeAmount} का भुगतान ${PORTAL_UPI_ID} पर कर दिया है और मेरे द्वारा दी गई सभी जानकारी सत्य है।`
                      : `I confirm that I have paid ₹${feeAmount} to ${PORTAL_UPI_ID} and all details entered in this application form are accurate.`}
                  </span>
                </label>

                {paymentError && (
                  <div className="flex items-center gap-2 p-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{paymentError}</span>
                  </div>
                )}

                <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer"
                  >
                    ← {language === 'hi' ? 'फॉर्म सुधारें' : 'Edit Form'}
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 text-sm font-semibold text-white bg-[#15803D] hover:bg-[#166534] rounded-lg cursor-pointer"
                  >
                    {language === 'hi'
                      ? 'पेमेंट कन्फर्म व फॉर्म सबमिट करें'
                      : 'Confirm Payment & Submit Form'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {step === 3 && submittedRecord && (
            <div className="space-y-6">
              <div className="printable-receipt border border-slate-200 rounded-xl p-6 bg-white">
                <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-200">
                  <div>
                    <p className="text-xs font-semibold text-[#15803D] flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>
                        {language === 'hi'
                          ? 'आवेदन एवं पेमेंट विवरण सफलतापूर्वक जमा'
                          : 'Application & UPI Payment Submitted'}
                      </span>
                    </p>
                    <h3 className="font-display text-xl font-bold text-slate-900 mt-1">
                      RozgarSetu — Official Acknowledgement Slip
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {submittedRecord.submittedAt}
                    </p>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="text-xs text-slate-500">Application ID</p>
                    <p className="font-mono tabular-nums text-lg font-bold text-[#1E3A8A]">
                      {submittedRecord.id}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4 text-sm border-b border-slate-200">
                  <div>
                    <p className="text-xs text-slate-500">Applied Post</p>
                    <p className="font-semibold text-slate-900">{submittedRecord.vacancyTitle}</p>
                    <p className="text-xs text-slate-600">{submittedRecord.department}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Candidate Name</p>
                    <p className="font-semibold text-slate-900">{submittedRecord.fullName}</p>
                    <p className="text-xs text-slate-600">
                      S/D/O {submittedRecord.fatherName} · {submittedRecord.category}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Contact</p>
                    <p className="font-mono tabular-nums text-slate-900">
                      {submittedRecord.mobile}
                    </p>
                    <p className="text-xs text-slate-600">{submittedRecord.email}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Qualification & DOB</p>
                    <p className="text-slate-900">
                      {submittedRecord.qualification} ({submittedRecord.percentage})
                    </p>
                    <p className="text-xs font-mono tabular-nums text-slate-600">
                      DOB: {submittedRecord.dob}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 text-sm">
                  <div>
                    <p className="text-xs text-slate-500">Fee Paid</p>
                    <p className="font-mono tabular-nums font-bold text-slate-900">
                      ₹{submittedRecord.feeAmount}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Paid To UPI</p>
                    <p className="font-mono text-xs font-semibold text-slate-900 mt-0.5">
                      {submittedRecord.paymentUpiId}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">UTR Reference</p>
                    <p className="font-mono tabular-nums font-semibold text-slate-900">
                      {submittedRecord.utrNumber}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Verification Status</p>
                    <p className="font-semibold text-[#B45309]">
                      {submittedRecord.paymentStatus}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 no-print">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>{language === 'hi' ? 'रसीद प्रिंट / PDF सेव करें' : 'Print / Save Slip PDF'}</span>
                </button>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onGoToTrack(submittedRecord.id)}
                    className="px-4 py-2.5 text-sm font-semibold text-[#1E3A8A] bg-white border border-[#1E3A8A] hover:bg-slate-50 rounded-lg cursor-pointer"
                  >
                    {language === 'hi' ? 'स्टेटस ट्रैक करें' : 'Track Application'}
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-5 py-2.5 text-sm font-semibold text-white bg-[#1E3A8A] hover:bg-[#172D6B] rounded-lg cursor-pointer"
                  >
                    {language === 'hi' ? 'पूर्ण' : 'Done'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
