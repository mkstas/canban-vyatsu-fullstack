<?php declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

$checks = [
    'php' => 'ok',
];

echo json_encode([
    'status' => 200,
    'checks' => $checks,
], JSON_UNESCAPED_UNICODE);
