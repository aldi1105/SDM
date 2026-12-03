-- =============================================================================
-- SDM Pro - Initial Seed Data
-- Default password for all demo accounts: Admin123!
-- =============================================================================

SET NAMES utf8mb4;

INSERT IGNORE INTO roles (id, code, name, description, is_system) VALUES
(1, 'super_admin', 'Super Admin', 'Akses penuh ke seluruh modul, keamanan, RBAC, dan persetujuan akhir', 1),
(2, 'hr_manager', 'HR Manager', 'Mengelola karyawan, organisasi, absensi, cuti, lembur, dan melihat payroll', 1),
(3, 'payroll_officer', 'Payroll Officer', 'Mengelola komponen gaji, kalkulasi periode penggajian, dan pembayaran', 1),
(4, 'dept_manager', 'Department Manager', 'Melihat tim departemen serta menyetujui cuti dan lembur', 1),
(5, 'employee', 'Employee', 'Self-service absensi, pengajuan cuti/lembur, dan melihat slip gaji pribadi', 1);

INSERT IGNORE INTO permissions (id, module, action, code, description) VALUES
(1,  'dashboard', 'view',       'dashboard.view',            'Melihat ringkasan dashboard HR & Payroll'),
(2,  'employees', 'view',       'employees.view',            'Melihat daftar dan detail karyawan'),
(3,  'employees', 'create',     'employees.create',          'Menambah karyawan baru'),
(4,  'employees', 'update',     'employees.update',          'Mengubah data karyawan'),
(5,  'employees', 'delete',     'employees.delete',          'Menghapus data karyawan'),
(6,  'departments', 'manage',   'departments.manage',        'CRUD data departemen'),
(7,  'positions', 'manage',     'positions.manage',          'CRUD data jabatan'),
(8,  'salary_components', 'manage', 'salary_components.manage', 'CRUD komponen gaji'),
(9,  'shifts', 'manage',        'shifts.manage',             'CRUD shift kerja'),
(10, 'attendance', 'view',      'attendance.view',           'Melihat seluruh riwayat absensi'),
(11, 'attendance', 'manage',    'attendance.manage',         'Input dan koreksi absensi karyawan'),
(12, 'attendance', 'clock',     'attendance.clock',          'Clock-in dan clock-out mandiri'),
(13, 'leaves', 'view',          'leaves.view',               'Melihat pengajuan cuti'),
(14, 'leaves', 'create',        'leaves.create',             'Mengajukan cuti'),
(15, 'leaves', 'approve',       'leaves.approve',            'Menyetujui atau menolak pengajuan cuti'),
(16, 'overtime', 'view',        'overtime.view',             'Melihat pengajuan lembur'),
(17, 'overtime', 'create',      'overtime.create',           'Mengajukan lembur'),
(18, 'overtime', 'approve',     'overtime.approve',          'Menyetujui atau menolak pengajuan lembur'),
(19, 'payroll', 'view',         'payroll.view',              'Melihat seluruh periode dan data payroll'),
(20, 'payroll', 'view_own',     'payroll.view_own',          'Melihat slip gaji pribadi'),
(21, 'payroll', 'create',       'payroll.create',            'Membuat periode penggajian'),
(22, 'payroll', 'calculate',    'payroll.calculate',         'Menjalankan kalkulasi payroll'),
(23, 'payroll', 'approve',      'payroll.approve',           'Menyetujui hasil kalkulasi payroll'),
(24, 'payroll', 'pay',          'payroll.pay',               'Menandai payroll telah dibayarkan'),
(25, 'users', 'manage',         'users.manage',              'CRUD akun pengguna'),
(26, 'roles', 'manage',         'roles.manage',              'CRUD role dan permission matrix'),
(27, 'audit_logs', 'view',      'audit_logs.view',           'Melihat log audit sistem'),
(28, 'branches', 'manage',      'branches.manage',           'CRUD cabang dan titik radius GPS absensi');

-- Super Admin: all permissions
INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT 1, id FROM permissions;

-- HR Manager
INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT 2, id FROM permissions WHERE code IN (
  'dashboard.view','employees.view','employees.create','employees.update','employees.delete',
  'departments.manage','positions.manage','shifts.manage',
  'attendance.view','attendance.manage','attendance.clock',
  'leaves.view','leaves.create','leaves.approve',
  'overtime.view','overtime.create','overtime.approve',
  'payroll.view','payroll.view_own','payroll.approve','audit_logs.view'
);

-- Payroll Officer
INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT 3, id FROM permissions WHERE code IN (
  'dashboard.view','employees.view','salary_components.manage',
  'attendance.view','attendance.clock','leaves.view','overtime.view',
  'payroll.view','payroll.view_own','payroll.create','payroll.calculate','payroll.pay'
);

-- Department Manager
INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT 4, id FROM permissions WHERE code IN (
  'dashboard.view','employees.view','attendance.view','attendance.clock',
  'leaves.view','leaves.create','leaves.approve',
  'overtime.view','overtime.create','overtime.approve','payroll.view_own'
);

-- Employee
INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT 5, id FROM permissions WHERE code IN (
  'dashboard.view','attendance.clock','leaves.view','leaves.create',
  'overtime.view','overtime.create','payroll.view_own'
);

-- Users (Password: Admin123!)
INSERT IGNORE INTO users (id, role_id, name, email, username, password_hash, is_active) VALUES
(1, 1, 'Raka Pratama', 'admin@sdmpro.id', 'superadmin', '$2y$10$OOmtv29JBqqOKioGkw4zlutFAt6cp1l12Le6xHoTtzLwRiob/I3zS', 1),
(2, 2, 'Siti Rahmawati', 'hr@sdmpro.id', 'hrmanager', '$2y$10$OOmtv29JBqqOKioGkw4zlutFAt6cp1l12Le6xHoTtzLwRiob/I3zS', 1),
(3, 3, 'Budi Santoso', 'payroll@sdmpro.id', 'payrollofficer', '$2y$10$OOmtv29JBqqOKioGkw4zlutFAt6cp1l12Le6xHoTtzLwRiob/I3zS', 1),
(4, 4, 'Dimas Wijaya', 'manager@sdmpro.id', 'deptmanager', '$2y$10$OOmtv29JBqqOKioGkw4zlutFAt6cp1l12Le6xHoTtzLwRiob/I3zS', 1),
(5, 5, 'Ayu Lestari', 'ayu@sdmpro.id', 'ayulestari', '$2y$10$OOmtv29JBqqOKioGkw4zlutFAt6cp1l12Le6xHoTtzLwRiob/I3zS', 1);

-- Departments
INSERT IGNORE INTO departments (id, code, name, parent_id, description, is_active) VALUES
(1, 'EXEC', 'Executive & Strategy', NULL, 'Direksi dan manajemen strategis perusahaan', 1),
(2, 'HRGA', 'Human Resources & GA', 1, 'Pengelolaan SDM, rekrutmen, kepatuhan, dan umum', 1),
(3, 'FIN', 'Finance & Accounting', 1, 'Keuangan, akuntansi, pajak, dan penggajian', 1),
(4, 'ENG', 'Engineering & Product', 1, 'Pengembangan perangkat lunak dan infrastruktur IT', 1),
(5, 'OPS', 'Operations & Sales', 1, 'Operasional bisnis dan kemitraan klien', 1);

-- Positions
INSERT IGNORE INTO positions (id, department_id, code, title, level, min_salary, max_salary, is_active) VALUES
(1, 1, 'CTO', 'Chief Technology Officer', 'Executive', 25000000, 45000000, 1),
(2, 2, 'HRM', 'HR Manager', 'Manager', 14000000, 22000000, 1),
(3, 3, 'PAY', 'Payroll & Tax Specialist', 'Senior', 10000000, 16000000, 1),
(4, 4, 'EM', 'Engineering Manager', 'Manager', 18000000, 28000000, 1),
(5, 4, 'SWE-SR', 'Senior Software Engineer', 'Senior', 14000000, 22000000, 1),
(6, 4, 'SWE-MD', 'Software Engineer', 'Mid', 9000000, 14000000, 1),
(7, 5, 'OPS-LD', 'Operations Lead', 'Lead', 11000000, 17000000, 1),
(8, 2, 'HR-STF', 'HR Generalist', 'Staff', 7000000, 11000000, 1);

-- Shifts
INSERT IGNORE INTO shifts (id, code, name, start_time, end_time, grace_minutes, break_minutes, is_default, is_active) VALUES
(1, 'REG-08', 'Regular Office (08:30 - 17:30)', '08:30:00', '17:30:00', 15, 60, 1, 1),
(2, 'FLX-09', 'Flexible Tech (09:30 - 18:30)', '09:30:00', '18:30:00', 30, 60, 0, 1);

-- Branches (GPS Geofencing & Anywhere)
INSERT IGNORE INTO branches (id, code, name, address, latitude, longitude, radius_meters, allow_anywhere, is_active) VALUES
(1, 'HQ-JKT', 'Kantor Pusat Jakarta', 'Jl. Jend. Sudirman Kav. 45, Jakarta Selatan', -6.2087634, 106.8455990, 150, 0, 1),
(2, 'ANYWHERE', 'Cabang Bebas (Segala Tempat)', 'Absensi fleksibel / WFH / Dinas Luar', 0.0000000, 0.0000000, 0, 1, 1);

-- Employees
INSERT IGNORE INTO employees (id, user_id, employee_code, full_name, email, phone, national_id_enc, npwp_enc, bank_name, bank_account_enc, department_id, position_id, shift_id, manager_id, employment_type, employment_status, ptkp_status, join_date, base_salary, address) VALUES
(1, 1, 'EMP-2024-001', 'Raka Pratama', 'admin@sdmpro.id', '08111000001', '3174011001900001', '09.123.456.7-011.000', 'BCA', '5210987651', 1, 1, 1, NULL, 'permanent', 'active', 'K/1', '2024-01-10', 32000000, 'Jl. Jend. Sudirman Kav. 45, Jakarta Selatan'),
(2, 2, 'EMP-2024-002', 'Siti Rahmawati', 'hr@sdmpro.id', '08111000002', '3174015505920002', '09.234.567.8-012.000', 'Mandiri', '1240008899123', 2, 2, 1, 1, 'permanent', 'active', 'K/0', '2024-02-01', 17500000, 'Jl. Kemang Timur No. 18, Jakarta Selatan'),
(3, 3, 'EMP-2024-003', 'Budi Santoso', 'payroll@sdmpro.id', '08111000003', '3174011208930003', '09.345.678.9-013.000', 'BCA', '5210445566', 3, 3, 1, 1, 'permanent', 'active', 'TK/0', '2024-03-15', 13500000, 'Jl. Tebet Barat Dalam No. 7, Jakarta Selatan'),
(4, 4, 'EMP-2024-004', 'Dimas Wijaya', 'manager@sdmpro.id', '08111000004', '3275011404910004', '09.456.789.0-014.000', 'BCA', '5210778899', 4, 4, 2, 1, 'permanent', 'active', 'K/2', '2024-04-01', 22000000, 'Jl. Bintaro Utama Sektor 9, Tangerang Selatan'),
(5, 5, 'EMP-2025-005', 'Ayu Lestari', 'ayu@sdmpro.id', '08111000005', '3173016209960005', '09.567.890.1-015.000', 'BNI', '0887766554', 4, 6, 2, 4, 'permanent', 'active', 'TK/0', '2025-01-06', 11500000, 'Jl. Panjang No. 22, Jakarta Barat'),
(6, NULL, 'EMP-2025-006', 'Farhan Hakim', 'farhan@sdmpro.id', '08111000006', '3276010311940006', '09.678.901.2-016.000', 'Mandiri', '1240007711223', 4, 5, 2, 4, 'permanent', 'active', 'K/1', '2025-03-10', 16500000, 'Jl. Margonda Raya No. 88, Depok'),
(7, NULL, 'EMP-2025-007', 'Nadia Kusuma', 'nadia@sdmpro.id', '08111000007', '3171014807970007', '09.789.012.3-017.000', 'BCA', '5210990011', 5, 7, 1, 1, 'contract', 'active', 'TK/0', '2025-06-01', 13000000, 'Jl. Cikini Raya No. 12, Jakarta Pusat'),
(8, NULL, 'EMP-2026-008', 'Kevin Mahendra', 'kevin@sdmpro.id', '08111000008', '3172011902990008', NULL, 'BRI', '020601009988', 2, 8, 1, 2, 'probation', 'active', 'TK/0', '2026-10-01', 8500000, 'Jl. Kelapa Gading Boulevard, Jakarta Utara');

-- Salary Components
INSERT IGNORE INTO salary_components (id, code, name, type, calculation_type, default_amount, is_taxable, is_default, is_active) VALUES
(1, 'ALW-TRN', 'Tunjangan Transportasi', 'earning', 'fixed', 750000, 1, 1, 1),
(2, 'ALW-MEL', 'Tunjangan Makan', 'earning', 'fixed', 850000, 1, 1, 1),
(3, 'ALW-POS', 'Tunjangan Jabatan', 'earning', 'percentage_of_base', 10.00, 1, 1, 1),
(4, 'ALW-COM', 'Tunjangan Komunikasi', 'earning', 'fixed', 350000, 1, 0, 1),
(5, 'DED-LOAN', 'Cicilan Kasbon Karyawan', 'deduction', 'fixed', 500000, 0, 0, 1),
(6, 'DED-COOP', 'Iuran Koperasi', 'deduction', 'fixed', 150000, 0, 1, 1);

-- Custom Employee Salary Components
INSERT IGNORE INTO employee_salary_components (employee_id, component_id, amount, effective_date, is_active) VALUES
(1, 4, 750000, '2025-01-01', 1),
(4, 4, 500000, '2025-01-01', 1),
(6, 5, 500000, '2026-10-01', 1);

-- Leave Types
INSERT IGNORE INTO leave_types (id, code, name, default_quota_days, is_paid, requires_approval, is_active) VALUES
(1, 'ANNUAL', 'Cuti Tahunan', 12, 1, 1, 1),
(2, 'SICK', 'Cuti Sakit', 14, 1, 1, 1),
(3, 'MARRIAGE', 'Cuti Menikah / Keluarga', 3, 1, 1, 1),
(4, 'UNPAID', 'Izin Tidak Dibayar (Unpaid)', 30, 0, 1, 1);

-- Leave Balances 2026
INSERT IGNORE INTO employee_leave_balances (employee_id, leave_type_id, year, quota_days, used_days)
SELECT e.id, lt.id, 2026, lt.default_quota_days,
  CASE WHEN e.id = 5 AND lt.id = 1 THEN 2.0 ELSE 0.0 END
FROM employees e
CROSS JOIN leave_types lt;

-- Attendance Records (December 2026 sample days)
INSERT IGNORE INTO attendance_records (employee_id, shift_id, attendance_date, clock_in, clock_out, status, late_minutes, work_minutes, overtime_minutes, notes) VALUES
(1, 1, '2026-12-01', '2026-12-01 08:25:00', '2026-12-01 17:40:00', 'present', 0, 495, 10, 'On time'),
(2, 1, '2026-12-01', '2026-12-01 08:28:00', '2026-12-01 17:35:00', 'present', 0, 487, 5, NULL),
(3, 1, '2026-12-01', '2026-12-01 08:52:00', '2026-12-01 17:45:00', 'late', 22, 473, 0, 'Macet Tol Dalam Kota'),
(4, 2, '2026-12-01', '2026-12-01 09:20:00', '2026-12-01 19:00:00', 'present', 0, 520, 30, NULL),
(5, 2, '2026-12-01', '2026-12-01 09:15:00', '2026-12-01 18:35:00', 'remote', 0, 500, 5, 'WFH Sprint Release'),
(6, 2, '2026-12-01', '2026-12-01 09:29:00', '2026-12-01 20:30:00', 'present', 0, 601, 120, 'Deploy Hotfix'),
(7, 1, '2026-12-01', '2026-12-01 08:20:00', '2026-12-01 17:30:00', 'present', 0, 490, 0, NULL),
(8, 1, '2026-12-01', '2026-12-01 08:55:00', '2026-12-01 17:30:00', 'late', 25, 455, 0, NULL),
(2, 1, '2026-12-02', '2026-12-02 08:22:00', '2026-12-02 17:35:00', 'present', 0, 493, 0, NULL),
(3, 1, '2026-12-02', '2026-12-02 08:29:00', '2026-12-02 17:40:00', 'present', 0, 491, 0, NULL),
(4, 2, '2026-12-02', '2026-12-02 09:18:00', '2026-12-02 18:35:00', 'present', 0, 497, 0, NULL),
(5, 2, '2026-12-02', '2026-12-02 09:24:00', '2026-12-02 18:40:00', 'present', 0, 496, 0, NULL),
(6, 2, '2026-12-02', '2026-12-02 09:28:00', '2026-12-02 18:30:00', 'present', 0, 482, 0, NULL);

-- Leave Requests
INSERT IGNORE INTO leave_requests (id, employee_id, leave_type_id, start_date, end_date, total_days, reason, status, approved_by, approved_at) VALUES
(1, 5, 1, '2026-11-18', '2026-11-19', 2.0, 'Acara keluarga di Bandung', 'approved', 4, '2026-11-15 10:15:00'),
(2, 6, 1, '2026-12-21', '2026-12-23', 3.0, 'Cuti akhir tahun bersama keluarga', 'pending', NULL, NULL),
(3, 7, 2, '2026-12-03', '2026-12-03', 1.0, 'Kontrol kesehatan rutin', 'pending', NULL, NULL);

-- Overtime Requests
INSERT IGNORE INTO overtime_requests (id, employee_id, overtime_date, start_time, end_time, hours, multiplier, reason, status, approved_by, approved_at) VALUES
(1, 6, '2026-12-01', '18:30:00', '20:30:00', 2.00, 1.50, 'Migrasi database dan verifikasi release produksi', 'approved', 4, '2026-12-02 09:00:00'),
(2, 5, '2026-12-02', '18:30:00', '21:00:00', 2.50, 1.50, 'Testing integrasi modul payroll', 'pending', NULL, NULL),
(3, 3, '2026-11-25', '17:30:00', '20:30:00', 3.00, 1.50, 'Rekonsiliasi PPh21 bulanan', 'approved', 1, '2026-11-26 08:45:00');

-- Historical & Current Payroll Periods
INSERT IGNORE INTO payroll_periods (id, period_code, name, start_date, end_date, pay_date, status, total_employees, total_gross, total_deductions, total_net, created_by, approved_by, approved_at, paid_at, notes) VALUES
(1, '2026-10', 'Payroll Oktober 2026', '2026-10-01', '2026-10-31', '2026-10-28', 'paid', 8, 160550000.00, 12840000.00, 147710000.00, 3, 2, '2026-10-26 14:00:00', '2026-10-28 09:00:00', 'Pembayaran gaji Oktober 2026 selesai'),
(2, '2026-11', 'Payroll November 2026', '2026-11-01', '2026-11-30', '2026-11-27', 'paid', 8, 161250000.00, 12980000.00, 148270000.00, 3, 2, '2026-11-25 15:30:00', '2026-11-27 09:00:00', 'Pembayaran gaji November 2026 selesai');

-- Sample Payroll Runs for 2026-11 (paid)
INSERT IGNORE INTO payroll_runs (id, period_id, employee_id, base_salary, total_allowances, overtime_pay, gross_salary, bpjs_employee, tax_pph21, other_deductions, total_deductions, net_salary, present_days, late_count, absent_days, leave_days, overtime_hours, status) VALUES
(1, 2, 1, 32000000, 5550000, 0, 37550000, 450000, 3250000, 150000, 3850000, 33700000, 21, 0, 0, 0, 0, 'paid'),
(2, 2, 2, 17500000, 3350000, 0, 20850000, 450000, 1150000, 150000, 1750000, 19100000, 21, 0, 0, 0, 0, 'paid'),
(3, 2, 3, 13500000, 2950000, 350000, 16800000, 450000, 720000, 150000, 1320000, 15480000, 21, 1, 0, 0, 3.0, 'paid'),
(4, 2, 4, 22000000, 4300000, 0, 26300000, 450000, 1680000, 150000, 2280000, 24020000, 21, 0, 0, 0, 0, 'paid'),
(5, 2, 5, 11500000, 2750000, 0, 14250000, 345000, 480000, 150000, 975000, 13275000, 19, 0, 0, 2.0, 0, 'paid'),
(6, 2, 6, 16500000, 3250000, 0, 19750000, 450000, 980000, 650000, 2080000, 17670000, 21, 0, 0, 0, 0, 'paid'),
(7, 2, 7, 13000000, 2900000, 0, 15900000, 390000, 560000, 150000, 1100000, 14800000, 21, 0, 0, 0, 0, 'paid'),
(8, 2, 8, 8500000, 2450000, 0, 10950000, 255000, 220000, 150000, 625000, 10325000, 21, 1, 0, 0, 0, 'paid');

-- Sample Payroll Items for 2026-11 (Run #1 & #3)
INSERT IGNORE INTO payroll_items (payroll_run_id, component_id, item_code, item_name, item_type, amount, notes) VALUES
(1, NULL, 'BASE', 'Gaji Pokok', 'earning', 32000000, NULL),
(1, 1, 'ALW-TRN', 'Tunjangan Transportasi', 'earning', 750000, NULL),
(1, 2, 'ALW-MEL', 'Tunjangan Makan', 'earning', 850000, NULL),
(1, 3, 'ALW-POS', 'Tunjangan Jabatan (10%)', 'earning', 3200000, NULL),
(1, 4, 'ALW-COM', 'Tunjangan Komunikasi', 'earning', 750000, NULL),
(1, NULL, 'BPJS-EMP', 'Iuran BPJS Kesehatan & TK (Karyawan)', 'deduction', 450000, NULL),
(1, NULL, 'PPH21', 'Potongan Pajak PPh21', 'deduction', 3250000, NULL),
(1, 6, 'DED-COOP', 'Iuran Koperasi', 'deduction', 150000, NULL),
(3, NULL, 'BASE', 'Gaji Pokok', 'earning', 13500000, NULL),
(3, 1, 'ALW-TRN', 'Tunjangan Transportasi', 'earning', 750000, NULL),
(3, 2, 'ALW-MEL', 'Tunjangan Makan', 'earning', 850000, NULL),
(3, 3, 'ALW-POS', 'Tunjangan Jabatan (10%)', 'earning', 1350000, NULL),
(3, NULL, 'OVERTIME', 'Upah Lembur (3.0 jam)', 'earning', 350000, NULL),
(3, NULL, 'BPJS-EMP', 'Iuran BPJS Kesehatan & TK (Karyawan)', 'deduction', 450000, NULL),
(3, NULL, 'PPH21', 'Potongan Pajak PPh21', 'deduction', 720000, NULL),
(3, 6, 'DED-COOP', 'Iuran Koperasi', 'deduction', 150000, NULL);

-- Initial Audit Logs
INSERT IGNORE INTO audit_logs (user_id, user_email, module, action, entity_type, entity_id, description, old_values, new_values, ip_address) VALUES
(1, 'admin@sdmpro.id', 'auth', 'LOGIN', 'User', '1', 'Super Admin berhasil masuk ke sistem', NULL, JSON_OBJECT('email', 'admin@sdmpro.id'), '127.0.0.1'),
(3, 'payroll@sdmpro.id', 'payroll', 'PAYROLL_PAY', 'PayrollPeriod', '2', 'Menandai Payroll November 2026 telah dibayarkan', JSON_OBJECT('status', 'approved'), JSON_OBJECT('status', 'paid'), '127.0.0.1'),
(2, 'hr@sdmpro.id', 'employees', 'CREATE', 'Employee', '8', 'Menambahkan karyawan baru Kevin Mahendra (EMP-2026-008)', NULL, JSON_OBJECT('employee_code', 'EMP-2026-008', 'full_name', 'Kevin Mahendra'), '127.0.0.1');
