<?php declare(strict_types=1);

use Framework\Http\Controllers\HomeController;

$router->get('/', [HomeController::class, 'index']);
