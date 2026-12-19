<?php declare(strict_types=1);

use Framework\Http\Routing\HttpRequest;
use Framework\Http\Routing\Router;

require_once __DIR__ . '/../bootstrap.php';

$router = new Router();

require __DIR__ . '/../framework/routes/web.php';

$router->dispatch(HttpRequest::capture())->send();
