<?php
declare(strict_types=1);

namespace App\Core\Exceptions;

class UnauthorizedException extends HttpException
{
    public function __construct(string $message = 'Autentikasi diperlukan atau token tidak valid')
    {
        parent::__construct($message, 401);
    }
}
