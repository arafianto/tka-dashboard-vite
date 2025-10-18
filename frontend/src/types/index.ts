// User types
export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  is_staff: boolean;
}

// Auth types
export interface LoginCredentials {
  username: string;
  password: string;
}

export interface AuthTokens {
  access: string;
  refresh: string;
}

export interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
}

// Company types
export type IndustryType =
  | 'manufacturing'
  | 'construction'
  | 'mining'
  | 'agriculture'
  | 'services'
  | 'technology'
  | 'healthcare'
  | 'education'
  | 'other';

export interface Company {
  id: number;
  name: string;
  industry: IndustryType;
  address: string;
  contact_person: string;
  contact_email?: string;
  contact_phone?: string;
  user?: User;
  total_workers: number;
  active_workers: number;
  created_at: string;
  updated_at: string;
}

export interface CompanyFormData {
  name: string;
  industry: IndustryType;
  address: string;
  contact_person: string;
  contact_email?: string;
  contact_phone?: string;
}

// Worker types
export type GenderType = 'M' | 'F';

export interface Worker {
  id: number;
  name: string;
  passport_number: string;
  nationality: string;
  date_of_birth: string;
  age: number;
  gender: GenderType;
  place_of_birth?: string;
  company: number;
  company_name: string;
  company_details?: Company;
  position: string;
  department?: string;
  join_date?: string;
  phone?: string;
  email?: string;
  address_in_indonesia?: string;
  photo?: string;
  is_active: boolean;
  has_expired_documents: boolean;
  documents_expiring_soon_count?: number;
  documents?: Document[];
  created_at: string;
  updated_at: string;
}

export interface WorkerFormData {
  name: string;
  passport_number: string;
  nationality: string;
  date_of_birth: string;
  gender: GenderType;
  place_of_birth?: string;
  company: number;
  position: string;
  department?: string;
  join_date?: string;
  phone?: string;
  email?: string;
  address_in_indonesia?: string;
  is_active: boolean;
}

// Document types
export type DocumentType =
  | 'RPTKA'
  | 'IMTA'
  | 'NOTIFIKASI'
  | 'VISA'
  | 'KITAS'
  | 'SKTT'
  | 'PASSPORT';

export type DocumentStatus = 'active' | 'expired' | 'pending' | 'processing';

export interface Document {
  id: number;
  type: DocumentType;
  type_display: string;
  number: string;
  issue_date: string;
  expiry_date: string;
  status: DocumentStatus;
  status_display: string;
  worker: number;
  worker_name: string;
  worker_passport: string;
  company_name: string;
  issuing_authority?: string;
  notes?: string;
  file?: string;
  is_expired: boolean;
  days_until_expiry: number;
  is_expiring_soon: boolean;
  created_at: string;
  updated_at: string;
}

export interface DocumentFormData {
  type: DocumentType;
  number: string;
  issue_date: string;
  expiry_date: string;
  status: DocumentStatus;
  worker: number;
  issuing_authority?: string;
  notes?: string;
}

// Extension Process types
export type ExtensionStatus =
  | 'draft'
  | 'pending'
  | 'approved'
  | 'completed'
  | 'rejected'
  | 'cancelled';

export interface ExtensionProcess {
  id: number;
  company: number;
  company_name: string;
  company_details?: Company;
  worker: number;
  worker_name: string;
  worker_passport: string;
  worker_details?: Worker;
  document: number;
  document_type: DocumentType;
  document_type_display: string;
  document_number: string;
  document_details?: Document;
  status: ExtensionStatus;
  status_display: string;
  submission_date?: string;
  approval_date?: string;
  completion_date?: string;
  new_document_number?: string;
  new_issue_date?: string;
  new_expiry_date?: string;
  notes?: string;
  rejection_reason?: string;
  assigned_to?: number;
  assigned_to_name?: string;
  assigned_to_details?: User;
  processing_days: number;
  created_at: string;
  updated_at: string;
}

export interface ExtensionFormData {
  company: number;
  worker: number;
  document: number;
  status: ExtensionStatus;
  notes?: string;
}

export interface ExtensionCompleteData {
  new_document_number: string;
  new_issue_date: string;
  new_expiry_date: string;
}

// Dashboard types
export interface DashboardStats {
  total_companies: number;
  total_workers: number;
  active_workers: number;
  inactive_workers: number;
  total_documents: number;
  expired_documents: number;
  expiring_in_30_days: number;
  expiring_in_60_days: number;
  expiring_in_90_days: number;
  active_extension_processes: number;
  pending_extension_processes: number;
}

export interface ExtensionStatistics {
  total: number;
  draft: number;
  pending: number;
  approved: number;
  completed: number;
  rejected: number;
}

// API Response types
export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface ApiError {
  detail?: string;
  [key: string]: any;
}

// Filter and search types
export interface CompanyFilters {
  industry?: IndustryType;
  search?: string;
  ordering?: string;
  page?: number;
}

export interface WorkerFilters {
  company?: number;
  nationality?: string;
  is_active?: boolean;
  gender?: GenderType;
  search?: string;
  ordering?: string;
  page?: number;
}

export interface DocumentFilters {
  type?: DocumentType;
  status?: DocumentStatus;
  worker?: number;
  worker__company?: number;
  search?: string;
  ordering?: string;
  page?: number;
}

export interface ExtensionFilters {
  status?: ExtensionStatus;
  company?: number;
  worker?: number;
  document__type?: DocumentType;
  search?: string;
  ordering?: string;
  page?: number;
}
