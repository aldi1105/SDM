<?php
declare(strict_types=1);

namespace App\Core\Exceptions;

class ConflictException extends HttpException
{
    public function __construct(string $message = 'Terjadi konflik data')
    {
        parent::__construct($message, 409);
    }
}
