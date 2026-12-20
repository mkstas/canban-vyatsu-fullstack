import { request } from './api';
import type { Card } from '../../../entities/card';

export async function listCards(boardId: number): Promise<Card[]> {
  const data = await request<{ cards: Card[] }>(`/api/boards/${boardId}/cards`);
  return data.cards;
}

export async function createCard(
  boardId: number,
  input: { column_id: number; title: string; content?: string | null; color?: string | null; sort_index?: number },
): Promise<Card> {
  const data = await request<{ card: Card }>(`/api/boards/${boardId}/cards`, { method: 'POST', body: input });
  return data.card;
}

export async function updateCard(
  boardId: number,
  id: number,
  input: {
    column_id?: number;
    title?: string;
    content?: string | null;
    color?: string | null;
    sort_index?: number;
    is_archived?: boolean;
  },
): Promise<Card> {
  const data = await request<{ card: Card }>(`/api/boards/${boardId}/cards/${id}`, { method: 'PATCH', body: input });
  return data.card;
}

export async function deleteCard(boardId: number, id: number): Promise<void> {
  await request(`/api/boards/${boardId}/cards/${id}`, { method: 'DELETE' });
}
