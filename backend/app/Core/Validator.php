<?php
declare(strict_types=1);

namespace App\Core;

use App\Core\Exceptions\ValidationException;
use PDO;

final class Validator
{
    private array $data;
    private array $errors = [];
    private PDO $pdo;

    public function __construct(array $data, ?PDO $pdo = null)
    {
        $this->data = $data;
        $this->pdo = $pdo ?? Database::connection();
    }

    public static function validate(array $data, array $rules, ?PDO $pdo = null): array
    {
        $validator = new self($data, $pdo);
        $validator->check($rules);
        return $validator->validated(array_keys($rules));
    }

    public function check(array $rules): void
    {
        foreach ($rules as $field => $ruleSpec) {
            $ruleList = is_string($ruleSpec) ? explode('|', $ruleSpec) : $ruleSpec;
            $hasNullable = in_array('nullable', $ruleList, true);
            $value = $this->data[$field] ?? null;

            $isEmpty = $value === null || $value === '' || $value === [];
            if ($hasNullable && $isEmpty) {
                continue;
            }

            foreach ($ruleList as $rule) {
                if ($rule === 'nullable') {
                    continue;
                }
                $this->applyRule((string) $field, $value, (string) $rule);
            }
        }

        if ($this->errors !== []) {
            throw new ValidationException($this->errors);
        }
    }

    public function validated(array $fields): array
    {
        $out = [];
        foreach ($fields as $field) {
            if (array_key_exists($field, $this->data)) {
                $out[$field] = $this->data[$field];
            }
        }
        return $out;
    }

    private function applyRule(string $field, mixed $value, string $rule): void
    {
        [$name, $param] = array_pad(explode(':', $rule, 2), 2, null);

        switch ($name) {
            case 'required':
                if ($value === null || $value === '' || $value === []) {
                    $this->addError($field, "Field {$field} wajib diisi");
                }
                break;

            case 'string':
                if (!is_string($value)) {
                    $this->addError($field, "Field {$field} harus berupa teks");
                }
                break;

            case 'email':
                if (!is_string($value) || filter_var($value, FILTER_VALIDATE_EMAIL) === false) {
                    $this->addError($field, "Format email pada {$field} tidak valid");
                }
                break;

            case 'numeric':
                if (!is_numeric($value)) {
                    $this->addError($field, "Field {$field} harus berupa angka");
                }
                break;

            case 'integer':
                if (filter_var($value, FILTER_VALIDATE_INT) === false) {
                    $this->addError($field, "Field {$field} harus berupa bilangan bulat");
                }
                break;

            case 'boolean':
                if (!is_bool($value) && !in_array($value, [0, 1, '0', '1', true, false], true)) {
                    $this->addError($field, "Field {$field} harus berupa boolean");
                }
                break;

            case 'array':
                if (!is_array($value)) {
                    $this->addError($field, "Field {$field} harus berupa array");
                }
                break;

            case 'min':
                $min = (float) $param;
                if (is_numeric($value) && !is_string($value)) {
                    if ((float) $value < $min) {
                        $this->addError($field, "Field {$field} minimal bernilai {$min}");
                    }
                } elseif (is_string($value) && mb_strlen($value) < (int) $min) {
                    $this->addError($field, "Field {$field} minimal {$min} karakter");
                }
                break;

            case 'max':
                $max = (float) $param;
                if (is_numeric($value) && !is_string($value)) {
                    if ((float) $value > $max) {
                        $this->addError($field, "Field {$field} maksimal bernilai {$max}");
                    }
                } elseif (is_string($value) && mb_strlen($value) > (int) $max) {
                    $this->addError($field, "Field {$field} maksimal {$max} karakter");
                }
                break;

            case 'in':
                $allowed = array_map('trim', explode(',', (string) $param));
                if (!in_array((string) $value, $allowed, true)) {
                    $this->addError($field, "Nilai {$field} harus salah satu dari: " . implode(', ', $allowed));
                }
                break;

            case 'date':
                if (!is_string($value) || !preg_match('/^\d{4}-\d{2}-\d{2}$/', $value)) {
                    $this->addError($field, "Field {$field} harus berformat tanggal YYYY-MM-DD");
                    break;
                }
                [$y, $m, $d] = array_map('intval', explode('-', $value));
                if (!checkdate($m, $d, $y)) {
                    $this->addError($field, "Tanggal pada {$field} tidak valid");
                }
                break;

            case 'time':
                if (!is_string($value) || !preg_match('/^\d{2}:\d{2}(:\d{2})?$/', $value)) {
                    $this->addError($field, "Field {$field} harus berformat waktu HH:MM atau HH:MM:SS");
                }
                break;

            case 'unique':
                // unique:table,column,exceptId
                $parts = explode(',', (string) $param);
                $table = preg_replace('/[^a-zA-Z0-9_]/', '', $parts[0] ?? '');
                $column = preg_replace('/[^a-zA-Z0-9_]/', '', $parts[1] ?? $field);
                $exceptId = isset($parts[2]) && $parts[2] !== '' ? (int) $parts[2] : null;
                $sql = "SELECT COUNT(*) FROM `{$table}` WHERE `{$column}` = :val";
                $bindings = ['val' => $value];
                if ($exceptId !== null) {
                    $sql .= ' AND id != :except_id';
                    $bindings['except_id'] = $exceptId;
                }
                $stmt = $this->pdo->prepare($sql);
                $stmt->execute($bindings);
                if ((int) $stmt->fetchColumn() > 0) {
                    $this->addError($field, "Nilai {$field} sudah digunakan");
                }
                break;

            case 'exists':
                // exists:table,column
                $parts = explode(',', (string) $param);
                $table = preg_replace('/[^a-zA-Z0-9_]/', '', $parts[0] ?? '');
                $column = preg_replace('/[^a-zA-Z0-9_]/', '', $parts[1] ?? 'id');
                $stmt = $this->pdo->prepare("SELECT COUNT(*) FROM `{$table}` WHERE `{$column}` = :val");
                $stmt->execute(['val' => $value]);
                if ((int) $stmt->fetchColumn() === 0) {
                    $this->addError($field, "Referensi {$field} tidak ditemukan");
                }
                break;
        }
    }

    private function addError(string $field, string $message): void
    {
        $this->errors[$field][] = $message;
    }
}
