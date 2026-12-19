<?php declare(strict_types=1);

use Framework\Http\Controllers\AuthController;
use Framework\Http\Controllers\UserController;

$router->post('/auth/register', [AuthController::class, 'register']);
$router->post('/auth/login', [AuthController::class, 'login']);
$router->post('/auth/logout', [AuthController::class, 'logout']);

$router->get('/users/me', [UserController::class, 'me']);
