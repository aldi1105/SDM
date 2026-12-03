<?php
declare(strict_types=1);

namespace App\Core\Exceptions;

class NotFoundException extends HttpException
{
    public function __construct(string $message = 'Data tidak ditemukan')
    {
        parent::__construct($message, 404);
    }
}
