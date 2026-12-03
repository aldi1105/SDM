# Arsitektur & Spesifikasi Sistem HR & Payroll (SDM Pro)

Dokumen ini berisi analisis kebutuhan, arsitektur sistem, desain basis data, kontrak API, matriks RBAC, dan struktur UI/UX untuk aplikasi **HR & Payroll** berbasis **Native PHP 8.2 PDO REST API** (`backend/`) dan **Next.js 16 + Tailgrids UI** (`frontend/`).

---

## 1. Analisis Kebutuhan

### 1.1 Kebutuhan Fungsional
1. **Autentikasi & Keamanan Sesi**
   - Login berbasis email/username & password (`password_hash` Bcrypt/Argon2).
   - Access Token JWT (HMAC-SHA256) + Refresh Token tersimpan ter-hash di database dengan rotasi dan pencabutan sesi (`revoke`).
   - Proteksi brute-force (rate limiting per IP/email).
2. **Manajemen Akses Berbasis Peran (RBAC)**
   - Role dinamis (`Super Admin`, `HR Manager`, `Payroll Officer`, `Department Manager`, `Employee`).
   - Permission granular berformat `<module>.<action>` (contoh: `employees.view`, `payroll.approve`).
   - Manajemen user dan penugasan multi-role atau primary role.
3. **Master Organisasi & Komponen Gaji**
   - Manajemen Departemen (hirarki parent-child & kepala departemen).
   - Manajemen Jabatan/Posisi (level grade & rentang gaji).
   - Manajemen Komponen Gaji (tunjangan, potongan, iuran BPJS, pajak; tipe nominal tetap atau persentase gaji pokok).
4. **Manajemen Karyawan**
   - CRUD lengkap karyawan (NIK karyawan, data pribadi, kontak, status kepegawaian, PTKP, departemen, jabatan, atasan langsung, data bank terenkripsi AES-256-GCM / masked saat ditampilkan).
   - Penugasan komponen gaji per karyawan.
5. **Absensi & Shift Kerja**
   - Pengaturan shift (jam masuk, jam pulang, toleransi keterlambatan).
   - Clock-in / clock-out mandiri dan input/koreksi oleh HR.
   - Kalkulasi otomatis menit keterlambatan, jam kerja, dan lembur.
6. **Cuti & Lembur (Approval Workflow)**
   - Jenis cuti dan kuota tahunan karyawan (`employee_leave_balances`).
   - Pengajuan cuti & lembur dengan alur persetujuan (`pending` -> `approved` / `rejected` / `cancelled`).
   - Pengurangan saldo cuti otomatis saat disetujui.
7. **Penggajian (Payroll Engine) & Slip Gaji**
   - Pembuatan periode penggajian bulanan (`payroll_periods`).
   - Kalkulasi otomatis: Gaji Pokok + Tunjangan + Upah Lembur disetujui - Potongan Absen/Alpa - BPJS - Estimasi PPh21.
   - Itemisasi rincian (`payroll_items`) dan alur persetujuan (`draft` -> `calculated` -> `approved` -> `paid`).
   - Penguncian periode setelah `approved`/`paid` untuk integritas data keuangan.
8. **Audit Log & Kepatuhan**
   - Pencatatan otomatis seluruh aksi CRUD, login/gagal login, dan perubahan status workflow dengan `old_values`, `new_values`, IP, User-Agent, serta penyensoran field sensitif.
9. **Dashboard Analitik**
   - Ringkasan KPI SDM & Payroll, grafik tren penggajian bulanan, komposisi departemen, daftar persetujuan tertunda, dan aktivitas audit terbaru.

### 1.2 Kebutuhan Non-Fungsional
- **Modularitas**: Setiap modul backend berdiri sendiri di `app/Modules/<Module>/` dengan interface standar (`ModuleInterface`) dan registrasi di `config/modules.php`.
- **Keamanan**: PDO prepared statements (`EMULATE_PREPARES = false`), validasi deklaratif, whitelist kolom `sort_by`/`filter`, CORS terkontrol, enkripsi field sensitif, RBAC middleware di setiap endpoint.
- **Skalabilitas**: Paginasi server-side, index database teroptimasi pada kolom pencarian/filter/foreign key, pemisahan total antara API dan UI.

---

## 2. Modul Sistem

| Kode Modul | Nama Modul | Tanggung Jawab Utama |
|---|---|---|
| `auth` | Authentication & Security | Login, refresh token, logout, profil sesi, ganti password |
| `users` | User Management | Pengelolaan akun login & relasi ke data karyawan |
| `roles` | RBAC & Permissions | Pengelolaan role & matriks hak akses |
| `departments` | Organization Structure | CRUD departemen & struktur organisasi |
| `positions` | Job Positions | CRUD jabatan & rentang gaji |
| `salary_components` | Payroll Master Rules | CRUD komponen pendapatan & potongan |
| `employees` | Employee Management | CRUD data karyawan & komponen gaji personal |
| `attendance` | Attendance & Shifts | CRUD shift & pencatatan/rekap kehadiran |
| `leaves` | Leave Management | Jenis cuti, saldo cuti, pengajuan & approval cuti |
| `overtime` | Overtime Management | Pengajuan & approval lembur |
| `payroll` | Payroll & Payslips | Periode, kalkulasi massal, approval, pembayaran, slip gaji |
| `audit_logs` | Audit Trail | Pencatatan & penelusuran perubahan sistem |
| `dashboard` | Executive Dashboard | Agregasi statistik & grafik SDM/Payroll |

---

## 3. Alur Bisnis Utama

### 3.1 Alur Onboarding & Master Karyawan
1. HR/Admin menyiapkan **Departemen**, **Jabatan**, **Shift**, dan **Komponen Gaji** default.
2. HR menambahkan **Karyawan** baru (menetapkan departemen, jabatan, gaji pokok, PTKP, dan komponen gaji khusus jika ada).
3. Sistem membuat **saldo cuti tahunan** awal dan (opsional) akun **User** dengan role `Employee`.

### 3.2 Alur Kehadiran, Cuti, dan Lembur
1. Karyawan melakukan `clock-in` dan `clock-out` setiap hari kerja; sistem menghitung `late_minutes` dan `work_minutes` berdasarkan shift.
2. Karyawan mengajukan **Cuti** atau **Lembur** (`pending`).
3. **Department Manager / HR Manager** menyetujui atau menolak pengajuan; jika disetujui:
   - Cuti memotong `used_days` pada `employee_leave_balances`.
   - Lembur menjadi berstatus `approved` dan siap dihitung di Payroll.

### 3.3 Alur Penggajian (Payroll Cycle)
1. Payroll Officer membuka **Periode Payroll** (mis. `2026-12`, status `draft`).
2. Payroll Officer menjalankan aksi **Calculate / Generate**:
   - Mengambil karyawan aktif.
   - Menghitung prorata/potongan absen & lembur dari `attendance_records` + `overtime_requests`.
   - Menghitung seluruh tunjangan & potongan dari `salary_components` + `employee_salary_components`.
   - Menghitung iuran BPJS (JHT/JP/Kesehatan porsi karyawan) dan PPh21.
   - Menyimpan header `payroll_runs` dan rincian `payroll_items`; status periode menjadi `calculated`.
3. HR Manager / Super Admin meninjau dan melakukan **Approve** (`approved`).
4. Finance / Payroll Officer menandai **Mark as Paid** (`paid`) dengan tanggal bayar, seluruh data terkunci (tidak bisa dihitung ulang/ubah).

---

## 4. Struktur Database & Relasi Tabel (MySQL 8)

### 4.1 Daftar Tabel Utama
1. **`roles`**: `id`, `code` (UNIQUE), `name`, `description`, `is_system`, `created_at`, `updated_at`
2. **`permissions`**: `id`, `module`, `action`, `code` (UNIQUE), `description`
3. **`role_permissions`**: `role_id` (FK), `permission_id` (FK) — PK komposit `(role_id, permission_id)`
4. **`users`**: `id`, `role_id` (FK), `name`, `email` (UNIQUE), `username` (UNIQUE), `password_hash`, `is_active`, `failed_login_attempts`, `locked_until`, `last_login_at`, `created_at`, `updated_at`
5. **`refresh_tokens`**: `id`, `user_id` (FK), `token_hash` (UNIQUE), `expires_at`, `revoked_at`, `ip_address`, `user_agent`, `created_at`
6. **`departments`**: `id`, `code` (UNIQUE), `name`, `parent_id` (self-FK nullable), `description`, `is_active`, `created_at`, `updated_at`
7. **`positions`**: `id`, `department_id` (FK nullable), `code` (UNIQUE), `title`, `level`, `min_salary`, `max_salary`, `is_active`, `created_at`, `updated_at`
8. **`shifts`**: `id`, `code` (UNIQUE), `name`, `start_time`, `end_time`, `grace_minutes`, `break_minutes`, `is_default`, `created_at`, `updated_at`
9. **`employees`**: `id`, `user_id` (FK nullable UNIQUE), `employee_code` (UNIQUE), `full_name`, `email` (UNIQUE), `phone`, `national_id_enc`, `npwp_enc`, `bank_name`, `bank_account_enc`, `department_id` (FK), `position_id` (FK), `shift_id` (FK), `manager_id` (self-FK nullable), `employment_type`, `employment_status`, `ptkp_status`, `join_date`, `resign_date`, `base_salary`, `address`, `created_at`, `updated_at`
10. **`salary_components`**: `id`, `code` (UNIQUE), `name`, `type` (`earning`/`deduction`), `calculation_type` (`fixed`/`percentage_of_base`), `default_amount`, `is_taxable`, `is_default`, `is_active`, `created_at`, `updated_at`
11. **`employee_salary_components`**: `id`, `employee_id` (FK), `component_id` (FK), `amount`, `effective_date`, `is_active`, `created_at`, `updated_at`
12. **`attendance_records`**: `id`, `employee_id` (FK), `shift_id` (FK), `attendance_date`, `clock_in`, `clock_out`, `status` (`present`/`late`/`absent`/`leave`/`holiday`/`remote`), `late_minutes`, `work_minutes`, `overtime_minutes`, `notes`, `created_at`, `updated_at` — UNIQUE `(employee_id, attendance_date)`
13. **`leave_types`**: `id`, `code` (UNIQUE), `name`, `default_quota_days`, `is_paid`, `requires_approval`, `is_active`
14. **`employee_leave_balances`**: `id`, `employee_id` (FK), `leave_type_id` (FK), `year`, `quota_days`, `used_days` — UNIQUE `(employee_id, leave_type_id, year)`
15. **`leave_requests`**: `id`, `employee_id` (FK), `leave_type_id` (FK), `start_date`, `end_date`, `total_days`, `reason`, `status` (`pending`/`approved`/`rejected`/`cancelled`), `approved_by` (FK users nullable), `approved_at`, `rejection_reason`, `created_at`, `updated_at`
16. **`overtime_requests`**: `id`, `employee_id` (FK), `overtime_date`, `start_time`, `end_time`, `hours`, `multiplier`, `reason`, `status` (`pending`/`approved`/`rejected`), `approved_by` (FK users nullable), `approved_at`, `rejection_reason`, `created_at`, `updated_at`
17. **`payroll_periods`**: `id`, `period_code` (UNIQUE, mis. `2026-12`), `name`, `start_date`, `end_date`, `pay_date`, `status` (`draft`/`calculated`/`approved`/`paid`), `total_employees`, `total_gross`, `total_deductions`, `total_net`, `approved_by` (FK users nullable), `approved_at`, `paid_at`, `created_by` (FK users), `created_at`, `updated_at`
18. **`payroll_runs`**: `id`, `period_id` (FK), `employee_id` (FK), `base_salary`, `total_allowances`, `overtime_pay`, `gross_salary`, `bpjs_employee`, `tax_pph21`, `other_deductions`, `total_deductions`, `net_salary`, `present_days`, `late_count`, `absent_days`, `leave_days`, `overtime_hours`, `status` (`draft`/`approved`/`paid`), `notes`, `created_at`, `updated_at` — UNIQUE `(period_id, employee_id)`
19. **`payroll_items`**: `id`, `payroll_run_id` (FK), `component_id` (FK nullable), `item_code`, `item_name`, `item_type` (`earning`/`deduction`), `amount`, `notes`
20. **`audit_logs`**: `id`, `user_id` (FK nullable), `user_email`, `module`, `action`, `entity_type`, `entity_id`, `description`, `old_values` (JSON), `new_values` (JSON), `ip_address`, `user_agent`, `created_at`

### 4.2 Relasi Utama
- `roles` 1 — N `role_permissions` N — 1 `permissions`
- `roles` 1 — N `users` 1 — 0..1 `employees`
- `departments` 1 — N `positions` & 1 — N `employees` (plus self-reference `parent_id`)
- `shifts` 1 — N `employees` & 1 — N `attendance_records`
- `employees` 1 — N `employee_salary_components` N — 1 `salary_components`
- `employees` 1 — N `attendance_records`, `leave_requests`, `overtime_requests`, `employee_leave_balances`
- `payroll_periods` 1 — N `payroll_runs` 1 — N `payroll_items`

---

## 5. Daftar API Endpoint (`/api/v1`)

Seluruh endpoint mengembalikan format seragam:
```json
{
  "success": true,
  "message": "OK",
  "data": {},
  "meta": { "page": 1, "per_page": 10, "total": 100, "last_page": 10 },
  "errors": null
}
```
Parameter list standar: `?page=1&per_page=10&search=...&sort_by=...&sort_dir=asc|desc&<filter>=...`

- **Auth**: `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout`, `GET /auth/me`, `PUT /auth/password`
- **Dashboard**: `GET /dashboard/summary`
- **Users**: `GET /users`, `GET /users/:id`, `POST /users`, `PUT /users/:id`, `DELETE /users/:id`
- **Roles & Permissions**: `GET /roles`, `GET /roles/:id`, `POST /roles`, `PUT /roles/:id`, `DELETE /roles/:id`, `GET /permissions`
- **Departments**: `GET /departments`, `GET /departments/:id`, `POST /departments`, `PUT /departments/:id`, `DELETE /departments/:id`
- **Positions**: `GET /positions`, `GET /positions/:id`, `POST /positions`, `PUT /positions/:id`, `DELETE /positions/:id`
- **Salary Components**: `GET /salary-components`, `GET /salary-components/:id`, `POST /salary-components`, `PUT /salary-components/:id`, `DELETE /salary-components/:id`
- **Employees**: `GET /employees`, `GET /employees/:id`, `POST /employees`, `PUT /employees/:id`, `DELETE /employees/:id`, `GET /employees/:id/salary-components`, `PUT /employees/:id/salary-components`
- **Shifts & Attendance**: `GET /shifts`, `POST /shifts`, `PUT /shifts/:id`, `DELETE /shifts/:id`, `GET /attendance`, `GET /attendance/:id`, `POST /attendance`, `PUT /attendance/:id`, `DELETE /attendance/:id`, `POST /attendance/clock-in`, `POST /attendance/clock-out`
- **Leaves & Types**: `GET /leave-types`, `POST /leave-types`, `PUT /leave-types/:id`, `DELETE /leave-types/:id`, `GET /leaves`, `GET /leaves/balances`, `POST /leaves`, `PUT /leaves/:id`, `POST /leaves/:id/approve`, `POST /leaves/:id/reject`, `DELETE /leaves/:id`
- **Overtime**: `GET /overtime`, `POST /overtime`, `PUT /overtime/:id`, `POST /overtime/:id/approve`, `POST /overtime/:id/reject`, `DELETE /overtime/:id`
- **Payroll**: `GET /payroll/periods`, `GET /payroll/periods/:id`, `POST /payroll/periods`, `PUT /payroll/periods/:id`, `DELETE /payroll/periods/:id`, `POST /payroll/periods/:id/calculate`, `POST /payroll/periods/:id/approve`, `POST /payroll/periods/:id/pay`, `GET /payroll/runs`, `GET /payroll/runs/:id`
- **Audit Logs**: `GET /audit-logs`, `GET /audit-logs/:id`

---

## 6. Matriks Role & Permission (RBAC)

| Role | Hak Akses Utama |
|---|---|
| `super_admin` | Seluruh permission sistem (`*`), termasuk manajemen role, user, audit log, dan payroll approval |
| `hr_manager` | Penuh pada `employees`, `departments`, `positions`, `shifts`, `attendance`, `leaves`, `overtime`, view `payroll`, view `audit_logs` |
| `payroll_officer` | Penuh pada `salary_components` & `payroll` (create period, calculate, mark paid), view `employees`, `attendance`, `overtime` |
| `dept_manager` | View `employees` & `attendance`, approve/reject `leaves` dan `overtime` |
| `employee` | Self-service: `attendance.clock`, view/create `leaves` & `overtime` milik sendiri, view slip gaji (`payroll.view_own`) |

---

## 7. Struktur UI/UX (Frontend Next.js + Tailgrids)

Menggunakan layout panel kiri (Sidebar dinamis berbasis permission), Top Header (pencarian cepat, theme light/dark, notifikasi approval, user dropdown), dan area konten responsif:
- `/login`: Halaman autentikasi dengan akun demo cepat & validasi error.
- `/` (Dashboard): 4 kartu KPI, grafik tren Payroll bulanan (Recharts), distribusi karyawan per departemen, antrean persetujuan cuti/lembur, dan log aktivitas terbaru.
- `/employees`: Direktori karyawan berbasis TanStack Table (search, filter departemen/status/tipe, sort, paginasi server-side) + modal form tambah/ubah + detail profil & komponen gaji karyawan.
- `/organization`: Tab Departemen, Jabatan, dan Komponen Gaji dengan CRUD penuh.
- `/attendance`: Widget Clock-In/Out + manajemen shift & tabel riwayat absensi harian dengan filter rentang tanggal & status.
- `/leaves`: Tab Pengajuan Cuti (dengan saldo cuti), Tab Pengajuan Lembur, dan Tab Jenis Cuti; dilengkapi tombol Approve/Reject dengan alasan penolakan.
- `/payroll`: Daftar periode payroll, wizard buat periode, tombol eksekusi Calculate/Approve/Pay, serta tabel rincian gaji karyawan dan modal Slip Gaji siap cetak.
- `/rbac`: Tab Manajemen Pengguna & Tab Role-Permission Matrix interaktif.
- `/audit-logs`: Tabel log audit dengan filter modul/aksi/tanggal dan modal inspeksi JSON `old_values` vs `new_values`.
- `/profile`: Profil pengguna aktif, peran & permission yang dimiliki, serta ubah kata sandi.
