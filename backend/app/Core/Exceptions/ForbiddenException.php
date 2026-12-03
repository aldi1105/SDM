<?php
declare(strict_types=1);

namespace App\Core\Exceptions;

class ForbiddenException extends HttpException
{
    public function __construct(string $message = 'Anda tidak memiliki izin untuk mengakses sumber daya ini')
    {
        parent::__construct($message, 403);
    }
}
