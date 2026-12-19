<?php declare(strict_types=1);

use Framework\Extensions\Database;
use Framework\Http\ExceptionHandler;
use Framework\Http\RequestLogger;
use Framework\Extensions\SessionHandler;

require_once __DIR__ . '/vendor/autoload.php';

define('ROOT_DIR', __DIR__);

set_error_handler(function(int $severety, string $message, string $file, int $line) {
    if (!(error_reporting() & $severety)) {
        return false;
    }

    throw new ErrorException($message, 0, $severety, $file, $line);
});

set_exception_handler(function (Throwable $exception) {
    ExceptionHandler::boot()->handle($exception);
});

if (PHP_SAPI !== 'cli') {
    register_shutdown_function(static function (): void {
        RequestLogger::boot()->write();
    });

    Database::boot();
    SessionHandler::boot()->start();
}
