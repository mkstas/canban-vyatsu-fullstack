<?php declare(strict_types=1);

namespace Framework\Http\Controllers;

use Framework\Extensions\SessionHandler;
use Framework\Http\ControllerBase;
use Framework\Http\Models\Board;
use Framework\Http\Models\Column;
use Framework\Http\Routing\HttpRequest;
use Framework\Http\Routing\HttpResponse;

final class ColumnController extends ControllerBase
{
    public function index(HttpRequest $request, string $boardId): HttpResponse
    {
        $board = $this->authorizeBoard($boardId);
        if ($board instanceof HttpResponse) {
            return $board;
        }

        $columns = Column::query()
            ->where('board_id', $board->board_id)
            ->orderBy('ordinal_position')
            ->get()
            ->map(fn (Column $column) => $this->payload($column))
            ->all();

        return $this->json(['columns' => $columns]);
    }

    public function store(HttpRequest $request, string $boardId): HttpResponse
    {
        $board = $this->authorizeBoard($boardId);
        if ($board instanceof HttpResponse) {
            return $board;
        }

        $data = $request->validate([
            'title'            => 'required|string|min:1|max:255',
            'color'            => 'nullable|string|max:6',
            'ordinal_position' => 'nullable|integer|min:0',
        ]);

        $position = array_key_exists('ordinal_position', $data)
            ? (int) $data['ordinal_position']
            : ((int) (Column::query()->where('board_id', $board->board_id)->max('ordinal_position')) + 1);

        $column = Column::create([
            'board_id'         => (int) $board->board_id,
            'title'            => $data['title'],
            'color'            => $data['color'] ?? null,
            'ordinal_position' => $position,
        ]);

        return $this->json(['column' => $this->payload($column)], 201);
    }

    public function show(HttpRequest $request, string $boardId, string $id): HttpResponse
    {
        $auth = $this->authorizeColumn($boardId, $id);
        if ($auth instanceof HttpResponse) {
            return $auth;
        }

        return $this->json(['column' => $this->payload($auth)]);
    }

    public function update(HttpRequest $request, string $boardId, string $id): HttpResponse
    {
        $auth = $this->authorizeColumn($boardId, $id);
        if ($auth instanceof HttpResponse) {
            return $auth;
        }

        $data = $request->validate([
            'title'            => 'nullable|string|min:1|max:255',
            'color'            => 'nullable|string|max:6',
            'ordinal_position' => 'nullable|integer|min:0',
        ]);

        if (array_key_exists('title', $data)) {
            $auth->title = $data['title'];
        }
        if (array_key_exists('color', $data)) {
            $auth->color = $data['color'];
        }
        if (array_key_exists('ordinal_position', $data)) {
            $auth->ordinal_position = (int) $data['ordinal_position'];
        }

        if ($auth->isDirty()) {
            $auth->save();
        }

        return $this->json(['column' => $this->payload($auth)]);
    }

    public function destroy(HttpRequest $request, string $boardId, string $id): HttpResponse
    {
        $auth = $this->authorizeColumn($boardId, $id);
        if ($auth instanceof HttpResponse) {
            return $auth;
        }

        $auth->delete();

        return $this->json(['ok' => true]);
    }

    private function authorizeColumn(string $boardId, string $id): Column|HttpResponse
    {
        $board = $this->authorizeBoard($boardId);
        if ($board instanceof HttpResponse) {
            return $board;
        }

        $column = Column::query()
            ->where('board_id', $board->board_id)
            ->where('column_id', (int) $id)
            ->first();

        if ($column === null) {
            return $this->json(['message' => 'Not found.'], 404);
        }

        return $column;
    }

    private function authorizeBoard(string $id): Board|HttpResponse
    {
        $user = SessionHandler::boot()->current?->user;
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

    private function payload(Column $column): array
    {
        return [
            'id'               => (int) $column->column_id,
            'board_id'         => (int) $column->board_id,
            'title'            => $column->title,
            'color'            => $column->color,
            'ordinal_position' => (int) $column->ordinal_position,
        ];
    }
}
