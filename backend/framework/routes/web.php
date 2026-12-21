<?php declare(strict_types=1);

use Framework\Http\Controllers\AuthController;
use Framework\Http\Controllers\BoardController;
use Framework\Http\Controllers\CardController;
use Framework\Http\Controllers\ColumnController;
use Framework\Http\Controllers\HomeController;
use Framework\Http\Controllers\UserController;
use Framework\Http\Controllers\WeatherController;

$router->get('/', [HomeController::class, 'index']);

$router->post('/auth/register', [AuthController::class, 'register']);
$router->post('/auth/login', [AuthController::class, 'login']);
$router->post('/auth/logout', [AuthController::class, 'logout']);

$router->get('/users/me', [UserController::class, 'me']);
$router->get('/weather', [WeatherController::class, 'index']);

$router->get('/boards', [BoardController::class, 'index']);
$router->post('/boards', [BoardController::class, 'store']);
$router->get('/boards/{id}', [BoardController::class, 'show']);
$router->patch('/boards/{id}', [BoardController::class, 'update']);
$router->delete('/boards/{id}', [BoardController::class, 'destroy']);

$router->get('/boards/{boardId}/columns', [ColumnController::class, 'index']);
$router->post('/boards/{boardId}/columns', [ColumnController::class, 'store']);
$router->get('/boards/{boardId}/columns/{id}', [ColumnController::class, 'show']);
$router->patch('/boards/{boardId}/columns/{id}', [ColumnController::class, 'update']);
$router->delete('/boards/{boardId}/columns/{id}', [ColumnController::class, 'destroy']);

$router->get('/boards/{boardId}/cards', [CardController::class, 'index']);
$router->post('/boards/{boardId}/cards', [CardController::class, 'store']);
$router->get('/boards/{boardId}/cards/{id}', [CardController::class, 'show']);
$router->patch('/boards/{boardId}/cards/{id}', [CardController::class, 'update']);
$router->delete('/boards/{boardId}/cards/{id}', [CardController::class, 'destroy']);
