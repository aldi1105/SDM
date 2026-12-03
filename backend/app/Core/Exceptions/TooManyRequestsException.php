<?php
declare(strict_types=1);

namespace App\Core\Exceptions;

class TooManyRequestsException extends HttpException
{
    public function __construct(string $message = 'Terlalu banyak permintaan, silakan coba lagi nanti')
    {
        parent::__construct($message, 429);
    }
}
