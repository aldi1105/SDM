<?php
declare(strict_types=1);

namespace App\Modules\Attendance;

use App\Core\BaseRepository;

final class AttendanceRepository extends BaseRepository
{
    protected string $table = 'attendance_records';

    public function list(array $params, ?int $restrictEmployeeId = null): array
    {
        $where = [];
        $bindings = [];
        if ($restrictEmployeeId !== null) {
            $where[] = 'a.employee_id = :_own_emp_id';
            $bindings[':_own_emp_id'] = $restrictEmployeeId;
        }

        return $this->paginate($params, [
            'select' => 'a.*, e.employee_code, e.full_name, d.name AS department_name, s.name AS shift_name, s.start_time AS shift_start, s.end_time AS shift_end, b.name AS branch_name, b.code AS branch_code',
            'from' => 'attendance_records a
                       INNER JOIN employees e ON e.id = a.employee_id
                       INNER JOIN departments d ON d.id = e.department_id
                       INNER JOIN shifts s ON s.id = a.shift_id
                       LEFT JOIN branches b ON b.id = a.branch_id',
            'searchable' => ['e.full_name', 'e.employee_code', 'a.notes', 'd.name'],
            'filterable' => [
                'employee_id' => 'a.employee_id',
                'department_id' => 'e.department_id',
                'status' => 'a.status',
                'date_from' => 'a.attendance_date',
                'date_to' => 'a.attendance_date',
            ],
            'sortable' => [
                'id' => 'a.id',
                'attendance_date' => 'a.attendance_date',
                'full_name' => 'e.full_name',
                'status' => 'a.status',
                'late_minutes' => 'a.late_minutes',
                'work_minutes' => 'a.work_minutes',
            ],
            'default_sort' => 'a.attendance_date DESC, a.id DESC',
            'where' => $where,
            'bindings' => $bindings,
        ]);
    }

    public function findByEmployeeAndDate(int $employeeId, string $date): ?array
    {
        $stmt = $this->pdo->prepare(
            'SELECT a.*, s.start_time, s.end_time, s.grace_minutes, s.break_minutes, s.name AS shift_name
             FROM attendance_records a
             INNER JOIN shifts s ON s.id = a.shift_id
             WHERE a.employee_id = :emp_id AND a.attendance_date = :dt LIMIT 1'
        );
        $stmt->execute(['emp_id' => $employeeId, 'dt' => $date]);
        $row = $stmt->fetch();
        return $row === false ? null : $row;
    }

    public function getEmployeeShift(int $employeeId): ?array
    {
        $stmt = $this->pdo->prepare(
            'SELECT e.id AS employee_id, e.shift_id, s.start_time, s.end_time, s.grace_minutes, s.break_minutes, s.name AS shift_name
             FROM employees e
             INNER JOIN shifts s ON s.id = e.shift_id
             WHERE e.id = :emp_id LIMIT 1'
        );
        $stmt->execute(['emp_id' => $employeeId]);
        $row = $stmt->fetch();
        return $row === false ? null : $row;
    }

    public function listShifts(array $params): array
    {
        return $this->paginate($params, [
            'select' => '*',
            'from' => 'shifts',
            'searchable' => ['code', 'name'],
            'filterable' => ['is_active' => 'is_active'],
            'sortable' => ['id' => 'id', 'code' => 'code', 'name' => 'name', 'start_time' => 'start_time'],
            'default_sort' => 'id ASC',
        ]);
    }

    public function findShift(int $id): ?array
    {
        $stmt = $this->pdo->prepare('SELECT * FROM shifts WHERE id = :id LIMIT 1');
        $stmt->execute(['id' => $id]);
        $row = $stmt->fetch();
        return $row === false ? null : $row;
    }

    public function insertShift(array $data): int
    {
        $stmt = $this->pdo->prepare(
            'INSERT INTO shifts (code, name, start_time, end_time, grace_minutes, break_minutes, is_default, is_active)
             VALUES (:code, :name, :start_time, :end_time, :grace_minutes, :break_minutes, :is_default, :is_active)'
        );
        $stmt->execute($data);
        return (int) $this->pdo->lastInsertId();
    }

    public function updateShift(int $id, array $data): void
    {
        $data['id'] = $id;
        $stmt = $this->pdo->prepare(
            'UPDATE shifts SET code = :code, name = :name, start_time = :start_time, end_time = :end_time,
             grace_minutes = :grace_minutes, break_minutes = :break_minutes, is_default = :is_default, is_active = :is_active
             WHERE id = :id'
        );
        $stmt->execute($data);
    }

    public function deleteShift(int $id): void
    {
        $stmt = $this->pdo->prepare('DELETE FROM shifts WHERE id = :id');
        $stmt->execute(['id' => $id]);
    }

    public function listBranches(array $params): array
    {
        return $this->paginate($params, [
            'select' => '*',
            'from' => 'branches',
            'searchable' => ['code', 'name', 'address'],
            'filterable' => ['is_active' => 'is_active', 'allow_anywhere' => 'allow_anywhere'],
            'sortable' => ['id' => 'id', 'code' => 'code', 'name' => 'name', 'radius_meters' => 'radius_meters'],
            'default_sort' => 'id ASC',
        ]);
    }

    public function findBranch(int $id): ?array
    {
        $stmt = $this->pdo->prepare('SELECT * FROM branches WHERE id = :id LIMIT 1');
        $stmt->execute(['id' => $id]);
        $row = $stmt->fetch();
        return $row === false ? null : $row;
    }

    public function insertBranch(array $data): int
    {
        $stmt = $this->pdo->prepare(
            'INSERT INTO branches (code, name, address, latitude, longitude, radius_meters, allow_anywhere, is_active)
             VALUES (:code, :name, :address, :latitude, :longitude, :radius_meters, :allow_anywhere, :is_active)'
        );
        $stmt->execute($data);
        return (int) $this->pdo->lastInsertId();
    }

    public function updateBranch(int $id, array $data): void
    {
        $data['id'] = $id;
        $stmt = $this->pdo->prepare(
            'UPDATE branches SET code = :code, name = :name, address = :address, latitude = :latitude, longitude = :longitude,
             radius_meters = :radius_meters, allow_anywhere = :allow_anywhere, is_active = :is_active WHERE id = :id'
        );
        $stmt->execute($data);
    }

    public function deleteBranch(int $id): void
    {
        $stmt = $this->pdo->prepare('DELETE FROM branches WHERE id = :id');
        $stmt->execute(['id' => $id]);
    }
}
