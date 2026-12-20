import { request } from './api';
import type { Board } from '../../../entities/board';

export async function listBoards(): Promise<Board[]> {
  const data = await request<{ boards: Board[] }>('/api/boards');
  return data.boards;
}

export async function getBoard(id: number): Promise<Board> {
  const data = await request<{ board: Board }>(`/api/boards/${id}`);
  return data.board;
}

export async function createBoard(input: { title: string; is_public?: boolean }): Promise<Board> {
  const data = await request<{ board: Board }>('/api/boards', { method: 'POST', body: input });
  return data.board;
}

export async function updateBoard(id: number, input: { title?: string; is_public?: boolean }): Promise<Board> {
  const data = await request<{ board: Board }>(`/api/boards/${id}`, { method: 'PATCH', body: input });
  return data.board;
}

export async function deleteBoard(id: number): Promise<void> {
  await request(`/api/boards/${id}`, { method: 'DELETE' });
}
