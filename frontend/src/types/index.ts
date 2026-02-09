// User Roles
export type UserRole =
  | 'student'
  | 'counselor'
  | 'receptionist'
  | 'pharmacist'
  | 'accountant'
  | 'hod'
  | 'admin';

// Slip Status
export type SlipStatus = 'pending' | 'approved' | 'rejected' | 'used';

// Service Type
export type ServiceType = 'general_checkup' | 'follow_up' | 'other';

// User Interface
export interface User {
  user_id: string;
  name: string;
  email: string;
  role: UserRole;
  department?: string;
  studentId?: string;
  mobileNumber?: string;
  yearlyBalance?: number;
  assignedCounselorId?: string;
  mustChangePassword?: boolean;
  institute?: string;
  avatar?: string;
}

// Medical Slip Interface
export interface MedicalSlip {
  id: string;
  slipNumber: string;
  date: string;
  studentId: string;
  studentName: string;
  studentMobile: string;
  department: string;
  institute: string;
  serviceType: ServiceType;
  otherServiceDescription?: string;
  purpose: string;
  amountRequested: number;
  isEmergency: boolean;
  status: SlipStatus;
  beneficiarySignature?: string;
  counselorSignature?: string;
  counselorApprovalDate?: string;
  counselorRemarks?: string;
  receptionistVerification?: string;
  receptionistVerificationDate?: string;
  hodApproval?: string;
  hodApprovalDate?: string;
  createdAt: string;
  updatedAt: string;
}

// Prescription Interface
export interface Prescription {
  id: string;
  slipId: string;
  doctorId: string;
  doctorName: string;
  diagnosis: string;
  medicines: PrescriptionMedicine[];
  notes?: string;
  createdAt: string;
}

export interface PrescriptionMedicine {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
  quantity: number;
}

// Bill Interface
export interface Bill {
  id: string;
  slipId: string;
  type: 'opd' | 'ipd';
  items: BillItem[];
  totalAmount: number;
  createdBy: string;
  createdAt: string;
}

export interface BillItem {
  description: string;
  quantity: number;
  unitPrice: number;
  amount: number;
}

// Analytics Data
export interface DashboardStats {
  totalStudentsTreated: number;
  emergencyCases: number;
  totalExpenses: number;
  remainingBudget: number;
  pendingSlips: number;
  approvedSlips: number;
}

export interface DepartmentStats {
  department: string;
  studentsTreated: number;
  totalExpenses: number;
}

export interface MonthlyStats {
  month: string;
  studentsTreated: number;
  expenses: number;
  emergencies: number;
}

// Navigation Item
export interface NavItem {
  title: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

// Form Step
export interface FormStep {
  id: number;
  title: string;
  description: string;
}
