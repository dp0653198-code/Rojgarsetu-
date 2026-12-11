export type PortalLanguage = 'hi' | 'en';

export type VacancyCategory =
  | 'Government'
  | 'Banking'
  | 'Railway'
  | 'Defence'
  | 'Teaching'
  | 'Technical';

export type VacancyStatus = 'Open' | 'Closing Soon' | 'Upcoming' | 'Closed';

export interface Vacancy {
  id: string;
  title: string;
  titleHi: string;
  department: string;
  departmentHi: string;
  category: VacancyCategory;
  monthKey: string; // e.g., "2026-12", "2027-01"
  monthLabel: string; // e.g., "December 2026"
  monthLabelHi: string; // e.g., "दिसंबर 2026"
  totalPosts: number;
  qualification: string;
  qualificationHi: string;
  ageLimit: string;
  salary: string;
  startDate: string;
  lastDate: string;
  examDate: string;
  feeGeneral: number;
  feeReserved: number;
  status: VacancyStatus;
  summary: string;
  summaryHi: string;
  highlights: string[];
  isNewThisMonth?: boolean;
}

export type UpdateType = 'New Form' | 'Admit Card' | 'Result' | 'Date Extended' | 'Notice';

export interface PortalUpdate {
  id: string;
  type: UpdateType;
  title: string;
  titleHi: string;
  monthKey: string;
  publishedDate: string;
  vacancyId?: string;
  details: string;
  detailsHi: string;
}

export type ApplicantCategory = 'General' | 'OBC' | 'EWS' | 'SC' | 'ST';
export type PaymentApp = 'Paytm' | 'PhonePe' | 'Google Pay' | 'BHIM UPI' | 'Other';
export type PaymentStatus = 'Pending Verification' | 'Verified' | 'Rejected';
export type ApplicationStatus = 'Submitted' | 'Under Review' | 'Approved & Admit Card Ready' | 'Rejected';

export interface ApplicationRecord {
  id: string;
  vacancyId: string;
  vacancyTitle: string;
  department: string;
  monthKey: string;
  fullName: string;
  fatherName: string;
  dob: string;
  gender: 'Male' | 'Female' | 'Other';
  category: ApplicantCategory;
  mobile: string;
  email: string;
  qualification: string;
  percentage: string;
  idLastFour: string;
  address: string;
  photoName?: string;
  signatureName?: string;
  feeAmount: number;
  paymentUpiId: string;
  utrNumber: string;
  paymentApp: PaymentApp;
  paymentProofName?: string;
  paymentStatus: PaymentStatus;
  applicationStatus: ApplicationStatus;
  submittedAt: string;
  remarks?: string;
}

export interface AlertSubscription {
  id: string;
  contact: string;
  channel: 'Mobile / WhatsApp' | 'Email';
  subscribedAt: string;
}
