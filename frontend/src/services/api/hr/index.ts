import { apiRequest, buildQueryString } from "@/lib/api-client";
import type {
  AttendanceRecord,
  AuditLog,
  Branch,
  Department,
  Employee,
  EmployeeSalaryComponent,
  LeaveBalance,
  LeaveRequest,
  LeaveType,
  ListQueryParams,
  OvertimeRequest,
  PayrollPeriod,
  PayrollRun,
  PayrollSettings,
  Permission,
  Position,
  Role,
  SalaryComponent,
  Shift,
  UserAccount,
} from "@/types/hr";
import { createCrudService, dashboardService } from "./base";

export { dashboardService };

export const departmentsService = createCrudService<Department, Record<string, unknown>>("/departments");
export const positionsService = createCrudService<Position, Record<string, unknown>>("/positions");
export const salaryComponentsService = createCrudService<SalaryComponent, Record<string, unknown>>("/salary-components");
export const shiftsService = createCrudService<Shift, Record<string, unknown>>("/shifts");
export const branchesService = createCrudService<Branch, Record<string, unknown>>("/branches");
export const leaveTypesService = createCrudService<LeaveType, Record<string, unknown>>("/leave-types");
export const usersService = createCrudService<UserAccount, Record<string, unknown>>("/users");

export const employeesService = {
  ...createCrudService<Employee, Record<string, unknown>>("/employees"),
  getSalaryComponents: (id: number) =>
    apiRequest<EmployeeSalaryComponent[]>(`/employees/${id}/salary-components`),
  syncSalaryComponents: (
    id: number,
    components: { component_id: number; amount: number; is_active?: boolean }[],
  ) =>
    apiRequest<EmployeeSalaryComponent[]>(`/employees/${id}/salary-components`, {
      method: "PUT",
      body: JSON.stringify({ components }),
    }),
};

export const attendanceService = {
  ...createCrudService<AttendanceRecord, Record<string, unknown>>("/attendance"),
  today: () =>
    apiRequest<{
      employee_id: number | null;
      date: string;
      record: AttendanceRecord | null;
      shift: Shift | null;
    }>("/attendance/today"),
  clockIn: (payload?: { is_remote?: boolean; notes?: string; branch_id?: number; latitude?: number; longitude?: number }) =>
    apiRequest<AttendanceRecord>("/attendance/clock-in", {
      method: "POST",
      body: JSON.stringify(payload ?? {}),
    }),
  clockOut: (payload?: { branch_id?: number; latitude?: number; longitude?: number }) =>
    apiRequest<AttendanceRecord>("/attendance/clock-out", {
      method: "POST",
      body: JSON.stringify(payload ?? {}),
    }),
};

export const leavesService = {
  ...createCrudService<LeaveRequest, Record<string, unknown>>("/leaves"),
  balances: (year?: number, employeeId?: number) =>
    apiRequest<LeaveBalance[]>(
      `/leaves/balances${buildQueryString({ year, employee_id: employeeId })}`,
    ),
  approve: (id: number) =>
    apiRequest<LeaveRequest>(`/leaves/${id}/approve`, { method: "POST", body: JSON.stringify({}) }),
  reject: (id: number, rejection_reason: string) =>
    apiRequest<LeaveRequest>(`/leaves/${id}/reject`, {
      method: "POST",
      body: JSON.stringify({ rejection_reason }),
    }),
};

export const overtimeService = {
  ...createCrudService<OvertimeRequest, Record<string, unknown>>("/overtime"),
  approve: (id: number) =>
    apiRequest<OvertimeRequest>(`/overtime/${id}/approve`, {
      method: "POST",
      body: JSON.stringify({}),
    }),
  reject: (id: number, rejection_reason: string) =>
    apiRequest<OvertimeRequest>(`/overtime/${id}/reject`, {
      method: "POST",
      body: JSON.stringify({ rejection_reason }),
    }),
};

export const payrollService = {
  periods: createCrudService<PayrollPeriod, Record<string, unknown>>("/payroll/periods"),
  calculate: (periodId: number) =>
    apiRequest<PayrollPeriod>(`/payroll/periods/${periodId}/calculate`, {
      method: "POST",
      body: JSON.stringify({}),
    }),
  approve: (periodId: number) =>
    apiRequest<PayrollPeriod>(`/payroll/periods/${periodId}/approve`, {
      method: "POST",
      body: JSON.stringify({}),
    }),
  pay: (periodId: number) =>
    apiRequest<PayrollPeriod>(`/payroll/periods/${periodId}/pay`, {
      method: "POST",
      body: JSON.stringify({}),
    }),
  listRuns: (params?: ListQueryParams) =>
    apiRequest<PayrollRun[]>(`/payroll/runs${buildQueryString(params)}`),
  getRun: (id: number) => apiRequest<PayrollRun>(`/payroll/runs/${id}`),
  getSettings: () => apiRequest<PayrollSettings>("/payroll/settings"),
  updateSettings: (payload: Omit<PayrollSettings, "id" | "updated_at">) =>
    apiRequest<PayrollSettings>("/payroll/settings", {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
};

export const rolesService = {
  ...createCrudService<Role, Record<string, unknown>>("/roles"),
  permissions: () => apiRequest<Permission[]>("/permissions"),
};

export const auditLogsService = {
  list: (params?: ListQueryParams) => apiRequest<AuditLog[]>(`/audit-logs${buildQueryString(params)}`),
  get: (id: number) => apiRequest<AuditLog>(`/audit-logs/${id}`),
};
