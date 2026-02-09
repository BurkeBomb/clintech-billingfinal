export interface User {
  uid: string;
  email: string;
  role: 'client' | 'admin';
  createdAt: Date;
}

export interface Patient {
  id: string;
  clientId: string;
  firstName: string;
  lastName: string;
  idNumber: string;
  dateOfBirth: string;
  medicalAidNumber?: string;
  medicalAidScheme?: string;
  createdAt: Date;
}

export interface Billing {
  id: string;
  clientId: string;
  patientId: string;
  patientName: string;
  treatmentDate: string;
  description: string;
  icd10Code: string;
  amount: number;
  status: 'pending' | 'submitted' | 'captured' | 'allocated' | 'completed';
  accountNumber?: string;
  submittedAt?: Date;
  capturedAt?: Date;
  allocatedAt?: Date;
  completedAt?: Date;
  createdAt: Date;
}
