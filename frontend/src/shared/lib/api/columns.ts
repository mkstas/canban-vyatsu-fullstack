import { request } from './api';
import type { Column } from '../../../entities/column';

export async function listColumns(boardId: number): Promise<Column[]> {
  const data = await request<{ columns: Column[] }>(`/api/boards/${boardId}/columns`);
  return data.columns;
}

export async function createColumn(
  boardId: number,
  input: { title: string; color?: string | null; ordinal_position?: number },
): Promise<Column> {
  const data = await request<{ column: Column }>(`/api/boards/${boardId}/columns`, { method: 'POST', body: input });
  return data.column;
}

export async function updateColumn(
  boardId: number,
  id: number,
  input: { title?: string; color?: string | null; ordinal_position?: number },
): Promise<Column> {
  const data = await request<{ column: Column }>(`/api/boards/${boardId}/columns/${id}`, {
    method: 'PATCH',
    body: input,
  });
  return data.column;
}

export async function deleteColumn(boardId: number, id: number): Promise<void> {
  await request(`/api/boards/${boardId}/columns/${id}`, { method: 'DELETE' });
}
