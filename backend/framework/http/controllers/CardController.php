<?php declare(strict_types=1);

namespace Framework\Http\Controllers;

use Framework\Extensions\SessionHandler;
use Framework\Http\ControllerBase;
use Framework\Http\Models\Board;
use Framework\Http\Models\Card;
use Framework\Http\Models\Column;
use Framework\Http\Routing\HttpRequest;
use Framework\Http\Routing\HttpResponse;

final class CardController extends ControllerBase
{
    public function index(HttpRequest $request, string $boardId): HttpResponse
    {
        $board = $this->authorizeBoard($boardId);
        if ($board instanceof HttpResponse) {
            return $board;
        }

        $cards = Card::query()
            ->where('board_id', $board->board_id)
            ->orderBy('column_id')
            ->orderBy('sort_index')
            ->get()
            ->map(fn (Card $card) => $this->payload($card))
            ->all();

        return $this->json(['cards' => $cards]);
    }

    public function store(HttpRequest $request, string $boardId): HttpResponse
    {
        $board = $this->authorizeBoard($boardId);
        if ($board instanceof HttpResponse) {
            return $board;
        }

        $data = $request->validate([
            'column_id'   => 'required|integer|min:1',
            'title'       => 'required|string|min:1|max:255',
            'content'     => 'nullable|string',
            'color'       => 'nullable|string|max:6',
            'sort_index'  => 'nullable|integer|min:0',
            'is_archived' => 'nullable|boolean',
        ]);

        $column = Column::query()
            ->where('board_id', $board->board_id)
            ->where('column_id', (int) $data['column_id'])
            ->first();

        if ($column === null) {
            return $this->json([
                'message' => 'Validation failed.',
                'errors'  => ['column_id' => [['rule' => 'exists']]],
            ], 422);
        }

        $sortIndex = array_key_exists('sort_index', $data)
            ? (int) $data['sort_index']
            : ((int) (Card::query()->where('column_id', $column->column_id)->max('sort_index')) + 1);

        $card = Card::create([
            'board_id'    => (int) $board->board_id,
            'column_id'   => (int) $column->column_id,
            'title'       => $data['title'],
            'content'     => $data['content'] ?? null,
            'color'       => $data['color'] ?? null,
            'sort_index'  => $sortIndex,
            'is_archived' => $data['is_archived'] ?? false,
        ]);

        return $this->json(['card' => $this->payload($card)], 201);
    }

    public function show(HttpRequest $request, string $boardId, string $id): HttpResponse
    {
        $auth = $this->authorizeCard($boardId, $id);
        if ($auth instanceof HttpResponse) {
            return $auth;
        }

        return $this->json(['card' => $this->payload($auth)]);
    }

    public function update(HttpRequest $request, string $boardId, string $id): HttpResponse
    {
        $auth = $this->authorizeCard($boardId, $id);
        if ($auth instanceof HttpResponse) {
            return $auth;
        }

        $data = $request->validate([
            'column_id'   => 'nullable|integer|min:1',
            'title'       => 'nullable|string|min:1|max:255',
            'content'     => 'nullable|string',
            'color'       => 'nullable|string|max:6',
            'sort_index'  => 'nullable|integer|min:0',
            'is_archived' => 'nullable|boolean',
        ]);

        if (array_key_exists('column_id', $data)) {
            $column = Column::query()
                ->where('board_id', (int) $boardId)
                ->where('column_id', (int) $data['column_id'])
                ->first();

            if ($column === null) {
                return $this->json([
                    'message' => 'Validation failed.',
                    'errors'  => ['column_id' => [['rule' => 'exists']]],
                ], 422);
            }

            $auth->column_id = (int) $column->column_id;
        }

        foreach (['title', 'content', 'color'] as $field) {
            if (array_key_exists($field, $data)) {
                $auth->{$field} = $data[$field];
            }
        }

        if (array_key_exists('sort_index', $data)) {
            $auth->sort_index = (int) $data['sort_index'];
        }
        if (array_key_exists('is_archived', $data)) {
            $auth->is_archived = (bool) $data['is_archived'];
        }

        if ($auth->isDirty()) {
            $auth->save();
        }

        return $this->json(['card' => $this->payload($auth)]);
    }

    public function destroy(HttpRequest $request, string $boardId, string $id): HttpResponse
    {
        $auth = $this->authorizeCard($boardId, $id);
        if ($auth instanceof HttpResponse) {
            return $auth;
        }

        $auth->delete();

        return $this->json(['ok' => true]);
    }

    private function authorizeCard(string $boardId, string $id): Card|HttpResponse
    {
        $board = $this->authorizeBoard($boardId);
        if ($board instanceof HttpResponse) {
            return $board;
        }

        $card = Card::query()
            ->where('board_id', $board->board_id)
            ->where('card_id', (int) $id)
            ->first();

        if ($card === null) {
            return $this->json(['message' => 'Not found.'], 404);
        }

        return $card;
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

    private function payload(Card $card): array
    {
        return [
            'id'          => (int) $card->card_id,
            'board_id'    => (int) $card->board_id,
            'column_id'   => (int) $card->column_id,
            'title'       => $card->title,
            'content'     => $card->content,
            'color'       => $card->color,
            'sort_index'  => (int) $card->sort_index,
            'is_archived' => (bool) $card->is_archived,
        ];
    }
}
