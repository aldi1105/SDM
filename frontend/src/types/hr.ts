export interface PaginationMeta {
  page: number;
  per_page: number;
  total: number;
  last_page: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta: PaginationMeta | null;
  errors: Record<string, string[]> | null;
}

export interface ListQueryParams {
  page?: number;
  per_page?: number;
  search?: string;
  sort_by?: string;
  sort_dir?: "asc" | "desc";
  [key: string]: string | number | boolean | undefined | null;
}

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  username: string;
  role_id: number;
  role_code: string;
  role_name: string;
  employee_id: number | null;
  employee_code: string | null;
  department_id: number | null;
  permissions: string[];
}

export interface AuthSessionData {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
  user: AuthUser;
}

export interface Department {
  id: number;
  code: string;
  name: string;
  parent_id: number | null;
  parent_name?: string | null;
  description: string | null;
  is_active: number;
  employee_count?: number;
  created_at: string;
}

export interface Position {
  id: number;
  department_id: number | null;
  department_name?: string | null;
  code: string;
  title: string;
  level: string;
  min_salary: number;
  max_salary: number;
  is_active: number;
  employee_count?: number;
}

export interface SalaryComponent {
  id: number;
  code: string;
  name: string;
  type: "earning" | "deduction";
  calculation_type: "fixed" | "percentage_of_base";
  default_amount: number;
  is_taxable: number;
  is_default: number;
  is_active: number;
}

export interface EmployeeSalaryComponent {
  id: number;
  employee_id: number;
  component_id: number;
  amount: number;
  effective_date: string | null;
  is_active: number;
  code: string;
  name: string;
  type: "earning" | "deduction";
  calculation_type: "fixed" | "percentage_of_base";
}

export interface Employee {
  id: number;
  user_id: number | null;
  employee_code: string;
  full_name: string;
  email: string;
  phone: string | null;
  national_id_masked?: string | null;
  npwp_masked?: string | null;
  bank_name: string | null;
  bank_account_masked?: string | null;
  national_id?: string | null;
  npwp?: string | null;
  bank_account?: string | null;
  department_id: number;
  department_name?: string;
  department_code?: string;
  position_id: number;
  position_title?: string;
  position_level?: string;
  shift_id: number;
  shift_name?: string;
  manager_id: number | null;
  manager_name?: string | null;
  employment_type: "permanent" | "contract" | "probation" | "intern";
  employment_status: "active" | "on_leave" | "resigned" | "terminated";
  ptkp_status: "TK/0" | "TK/1" | "TK/2" | "TK/3" | "K/0" | "K/1" | "K/2" | "K/3";
  join_date: string;
  resign_date: string | null;
  base_salary: number;
  address: string | null;
  salary_components?: EmployeeSalaryComponent[];
}

export interface Shift {
  id: number;
  code: string;
  name: string;
  start_time: string;
  end_time: string;
  grace_minutes: number;
  break_minutes: number;
  is_default: number;
  is_active: number;
}

export interface Branch {
  id: number;
  code: string;
  name: string;
  address: string | null;
  latitude: number;
  longitude: number;
  radius_meters: number;
  allow_anywhere: number;
  is_active: number;
}

export interface AttendanceRecord {
  id: number;
  employee_id: number;
  employee_code?: string;
  full_name?: string;
  department_name?: string;
  shift_id: number;
  shift_name?: string;
  branch_id?: number | null;
  branch_name?: string | null;
  branch_code?: string | null;
  attendance_date: string;
  clock_in: string | null;
  clock_in_lat?: number | null;
  clock_in_lng?: number | null;
  clock_in_distance_m?: number | null;
  clock_out: string | null;
  clock_out_lat?: number | null;
  clock_out_lng?: number | null;
  clock_out_distance_m?: number | null;
  status: "present" | "late" | "absent" | "leave" | "holiday" | "remote";
  late_minutes: number;
  work_minutes: number;
  overtime_minutes: number;
  notes: string | null;
}

export interface LeaveType {
  id: number;
  code: string;
  name: string;
  default_quota_days: number;
  is_paid: number;
  requires_approval: number;
  is_active: number;
}

export interface LeaveBalance {
  id: number;
  employee_id: number;
  employee_code: string;
  full_name: string;
  leave_type_id: number;
  leave_type_code: string;
  leave_type_name: string;
  year: number;
  quota_days: number;
  used_days: number;
  remaining_days: number;
}

export interface LeaveRequest {
  id: number;
  employee_id: number;
  employee_code?: string;
  full_name?: string;
  department_name?: string;
  leave_type_id: number;
  leave_type_code?: string;
  leave_type_name?: string;
  start_date: string;
  end_date: string;
  total_days: number;
  reason: string;
  status: "pending" | "approved" | "rejected" | "cancelled";
  approved_by: number | null;
  approver_name?: string | null;
  approved_at: string | null;
  rejection_reason: string | null;
  created_at: string;
}

export interface OvertimeRequest {
  id: number;
  employee_id: number;
  employee_code?: string;
  full_name?: string;
  department_name?: string;
  overtime_date: string;
  start_time: string;
  end_time: string;
  hours: number;
  multiplier: number;
  reason: string;
  status: "pending" | "approved" | "rejected";
  approved_by: number | null;
  approver_name?: string | null;
  approved_at: string | null;
  rejection_reason: string | null;
}

export interface PayrollPeriod {
  id: number;
  period_code: string;
  name: string;
  start_date: string;
  end_date: string;
  pay_date: string;
  status: "draft" | "calculated" | "approved" | "paid";
  total_employees: number;
  total_gross: number;
  total_deductions: number;
  total_net: number;
  creator_name?: string | null;
  approver_name?: string | null;
  approved_at: string | null;
  paid_at: string | null;
  notes: string | null;
}

export interface PayrollItem {
  id: number;
  payroll_run_id: number;
  component_id: number | null;
  item_code: string;
  item_name: string;
  item_type: "earning" | "deduction";
  amount: number;
  notes: string | null;
}

export interface PayrollRun {
  id: number;
  period_id: number;
  period_code: string;
  period_name: string;
  start_date?: string;
  end_date?: string;
  pay_date: string;
  period_status?: string;
  employee_id: number;
  employee_code: string;
  full_name: string;
  email?: string;
  department_name: string;
  position_title: string;
  ptkp_status: string;
  bank_name: string | null;
  base_salary: number;
  total_allowances: number;
  overtime_pay: number;
  gross_salary: number;
  bpjs_employee: number;
  tax_pph21: number;
  other_deductions: number;
  total_deductions: number;
  net_salary: number;
  present_days: number;
  late_count: number;
  absent_days: number;
  leave_days: number;
  overtime_hours: number;
  status: "draft" | "approved" | "paid";
  items?: PayrollItem[];
}

export interface PayrollSettings {
  id: number;
  working_days_per_month: number;
  overtime_hourly_divisor: number;
  late_penalty_per_minute: number;
  bpjs_kes_enabled: number;
  bpjs_kes_rate: number;
  bpjs_kes_cap: number;
  bpjs_tk_enabled: number;
  bpjs_tk_rate: number;
  bpjs_tk_cap: number;
  pph21_enabled: number;
  updated_at?: string;
}

export interface UserAccount {
  id: number;
  role_id: number;
  role_code: string;
  role_name: string;
  name: string;
  email: string;
  username: string;
  is_active: number;
  last_login_at: string | null;
  employee_id: number | null;
  employee_code: string | null;
}

export interface Permission {
  id: number;
  module: string;
  action: string;
  code: string;
  description: string;
}

export interface Role {
  id: number;
  code: string;
  name: string;
  description: string | null;
  is_system: number;
  permission_count?: number;
  user_count?: number;
  permission_ids: number[];
}

export interface AuditLog {
  id: number;
  user_id: number | null;
  user_email: string | null;
  user_name?: string | null;
  module: string;
  action: string;
  entity_type: string;
  entity_id: string | null;
  description: string;
  old_values: Record<string, unknown> | null;
  new_values: Record<string, unknown> | null;
  ip_address: string | null;
  user_agent: string | null;
  created_at: string;
}

export interface DashboardSummary {
  kpis: {
    total_employees: number;
    active_employees: number;
    probation_employees: number;
    total_base_payroll: number;
    pending_leaves: number;
    pending_overtime: number;
    pending_approvals: number;
    latest_payroll: PayrollPeriod | null;
    attendance: {
      date: string;
      present_count: number;
      late_count: number;
      absent_count: number;
    };
  };
  payroll_trend: {
    period_code: string;
    name: string;
    total_gross: number;
    total_deductions: number;
    total_net: number;
    status: string;
  }[];
  department_breakdown: {
    id: number;
    code: string;
    name: string;
    employee_count: number;
    total_base_salary: number;
  }[];
  pending_approvals: {
    kind: "leave" | "overtime";
    id: number;
    full_name: string;
    employee_code: string;
    title: string;
    detail: string;
    created_at: string;
  }[];
  recent_logs: {
    id: number;
    user_email: string | null;
    module: string;
    action: string;
    description: string;
    created_at: string;
  }[];
}
