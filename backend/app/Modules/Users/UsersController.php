<?php
declare(strict_types=1);

namespace App\Modules\Users;

use App\Core\AuditLogger;
use App\Core\BaseController;
use App\Core\Exceptions\ConflictException;
use App\Core\Exceptions\NotFoundException;
use App\Core\Request;
use App\Core\Validator;

final class UsersController extends BaseController
{
    private UsersRepository $repo;

    public function __construct()
    {
        $this->repo = new UsersRepository();
    }

    public function index(Request $request): never
    {
        $params = $this->listParams($request, ['role_id', 'is_active']);
        $this->paginated($this->repo->list($params));
    }

    public function show(Request $request): never
    {
        $id = (int) $request->param('id');
        $user = $this->repo->findDetail($id);
        if ($user === null) {
            throw new NotFoundException('Pengguna tidak ditemukan');
        }
        $this->ok($user);
    }

    public function store(Request $request): never
    {
        $data = Validator::validate($request->body(), [
            'role_id' => 'required|integer|exists:roles,id',
            'name' => 'required|string|min:2|max:120',
            'email' => 'required|email|unique:users,email',
            'username' => 'required|string|min:3|max:80|unique:users,username',
            'password' => 'required|string|min:8',
            'is_active' => 'nullable|boolean',
        ]);

        $id = $this->repo->insert([
            'role_id' => (int) $data['role_id'],
            'name' => trim((string) $data['name']),
            'email' => strtolower(trim((string) $data['email'])),
            'username' => trim((string) $data['username']),
            'password_hash' => password_hash((string) $data['password'], PASSWORD_BCRYPT),
            'is_active' => isset($data['is_active']) ? (int) (bool) $data['is_active'] : 1,
        ]);

        $created = $this->repo->findDetail($id);
        AuditLogger::log($request, 'users', 'CREATE', 'User', $id, "Membuat akun pengguna {$created['email']}", null, $created);
        $this->created($created, 'Pengguna berhasil ditambahkan');
    }

    public function update(Request $request): never
    {
        $id = (int) $request->param('id');
        $existing = $this->repo->findDetail($id);
        if ($existing === null) {
            throw new NotFoundException('Pengguna tidak ditemukan');
        }

        $data = Validator::validate($request->body(), [
            'role_id' => 'required|integer|exists:roles,id',
            'name' => 'required|string|min:2|max:120',
            'email' => "required|email|unique:users,email,{$id}",
            'username' => "required|string|min:3|max:80|unique:users,username,{$id}",
            'password' => 'nullable|string|min:8',
            'is_active' => 'nullable|boolean',
        ]);

        $payload = [
            'role_id' => (int) $data['role_id'],
            'name' => trim((string) $data['name']),
            'email' => strtolower(trim((string) $data['email'])),
            'username' => trim((string) $data['username']),
            'is_active' => isset($data['is_active']) ? (int) (bool) $data['is_active'] : (int) $existing['is_active'],
        ];

        if (!empty($data['password'])) {
            $payload['password_hash'] = password_hash((string) $data['password'], PASSWORD_BCRYPT);
        }

        $this->repo->updateById($id, $payload);
        $updated = $this->repo->findDetail($id);
        AuditLogger::log($request, 'users', 'UPDATE', 'User', $id, "Memperbarui pengguna {$updated['email']}", $existing, $updated);
        $this->ok($updated, 'Pengguna berhasil diperbarui');
    }

    public function destroy(Request $request): never
    {
        $id = (int) $request->param('id');
        if ($id === $request->userId()) {
            throw new ConflictException('Tidak dapat menghapus akun yang sedang digunakan');
        }

        $existing = $this->repo->findDetail($id);
        if ($existing === null) {
            throw new NotFoundException('Pengguna tidak ditemukan');
        }

        $this->repo->deleteById($id);
        AuditLogger::log($request, 'users', 'DELETE', 'User', $id, "Menghapus pengguna {$existing['email']}", $existing, null);
        $this->ok(null, 'Pengguna berhasil dihapus');
    }
}
