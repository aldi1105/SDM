<?php
declare(strict_types=1);

namespace App\Middleware;

use App\Core\Exceptions\ForbiddenException;
use App\Core\Request;

final class PermissionMiddleware
{
    /** @var array<int, string> */
    private array $requiredAny;

    public function __construct(string|array $permissions)
    {
        $this->requiredAny = is_array($permissions) ? $permissions : [$permissions];
    }

    public static function require(string|array $permissions): array
    {
        return [new AuthMiddleware(), new self($permissions)];
    }

    public static function authOnly(): array
    {
        return [new AuthMiddleware()];
    }

    public function handle(Request $request): void
    {
        foreach ($this->requiredAny as $perm) {
            if ($request->hasPermission($perm)) {
                return;
            }
        }
        throw new ForbiddenException('Anda tidak memiliki izin: ' . implode(' atau ', $this->requiredAny));
    }
}
