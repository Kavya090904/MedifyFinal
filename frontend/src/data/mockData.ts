import { MedicalSlip, DashboardStats, DepartmentStats, MonthlyStats, Prescription, Bill, User } from '@/types';

export const mockStudents: User[] = [
  {
    id: 'STU001',
    name: 'Ekta Patel',
    email: 'ekta@charusat.edu.in',
    role: 'student',
    department: 'Computer Science',
    studentId: 'D23CS001',
    mobileNumber: '+91 98765 43210',
    yearlyBalance: 7500,
  },
  {
    id: 'STU002',
    name: 'Rahul Sharma',
    email: 'rahul.sharma@university.edu',
    role: 'student',
    department: 'Electronics',
    studentId: 'CS2023001',
    mobileNumber: '+91 98765 43210',
    yearlyBalance: 8000,
  },
  {
    id: 'STU003',
    name: 'Sneha Verma',
    email: 'sneha.verma@university.edu',
    role: 'student',
    department: 'Mechanical',
    studentId: 'EC2023005',
    mobileNumber: '+91 87654 32109',
    yearlyBalance: 6500,
  }
];

export const mockCounselors: User[] = [
  {
    id: 'COU001',
    name: 'Hasti Patel',
    email: 'hasti@university.edu.in',
    role: 'counselor',
    department: 'Student Welfare',
  },
  {
    id: 'COU002',
    name: 'Dr. Priya Patel',
    email: 'priya.patel@university.edu',
    role: 'counselor',
    department: 'Medical',
  }
];

export const departments = [
  'CE',
  'IT',
  'CSE',
  'AI/ML',
];

export const institutes = [
  'CSPIT',
  'DEPSTAR',
];

export const mockSlips: MedicalSlip[] = [
  {
    id: '1',
    slipNumber: 'SLP-2024-001',
    date: '2024-01-15',
    studentId: 'CS2023001',
    studentName: 'Rahul Sharma',
    studentMobile: '+91 98765 43210',
    department: 'Computer Science',
    institute: 'Institute of Technology',
    serviceType: 'general_checkup',
    purpose: 'Fever and headache for 2 days',
    amountRequested: 500,
    isEmergency: false,
    status: 'approved',
    beneficiarySignature: 'Rahul Sharma',
    counselorSignature: 'Dr. Priya Patel',
    counselorApprovalDate: '2024-01-15',
    counselorRemarks: 'Approved for general checkup',
    createdAt: '2024-01-15T09:00:00Z',
    updatedAt: '2024-01-15T10:30:00Z',
  },
  {
    id: '2',
    slipNumber: 'SLP-2024-002',
    date: '2024-01-18',
    studentId: 'CS2023001',
    studentName: 'Rahul Sharma',
    studentMobile: '+91 98765 43210',
    department: 'Computer Science',
    institute: 'Institute of Technology',
    serviceType: 'follow_up',
    purpose: 'Follow up for previous treatment',
    amountRequested: 300,
    isEmergency: false,
    status: 'pending',
    beneficiarySignature: 'Rahul Sharma',
    createdAt: '2024-01-18T11:00:00Z',
    updatedAt: '2024-01-18T11:00:00Z',
  },
  {
    id: '3',
    slipNumber: 'SLP-2024-003',
    date: '2024-01-20',
    studentId: 'EC2023005',
    studentName: 'Sneha Verma',
    studentMobile: '+91 87654 32109',
    department: 'Electronics',
    institute: 'Institute of Technology',
    serviceType: 'other',
    otherServiceDescription: 'X-Ray examination',
    purpose: 'Suspected fracture after sports injury',
    amountRequested: 1500,
    isEmergency: true,
    status: 'approved',
    beneficiarySignature: 'Sneha Verma',
    counselorSignature: 'Dr. Priya Patel',
    counselorApprovalDate: '2024-01-20',
    receptionistVerification: 'Anjali Gupta',
    receptionistVerificationDate: '2024-01-20',
    createdAt: '2024-01-20T14:00:00Z',
    updatedAt: '2024-01-20T15:30:00Z',
  },
  {
    id: '4',
    slipNumber: 'SLP-2024-004',
    date: '2024-01-22',
    studentId: 'ME2023010',
    studentName: 'Arjun Patel',
    studentMobile: '+91 76543 21098',
    department: 'Mechanical',
    institute: 'Institute of Engineering',
    serviceType: 'general_checkup',
    purpose: 'Annual health checkup',
    amountRequested: 400,
    isEmergency: false,
    status: 'rejected',
    beneficiarySignature: 'Arjun Patel',
    counselorRemarks: 'Annual checkups are not covered under medical benefits',
    createdAt: '2024-01-22T09:30:00Z',
    updatedAt: '2024-01-22T14:00:00Z',
  },
  {
    id: '5',
    slipNumber: 'SLP-2024-005',
    date: '2024-01-25',
    studentId: 'CS2023001',
    studentName: 'Rahul Sharma',
    studentMobile: '+91 98765 43210',
    department: 'Computer Science',
    institute: 'Institute of Technology',
    serviceType: 'general_checkup',
    purpose: 'Stomach ache and nausea',
    amountRequested: 600,
    isEmergency: false,
    status: 'used',
    beneficiarySignature: 'Rahul Sharma',
    counselorSignature: 'Dr. Priya Patel',
    counselorApprovalDate: '2024-01-25',
    receptionistVerification: 'Anjali Gupta',
    receptionistVerificationDate: '2024-01-25',
    createdAt: '2024-01-25T10:00:00Z',
    updatedAt: '2024-01-25T16:00:00Z',
  },
];

export const mockPrescriptions: Prescription[] = [];

export const mockBills: Bill[] = [
  {
    id: 'BILL001',
    slipId: '1',
    type: 'opd',
    items: [
      { description: 'Consultation Fee', quantity: 1, unitPrice: 200, amount: 200 },
      { description: 'Paracetamol 500mg (15 tablets)', quantity: 1, unitPrice: 45, amount: 45 },
      { description: 'ORS Sachets (6 pcs)', quantity: 1, unitPrice: 60, amount: 60 },
    ],
    totalAmount: 305,
    createdBy: 'PHA001',
    createdAt: '2024-01-15T13:00:00Z',
  },
];

export const studentDashboardStats: DashboardStats = {
  totalStudentsTreated: 0,
  emergencyCases: 0,
  totalExpenses: 2500,
  remainingBudget: 7500,
  pendingSlips: 1,
  approvedSlips: 2,
};

export const hodDashboardStats: DashboardStats = {
  totalStudentsTreated: 245,
  emergencyCases: 23,
  totalExpenses: 485000,
  remainingBudget: 1515000,
  pendingSlips: 18,
  approvedSlips: 312,
};

export const departmentStats: DepartmentStats[] = [
  { department: 'Computer Science', studentsTreated: 45, totalExpenses: 89000 },
  { department: 'Electronics', studentsTreated: 38, totalExpenses: 76000 },
  { department: 'Mechanical', studentsTreated: 52, totalExpenses: 104000 },
  { department: 'Civil', studentsTreated: 35, totalExpenses: 70000 },
  { department: 'Electrical', studentsTreated: 42, totalExpenses: 84000 },
  { department: 'IT', studentsTreated: 33, totalExpenses: 62000 },
];

export const monthlyStats: MonthlyStats[] = [
  { month: 'Aug', studentsTreated: 32, expenses: 64000, emergencies: 3 },
  { month: 'Sep', studentsTreated: 45, expenses: 90000, emergencies: 5 },
  { month: 'Oct', studentsTreated: 38, expenses: 76000, emergencies: 2 },
  { month: 'Nov', studentsTreated: 52, expenses: 104000, emergencies: 6 },
  { month: 'Dec', studentsTreated: 41, expenses: 82000, emergencies: 4 },
  { month: 'Jan', studentsTreated: 37, expenses: 69000, emergencies: 3 },
];

export const generateSlipNumber = (): string => {
  const year = new Date().getFullYear();
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `SLP-${year}-${random}`;
};

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
};

export const formatDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};
