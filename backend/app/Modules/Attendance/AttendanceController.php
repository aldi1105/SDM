<?php
declare(strict_types=1);

namespace App\Modules\Attendance;

use App\Core\AuditLogger;
use App\Core\BaseController;
use App\Core\Exceptions\ConflictException;
use App\Core\Exceptions\ForbiddenException;
use App\Core\Exceptions\NotFoundException;
use App\Core\Exceptions\ValidationException;
use App\Core\Request;
use App\Core\Validator;

final class AttendanceController extends BaseController
{
    private AttendanceRepository $repo;

    public function __construct()
    {
        $this->repo = new AttendanceRepository();
    }

    public function index(Request $request): never
    {
        $params = $this->listParams($request, ['employee_id', 'department_id', 'status', 'date_from', 'date_to']);
        $restrictEmpId = null;
        if (!$request->hasPermission('attendance.view')) {
            $user = $request->user();
            $restrictEmpId = isset($user['employee_id']) ? (int) $user['employee_id'] : -1;
        }
        $this->paginated($this->repo->list($params, $restrictEmpId));
    }

    public function show(Request $request): never
    {
        $id = (int) $request->param('id');
        $row = $this->repo->findById($id);
        if ($row === null) {
            throw new NotFoundException('Data absensi tidak ditemukan');
        }
        if (!$request->hasPermission('attendance.view')) {
            $empId = (int) ($request->user()['employee_id'] ?? 0);
            if ((int) $row['employee_id'] !== $empId) {
                throw new ForbiddenException('Anda hanya dapat melihat absensi milik sendiri');
            }
        }
        $this->ok($row);
    }

    public function today(Request $request): never
    {
        $empId = (int) ($request->user()['employee_id'] ?? 0);
        if ($empId <= 0) {
            $this->ok(['employee_id' => null, 'record' => null, 'shift' => null]);
        }
        $today = date('Y-m-d');
        $record = $this->repo->findByEmployeeAndDate($empId, $today);
        $shift = $this->repo->getEmployeeShift($empId);
        $this->ok([
            'employee_id' => $empId,
            'date' => $today,
            'record' => $record,
            'shift' => $shift,
        ]);
    }

    public function clockIn(Request $request): never
    {
        $empId = (int) ($request->user()['employee_id'] ?? 0);
        if ($empId <= 0) {
            throw new ForbiddenException('Akun Anda belum terhubung ke data karyawan');
        }

        $today = date('Y-m-d');
        if ($this->repo->findByEmployeeAndDate($empId, $today) !== null) {
            throw new ConflictException('Anda sudah melakukan clock-in hari ini');
        }

        $shift = $this->repo->getEmployeeShift($empId);
        if ($shift === null) {
            throw new NotFoundException('Shift karyawan tidak ditemukan');
        }

        $branchId = $request->body('branch_id') ? (int) $request->body('branch_id') : null;
        $lat = $request->body('latitude') !== null && $request->body('latitude') !== '' ? (float) $request->body('latitude') : null;
        $lng = $request->body('longitude') !== null && $request->body('longitude') !== '' ? (float) $request->body('longitude') : null;
        $distanceM = $this->validateBranchGps($branchId, $lat, $lng);

        $now = date('Y-m-d H:i:s');
        $shiftStartTs = strtotime("{$today} {$shift['start_time']}");
        $graceSec = ((int) $shift['grace_minutes']) * 60;
        $nowTs = strtotime($now);

        $lateMinutes = 0;
        $status = $request->body('is_remote') ? 'remote' : 'present';
        if ($nowTs > ($shiftStartTs + $graceSec)) {
            $lateMinutes = (int) floor(($nowTs - $shiftStartTs) / 60);
            if ($status !== 'remote') {
                $status = 'late';
            }
        }

        $id = $this->repo->insert([
            'employee_id' => $empId,
            'shift_id' => (int) $shift['shift_id'],
            'branch_id' => $branchId,
            'attendance_date' => $today,
            'clock_in' => $now,
            'clock_in_lat' => $lat,
            'clock_in_lng' => $lng,
            'clock_in_distance_m' => $distanceM,
            'clock_out' => null,
            'status' => $status,
            'late_minutes' => $lateMinutes,
            'work_minutes' => 0,
            'overtime_minutes' => 0,
            'notes' => $request->body('notes') ?? null,
        ]);

        $created = $this->repo->findById($id);
        AuditLogger::log($request, 'attendance', 'CLOCK_IN', 'Attendance', $id, "Clock-in karyawan #{$empId} pada {$now}", null, $created);
        $this->created($created, 'Clock-in berhasil dicatat');
    }

    public function clockOut(Request $request): never
    {
        $empId = (int) ($request->user()['employee_id'] ?? 0);
        if ($empId <= 0) {
            throw new ForbiddenException('Akun Anda belum terhubung ke data karyawan');
        }

        $today = date('Y-m-d');
        $record = $this->repo->findByEmployeeAndDate($empId, $today);
        if ($record === null || empty($record['clock_in'])) {
            throw new ConflictException('Anda belum melakukan clock-in hari ini');
        }
        if (!empty($record['clock_out'])) {
            throw new ConflictException('Anda sudah melakukan clock-out hari ini');
        }

        $branchId = $request->body('branch_id') ? (int) $request->body('branch_id') : (isset($record['branch_id']) ? (int) $record['branch_id'] : null);
        $lat = $request->body('latitude') !== null && $request->body('latitude') !== '' ? (float) $request->body('latitude') : null;
        $lng = $request->body('longitude') !== null && $request->body('longitude') !== '' ? (float) $request->body('longitude') : null;
        $distanceM = $this->validateBranchGps($branchId, $lat, $lng);

        $now = date('Y-m-d H:i:s');
        $metrics = $this->calculateDurationMetrics($today, (string) $record['clock_in'], $now, $record);

        $this->repo->updateById((int) $record['id'], [
            'clock_out' => $now,
            'clock_out_lat' => $lat,
            'clock_out_lng' => $lng,
            'clock_out_distance_m' => $distanceM,
            'work_minutes' => $metrics['work_minutes'],
            'overtime_minutes' => $metrics['overtime_minutes'],
        ]);

        $updated = $this->repo->findById((int) $record['id']);
        AuditLogger::log($request, 'attendance', 'CLOCK_OUT', 'Attendance', (int) $record['id'], "Clock-out karyawan #{$empId} pada {$now}", $record, $updated);
        $this->ok($updated, 'Clock-out berhasil dicatat');
    }

    public function store(Request $request): never
    {
        $data = Validator::validate($request->body(), [
            'employee_id' => 'required|integer|exists:employees,id',
            'shift_id' => 'nullable|integer|exists:shifts,id',
            'attendance_date' => 'required|date',
            'clock_in' => 'nullable|string',
            'clock_out' => 'nullable|string',
            'status' => 'required|in:present,late,absent,leave,holiday,remote',
            'notes' => 'nullable|string|max:255',
        ]);

        $empId = (int) $data['employee_id'];
        if ($this->repo->findByEmployeeAndDate($empId, $data['attendance_date']) !== null) {
            throw new ConflictException('Absensi karyawan pada tanggal tersebut sudah ada');
        }

        $shiftInfo = $this->repo->getEmployeeShift($empId);
        $shiftId = !empty($data['shift_id']) ? (int) $data['shift_id'] : (int) ($shiftInfo['shift_id'] ?? 1);
        $shift = $this->repo->findShift($shiftId);

        $clockIn = $this->normalizeDateTime($data['attendance_date'], $data['clock_in'] ?? null);
        $clockOut = $this->normalizeDateTime($data['attendance_date'], $data['clock_out'] ?? null);

        $lateMinutes = 0;
        $workMinutes = 0;
        $overtimeMinutes = 0;

        if ($clockIn !== null && $shift !== null) {
            $startTs = strtotime("{$data['attendance_date']} {$shift['start_time']}");
            $inTs = strtotime($clockIn);
            $graceSec = ((int) $shift['grace_minutes']) * 60;
            if ($inTs > ($startTs + $graceSec)) {
                $lateMinutes = (int) floor(($inTs - $startTs) / 60);
            }
        }
        if ($clockIn !== null && $clockOut !== null && $shift !== null) {
            $metrics = $this->calculateDurationMetrics($data['attendance_date'], $clockIn, $clockOut, $shift);
            $workMinutes = $metrics['work_minutes'];
            $overtimeMinutes = $metrics['overtime_minutes'];
        }

        $id = $this->repo->insert([
            'employee_id' => $empId,
            'shift_id' => $shiftId,
            'attendance_date' => $data['attendance_date'],
            'clock_in' => $clockIn,
            'clock_out' => $clockOut,
            'status' => $data['status'],
            'late_minutes' => $lateMinutes,
            'work_minutes' => $workMinutes,
            'overtime_minutes' => $overtimeMinutes,
            'notes' => $data['notes'] ?? null,
        ]);

        $created = $this->repo->findById($id);
        AuditLogger::log($request, 'attendance', 'CREATE', 'Attendance', $id, "Menambahkan absensi karyawan #{$empId} tanggal {$data['attendance_date']}", null, $created);
        $this->created($created, 'Data absensi berhasil ditambahkan');
    }

    public function update(Request $request): never
    {
        $id = (int) $request->param('id');
        $existing = $this->repo->findById($id);
        if ($existing === null) {
            throw new NotFoundException('Data absensi tidak ditemukan');
        }

        $data = Validator::validate($request->body(), [
            'shift_id' => 'nullable|integer|exists:shifts,id',
            'clock_in' => 'nullable|string',
            'clock_out' => 'nullable|string',
            'status' => 'required|in:present,late,absent,leave,holiday,remote',
            'notes' => 'nullable|string|max:255',
        ]);

        $shiftId = !empty($data['shift_id']) ? (int) $data['shift_id'] : (int) $existing['shift_id'];
        $shift = $this->repo->findShift($shiftId);
        $date = (string) $existing['attendance_date'];

        $clockIn = array_key_exists('clock_in', $data) ? $this->normalizeDateTime($date, $data['clock_in']) : $existing['clock_in'];
        $clockOut = array_key_exists('clock_out', $data) ? $this->normalizeDateTime($date, $data['clock_out']) : $existing['clock_out'];

        $lateMinutes = 0;
        $workMinutes = 0;
        $overtimeMinutes = 0;
        if ($clockIn !== null && $shift !== null) {
            $startTs = strtotime("{$date} {$shift['start_time']}");
            $inTs = strtotime($clockIn);
            $graceSec = ((int) $shift['grace_minutes']) * 60;
            if ($inTs > ($startTs + $graceSec)) {
                $lateMinutes = (int) floor(($inTs - $startTs) / 60);
            }
        }
        if ($clockIn !== null && $clockOut !== null && $shift !== null) {
            $metrics = $this->calculateDurationMetrics($date, $clockIn, $clockOut, $shift);
            $workMinutes = $metrics['work_minutes'];
            $overtimeMinutes = $metrics['overtime_minutes'];
        }

        $this->repo->updateById($id, [
            'shift_id' => $shiftId,
            'clock_in' => $clockIn,
            'clock_out' => $clockOut,
            'status' => $data['status'],
            'late_minutes' => $lateMinutes,
            'work_minutes' => $workMinutes,
            'overtime_minutes' => $overtimeMinutes,
            'notes' => $data['notes'] ?? null,
        ]);

        $updated = $this->repo->findById($id);
        AuditLogger::log($request, 'attendance', 'UPDATE', 'Attendance', $id, "Memperbarui absensi #{$id}", $existing, $updated);
        $this->ok($updated, 'Data absensi berhasil diperbarui');
    }

    public function destroy(Request $request): never
    {
        $id = (int) $request->param('id');
        $existing = $this->repo->findById($id);
        if ($existing === null) {
            throw new NotFoundException('Data absensi tidak ditemukan');
        }
        $this->repo->deleteById($id);
        AuditLogger::log($request, 'attendance', 'DELETE', 'Attendance', $id, "Menghapus absensi #{$id}", $existing, null);
        $this->ok(null, 'Data absensi berhasil dihapus');
    }

    public function shifts(Request $request): never
    {
        $params = $this->listParams($request, ['is_active']);
        $this->paginated($this->repo->listShifts($params));
    }

    public function storeShift(Request $request): never
    {
        $data = Validator::validate($request->body(), [
            'code' => 'required|string|min:2|max:30|unique:shifts,code',
            'name' => 'required|string|min:2|max:100',
            'start_time' => 'required|time',
            'end_time' => 'required|time',
            'grace_minutes' => 'required|integer|min:0|max:120',
            'break_minutes' => 'required|integer|min:0|max:180',
            'is_default' => 'nullable|boolean',
            'is_active' => 'nullable|boolean',
        ]);

        $id = $this->repo->insertShift([
            'code' => strtoupper(trim((string) $data['code'])),
            'name' => trim((string) $data['name']),
            'start_time' => $data['start_time'],
            'end_time' => $data['end_time'],
            'grace_minutes' => (int) $data['grace_minutes'],
            'break_minutes' => (int) $data['break_minutes'],
            'is_default' => isset($data['is_default']) ? (int) (bool) $data['is_default'] : 0,
            'is_active' => isset($data['is_active']) ? (int) (bool) $data['is_active'] : 1,
        ]);

        $created = $this->repo->findShift($id);
        AuditLogger::log($request, 'shifts', 'CREATE', 'Shift', $id, "Menambahkan shift {$created['name']}", null, $created);
        $this->created($created, 'Shift berhasil dibuat');
    }

    public function updateShift(Request $request): never
    {
        $id = (int) $request->param('id');
        $existing = $this->repo->findShift($id);
        if ($existing === null) {
            throw new NotFoundException('Shift tidak ditemukan');
        }

        $data = Validator::validate($request->body(), [
            'code' => "required|string|min:2|max:30|unique:shifts,code,{$id}",
            'name' => 'required|string|min:2|max:100',
            'start_time' => 'required|time',
            'end_time' => 'required|time',
            'grace_minutes' => 'required|integer|min:0|max:120',
            'break_minutes' => 'required|integer|min:0|max:180',
            'is_default' => 'nullable|boolean',
            'is_active' => 'nullable|boolean',
        ]);

        $this->repo->updateShift($id, [
            'code' => strtoupper(trim((string) $data['code'])),
            'name' => trim((string) $data['name']),
            'start_time' => $data['start_time'],
            'end_time' => $data['end_time'],
            'grace_minutes' => (int) $data['grace_minutes'],
            'break_minutes' => (int) $data['break_minutes'],
            'is_default' => isset($data['is_default']) ? (int) (bool) $data['is_default'] : (int) $existing['is_default'],
            'is_active' => isset($data['is_active']) ? (int) (bool) $data['is_active'] : (int) $existing['is_active'],
        ]);

        $updated = $this->repo->findShift($id);
        AuditLogger::log($request, 'shifts', 'UPDATE', 'Shift', $id, "Memperbarui shift {$updated['name']}", $existing, $updated);
        $this->ok($updated, 'Shift berhasil diperbarui');
    }

    public function destroyShift(Request $request): never
    {
        $id = (int) $request->param('id');
        $existing = $this->repo->findShift($id);
        if ($existing === null) {
            throw new NotFoundException('Shift tidak ditemukan');
        }
        $this->repo->deleteShift($id);
        AuditLogger::log($request, 'shifts', 'DELETE', 'Shift', $id, "Menghapus shift {$existing['name']}", $existing, null);
        $this->ok(null, 'Shift berhasil dihapus');
    }

    public function branches(Request $request): never
    {
        $params = $this->listParams($request, ['is_active', 'allow_anywhere']);
        $this->paginated($this->repo->listBranches($params));
    }

    public function storeBranch(Request $request): never
    {
        $data = Validator::validate($request->body(), [
            'code' => 'required|string|min:2|max:30|unique:branches,code',
            'name' => 'required|string|min:2|max:120',
            'address' => 'nullable|string|max:255',
            'latitude' => 'required|numeric|min:-90|max:90',
            'longitude' => 'required|numeric|min:-180|max:180',
            'radius_meters' => 'required|integer|min:0|max:50000',
            'allow_anywhere' => 'nullable|boolean',
            'is_active' => 'nullable|boolean',
        ]);

        $id = $this->repo->insertBranch([
            'code' => strtoupper(trim((string) $data['code'])),
            'name' => trim((string) $data['name']),
            'address' => $data['address'] ?? null,
            'latitude' => (float) $data['latitude'],
            'longitude' => (float) $data['longitude'],
            'radius_meters' => (int) $data['radius_meters'],
            'allow_anywhere' => isset($data['allow_anywhere']) ? (int) (bool) $data['allow_anywhere'] : 0,
            'is_active' => isset($data['is_active']) ? (int) (bool) $data['is_active'] : 1,
        ]);

        $created = $this->repo->findBranch($id);
        AuditLogger::log($request, 'branches', 'CREATE', 'Branch', $id, "Menambah cabang GPS {$created['name']}", null, $created);
        $this->created($created, 'Cabang berhasil dibuat');
    }

    public function updateBranch(Request $request): never
    {
        $id = (int) $request->param('id');
        $existing = $this->repo->findBranch($id);
        if ($existing === null) {
            throw new NotFoundException('Cabang tidak ditemukan');
        }

        $data = Validator::validate($request->body(), [
            'code' => "required|string|min:2|max:30|unique:branches,code,{$id}",
            'name' => 'required|string|min:2|max:120',
            'address' => 'nullable|string|max:255',
            'latitude' => 'required|numeric|min:-90|max:90',
            'longitude' => 'required|numeric|min:-180|max:180',
            'radius_meters' => 'required|integer|min:0|max:50000',
            'allow_anywhere' => 'nullable|boolean',
            'is_active' => 'nullable|boolean',
        ]);

        $this->repo->updateBranch($id, [
            'code' => strtoupper(trim((string) $data['code'])),
            'name' => trim((string) $data['name']),
            'address' => $data['address'] ?? null,
            'latitude' => (float) $data['latitude'],
            'longitude' => (float) $data['longitude'],
            'radius_meters' => (int) $data['radius_meters'],
            'allow_anywhere' => isset($data['allow_anywhere']) ? (int) (bool) $data['allow_anywhere'] : (int) $existing['allow_anywhere'],
            'is_active' => isset($data['is_active']) ? (int) (bool) $data['is_active'] : (int) $existing['is_active'],
        ]);

        $updated = $this->repo->findBranch($id);
        AuditLogger::log($request, 'branches', 'UPDATE', 'Branch', $id, "Memperbarui cabang GPS {$updated['name']}", $existing, $updated);
        $this->ok($updated, 'Cabang berhasil diperbarui');
    }

    public function destroyBranch(Request $request): never
    {
        $id = (int) $request->param('id');
        $existing = $this->repo->findBranch($id);
        if ($existing === null) {
            throw new NotFoundException('Cabang tidak ditemukan');
        }
        $this->repo->deleteBranch($id);
        AuditLogger::log($request, 'branches', 'DELETE', 'Branch', $id, "Menghapus cabang GPS {$existing['name']}", $existing, null);
        $this->ok(null, 'Cabang berhasil dihapus');
    }

    private function validateBranchGps(?int $branchId, ?float $lat, ?float $lng): ?int
    {
        if ($branchId === null) {
            return null;
        }
        $branch = $this->repo->findBranch($branchId);
        if ($branch === null || (int) $branch['is_active'] !== 1) {
            throw new NotFoundException('Cabang absensi tidak ditemukan atau tidak aktif');
        }
        if ((int) $branch['allow_anywhere'] === 1) {
            return null;
        }
        if ($lat === null || $lng === null) {
            throw new ValidationException(['gps' => ['Lokasi GPS wajib diaktifkan untuk absen di cabang ' . $branch['name']]]);
        }

        $distance = $this->haversineMeters($lat, $lng, (float) $branch['latitude'], (float) $branch['longitude']);
        $maxRadius = (int) $branch['radius_meters'];
        if ($distance > $maxRadius) {
            throw new ValidationException([
                'gps' => ["Lokasi Anda berada {$distance} m dari {$branch['name']} (maksimal radius {$maxRadius} m)."],
            ]);
        }
        return $distance;
    }

    private function haversineMeters(float $lat1, float $lon1, float $lat2, float $lon2): int
    {
        $earthRadius = 6371000.0;
        $dLat = deg2rad($lat2 - $lat1);
        $dLon = deg2rad($lon2 - $lon1);
        $a = sin($dLat / 2) * sin($dLat / 2) +
            cos(deg2rad($lat1)) * cos(deg2rad($lat2)) *
            sin($dLon / 2) * sin($dLon / 2);
        $c = 2 * atan2(sqrt($a), sqrt(1 - $a));
        return (int) round($earthRadius * $c);
    }

    private function normalizeDateTime(string $date, ?string $value): ?string
    {
        if ($value === null || trim($value) === '') {
            return null;
        }
        $v = trim($value);
        if (preg_match('/^\d{2}:\d{2}(:\d{2})?$/', $v)) {
            return strlen($v) === 5 ? "{$date} {$v}:00" : "{$date} {$v}";
        }
        return date('Y-m-d H:i:s', strtotime($v));
    }

    private function calculateDurationMetrics(string $date, string $clockIn, string $clockOut, array $shift): array
    {
        $inTs = strtotime($clockIn);
        $outTs = strtotime($clockOut);
        if ($outTs <= $inTs) {
            return ['work_minutes' => 0, 'overtime_minutes' => 0];
        }

        $grossMin = (int) floor(($outTs - $inTs) / 60);
        $breakMin = $grossMin > 240 ? (int) ($shift['break_minutes'] ?? 60) : 0;
        $workMinutes = max(0, $grossMin - $breakMin);

        $shiftEndTs = strtotime("{$date} {$shift['end_time']}");
        $overtimeMinutes = $outTs > $shiftEndTs ? (int) floor(($outTs - $shiftEndTs) / 60) : 0;

        return [
            'work_minutes' => $workMinutes,
            'overtime_minutes' => $overtimeMinutes,
        ];
    }
}
