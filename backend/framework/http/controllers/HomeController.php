<?php declare(strict_types=1);

namespace Framework\Http\Controllers;

use Framework\Http\ControllerBase;
use Framework\Http\Routing\HttpRequest;
use Framework\Http\Routing\HttpResponse;

final class HomeController extends ControllerBase
{
    public function index(HttpRequest $request): HttpResponse
    {
        return $this->json('home');
    }
}
