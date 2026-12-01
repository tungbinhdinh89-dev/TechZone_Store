<?php

declare(strict_types=1);

namespace App\Core;

final class ApiException extends \RuntimeException
{
    public function __construct(string $message, public readonly int $status = 422, public readonly array $errors = [], public readonly string $errorCode = '')
    {
        parent::__construct($message);
    }
}
