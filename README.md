# SDM Pro — Sistem Informasi HR & Payroll Modular

Aplikasi HRIS & Payroll terpisah berbasis **Native PHP 8.2 PDO REST API** (`backend/`) dan **Next.js 16 + Tailgrids UI** (`frontend/`), dilengkapi autentikasi JWT + Refresh Token, RBAC granular, enkripsi PII (AES-256-GCM), kalkulasi payroll otomatis (BPJS & PPh21), dan Audit Log.

Dokumentasi desain lengkap tersedia di [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

## Prasyarat
- PHP 8.2+ (dengan ekstensi `pdo_mysql`, `openssl`, `json`, `mbstring`)
- MySQL 8.0+
- Node.js 20+ & npm

## 1. Setup Database & Seeding
Jalankan migrasi dan data awal ke MySQL (`sdm_hr_payroll`):
```powershell
cd c:\laragon\www\sdm
php backend\database\migrate.php --fresh
```

## 2. Menjalankan Backend API (Native PHP PDO)
```powershell
cd c:\laragon\www\sdm\backend
php -S 127.0.0.1:8080 -t public
```
Health check: `http://127.0.0.1:8080/api/v1/health`

Menjalankan automated smoke test backend:
```powershell
php backend\tests\api_smoke_test.php http://127.0.0.1:8080/api/v1
```

## 3. Menjalankan Frontend (Next.js)
Pastikan `frontend/.env.local` mengarah ke `NEXT_PUBLIC_API_URL=http://127.0.0.1:8080/api/v1`, lalu:
```powershell
cd c:\laragon\www\sdm\frontend
npm install
npm run dev
```
Buka `http://localhost:3000`.

## Akun Demo (Password: `Admin123!`)
- **Super Admin**: `admin@sdmpro.id`
- **HR Manager**: `hr@sdmpro.id`
- **Payroll Officer**: `payroll@sdmpro.id`
- **Department Manager**: `manager@sdmpro.id`
- **Employee**: `ayu@sdmpro.id`
