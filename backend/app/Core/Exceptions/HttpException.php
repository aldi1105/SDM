<?php
declare(strict_types=1);

namespace App\Core\Exceptions;

use RuntimeException;

class HttpException extends RuntimeException
{
    public int $statusCode;
    public mixed $errors;

    public function __construct(string $message, int $statusCode = 400, mixed $errors = null)
    {
        parent::__construct($message, $statusCode);
        $this->statusCode = $statusCode;
        $this->errors = $errors;
    }
}
