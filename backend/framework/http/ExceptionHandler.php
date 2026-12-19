<?php declare(strict_types=1);

namespace Framework\Http;

use Framework\Http\Routing\HttpResponse;
use Framework\Http\Validation\ValidationException;
use Throwable;

final class ExceptionHandler
{
    private static ?self $booted = null;

    public static function boot(): self
    {
        return self::$booted ??= new self();
    }

    public function handle(Throwable $exception): void
    {
        if (PHP_SAPI === 'cli') {
            fwrite(STDERR, sprintf("%s: %s\n", $exception::class, $exception->getMessage()));
            exit(1);
        }

        if ($exception instanceof ValidationException) {
            HttpResponse::json([
                'message' => $exception->getMessage(),
                'errors'  => $exception->errors(),
            ], 422)->send();
            return;
        }

        RequestLogger::boot()->capture($exception);
        http_response_code(500);
    }
}
