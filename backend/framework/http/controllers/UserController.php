<?php declare(strict_types=1);

namespace Framework\Http\Controllers;

use Framework\Extensions\SessionHandler;
use Framework\Http\ControllerBase;
use Framework\Http\Routing\HttpRequest;
use Framework\Http\Routing\HttpResponse;

final class UserController extends ControllerBase
{
    public function me(HttpRequest $request): HttpResponse
    {
        $session = SessionHandler::boot()->current;
        $user = $session?->user;

        if ($user === null) {
            return $this->json(['message' => 'Unauthenticated.'], 401);
        }

        return $this->json([
            'user' => [
                'id'    => (int) $user->user_id,
                'email' => $user->email,
                'name'  => $user->name,
            ],
        ]);
    }
}
