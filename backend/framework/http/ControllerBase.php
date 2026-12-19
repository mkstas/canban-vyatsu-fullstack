<?php declare(strict_types=1);

namespace Framework\Http;

use Framework\Http\Routing\HttpResponse;

abstract class ControllerBase
{
    protected function json(mixed $data, int $status = 200): HttpResponse
    {
        return HttpResponse::json($data, $status);
    }
}
