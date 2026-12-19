<?php declare(strict_types=1);

namespace Framework\Http\Controllers;

use Framework\Extensions\SessionHandler;
use Framework\Http\ControllerBase;
use Framework\Http\Models\Board;
use Framework\Http\Routing\HttpRequest;
use Framework\Http\Routing\HttpResponse;

final class BoardController extends ControllerBase
{
    public function index(HttpRequest $request): HttpResponse
    {
        $user = $this->user();
        if ($user === null) {
            return $this->json(['message' => 'Unauthenticated.'], 401);
        }

        $boards = Board::query()
            ->where('user_id', $user->user_id)
            ->orderBy('board_id')
            ->get()
            ->map(fn (Board $board) => $this->payload($board))
            ->all();

        return $this->json(['boards' => $boards]);
    }

    public function show(HttpRequest $request, string $id): HttpResponse
    {
        $auth = $this->authorizeBoard($id);
        if ($auth instanceof HttpResponse) {
            return $auth;
        }

        return $this->json(['board' => $this->payload($auth)]);
    }

    public function store(HttpRequest $request): HttpResponse
    {
        $user = $this->user();
        if ($user === null) {
            return $this->json(['message' => 'Unauthenticated.'], 401);
        }

        $data = $request->validate([
            'title'     => 'required|string|min:1|max:255',
            'is_public' => 'nullable|boolean',
        ]);

        $board = Board::create([
            'user_id'   => (int) $user->user_id,
            'title'     => $data['title'],
            'is_public' => $data['is_public'] ?? false,
        ]);

        return $this->json(['board' => $this->payload($board)], 201);
    }

    public function update(HttpRequest $request, string $id): HttpResponse
    {
        $auth = $this->authorizeBoard($id);
        if ($auth instanceof HttpResponse) {
            return $auth;
        }

        $data = $request->validate([
            'title'     => 'nullable|string|min:1|max:255',
            'is_public' => 'nullable|boolean',
        ]);

        if (array_key_exists('title', $data)) {
            $auth->title = $data['title'];
        }
        if (array_key_exists('is_public', $data)) {
            $auth->is_public = (bool) $data['is_public'];
        }

        if ($auth->isDirty()) {
            $auth->save();
        }

        return $this->json(['board' => $this->payload($auth)]);
    }

    public function destroy(HttpRequest $request, string $id): HttpResponse
    {
        $auth = $this->authorizeBoard($id);
        if ($auth instanceof HttpResponse) {
            return $auth;
        }

        $auth->delete();

        return $this->json(['ok' => true]);
    }

    private function user()
    {
        return SessionHandler::boot()->current?->user;
    }

    private function authorizeBoard(string $id): Board|HttpResponse
    {
        $user = $this->user();
        if ($user === null) {
            return $this->json(['message' => 'Unauthenticated.'], 401);
        }

        $board = Board::query()->find((int) $id);
        if ($board === null) {
            return $this->json(['message' => 'Not found.'], 404);
        }

        if ((int) $board->user_id !== (int) $user->user_id) {
            return $this->json(['message' => 'Forbidden.'], 403);
        }

        return $board;
    }

    private function payload(Board $board): array
    {
        return [
            'id'        => (int) $board->board_id,
            'user_id'   => (int) $board->user_id,
            'title'     => $board->title,
            'is_public' => (bool) $board->is_public,
        ];
    }
}
