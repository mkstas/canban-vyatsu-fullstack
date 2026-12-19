<?php declare(strict_types=1);

namespace Framework\Http\Controllers;

use Framework\Extensions\SessionHandler;
use Framework\Http\ControllerBase;
use Framework\Http\Models\User;
use Framework\Http\Routing\HttpRequest;
use Framework\Http\Routing\HttpResponse;

final class AuthController extends ControllerBase
{
    public function register(HttpRequest $request): HttpResponse
    {
        $data = $request->validate([
            'email'    => 'required|email|max:255',
            'password' => 'required|string|min:8|max:255',
            'name'     => 'required|string|min:1|max:255',
        ]);

        $exists = User::query()->where('email', $data['email'])->exists();

        if ($exists) {
            return $this->json([
                'message' => 'Validation failed.',
                'errors'  => ['email' => [['rule' => 'unique']]],
            ], 422);
        }

        $user = User::create([
            'email'         => $data['email'],
            'password_hash' => password_hash($data['password'], PASSWORD_DEFAULT),
            'name'          => $data['name'],
        ]);

        SessionHandler::boot()->login($user);

        return $this->json($this->userPayload($user), 201);
    }

    public function login(HttpRequest $request): HttpResponse
    {
        $data = $request->validate([
            'email'    => 'required|email|max:255',
            'password' => 'required|string|max:255',
        ]);

        $user = User::query()->where('email', $data['email'])->first();

        if ($user === null || !password_verify($data['password'], (string) $user->password_hash)) {
            return $this->json(['message' => 'Invalid credentials.'], 401);
        }

        SessionHandler::boot()->login($user);

        return $this->json($this->userPayload($user));
    }

    public function logout(HttpRequest $request): HttpResponse
    {
        SessionHandler::boot()->logout();

        return $this->json(['ok' => true]);
    }

    private function userPayload(User $user): array
    {
        return [
            'user' => [
                'id'    => (int) $user->user_id,
                'email' => $user->email,
                'name'  => $user->name,
            ],
        ];
    }
}
