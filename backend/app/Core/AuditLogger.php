<?php
declare(strict_types=1);

namespace App\Core;

use Throwable;

final class AuditLogger
{
    private const REDACT_KEYS = [
        'password',
        'password_hash',
        'current_password',
        'new_password',
        'token',
        'refresh_token',
        'access_token',
        'token_hash',
        'national_id_enc',
        'npwp_enc',
        'bank_account_enc',
    ];

    public static function log(
        Request $request,
        string $module,
        string $action,
        string $entityType,
        string|int|null $entityId,
        string $description,
        ?array $oldValues = null,
        ?array $newValues = null,
        ?array $overrideUser = null
    ): void {
        try {
            $pdo = Database::connection();
            $user = $overrideUser ?? $request->user();
            $userId = isset($user['id']) ? (int) $user['id'] : null;
            $userEmail = $user['email'] ?? ($newValues['email'] ?? null);

            $stmt = $pdo->prepare(
                'INSERT INTO audit_logs (user_id, user_email, module, action, entity_type, entity_id, description, old_values, new_values, ip_address, user_agent)
                 VALUES (:user_id, :user_email, :module, :action, :entity_type, :entity_id, :description, :old_values, :new_values, :ip_address, :user_agent)'
            );

            $stmt->execute([
                'user_id' => $userId,
                'user_email' => $userEmail,
                'module' => $module,
                'action' => strtoupper($action),
                'entity_type' => $entityType,
                'entity_id' => $entityId !== null ? (string) $entityId : null,
                'description' => mb_substr($description, 0, 255),
                'old_values' => $oldValues !== null ? json_encode(self::redact($oldValues), JSON_UNESCAPED_UNICODE) : null,
                'new_values' => $newValues !== null ? json_encode(self::redact($newValues), JSON_UNESCAPED_UNICODE) : null,
                'ip_address' => $request->ip(),
                'user_agent' => $request->userAgent(),
            ]);
        } catch (Throwable) {
            // Audit log failures should not silently crash read paths, though in production this would go to stderr.
        }
    }

    private static function redact(array $data): array
    {
        $clean = [];
        foreach ($data as $key => $value) {
            if (in_array(strtolower((string) $key), self::REDACT_KEYS, true)) {
                $clean[$key] = '[REDACTED]';
            } elseif (is_array($value)) {
                $clean[$key] = self::redact($value);
            } else {
                $clean[$key] = $value;
            }
        }
        return $clean;
    }
}
