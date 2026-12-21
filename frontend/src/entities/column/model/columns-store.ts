import { create } from 'zustand';
import { createColumn, deleteColumn, listColumns, updateColumn } from '../../../shared/lib/api';
import type { Column } from './types';

type ColumnInput = { title?: string; color?: string | null; ordinal_position?: number };

type ColumnsState = {
  boardId: number | null;
  columns: Column[];
  isLoading: boolean;
  error: string;
  load: (boardId: number) => Promise<void>;
  create: (input: { title: string; color?: string | null }) => Promise<Column | undefined>;
  update: (id: number, input: ColumnInput) => Promise<Column | undefined>;
  remove: (id: number) => Promise<void>;
  move: (id: number, direction: 'left' | 'right') => Promise<void>;
};

function sortColumns(columns: Column[]) {
  return [...columns].sort((a, b) => a.ordinal_position - b.ordinal_position || a.id - b.id);
}

export const useColumnsStore = create<ColumnsState>((set, get) => ({
  boardId: null,
  columns: [],
  isLoading: false,
  error: '',
  load: async boardId => {
    set({ boardId, columns: [], isLoading: true, error: '' });
    try {
      const columns = await listColumns(boardId);
      if (get().boardId === boardId) set({ columns: sortColumns(columns), error: '' });
    } catch {
      if (get().boardId === boardId) set({ error: 'Не удалось загрузить колонки' });
    } finally {
      if (get().boardId === boardId) set({ isLoading: false });
    }
  },
  create: async input => {
    const boardId = get().boardId;
    if (boardId === null) return;
    const column = await createColumn(boardId, input);
    if (get().boardId === boardId) set(state => ({ columns: sortColumns([...state.columns, column]) }));
    return column;
  },
  update: async (id, input) => {
    const boardId = get().boardId;
    if (boardId === null) return;
    const column = await updateColumn(boardId, id, input);
    if (get().boardId === boardId) {
      set(state => ({ columns: sortColumns(state.columns.map(item => (item.id === id ? column : item))) }));
    }
    return column;
  },
  remove: async id => {
    const boardId = get().boardId;
    if (boardId === null) return;
    await deleteColumn(boardId, id);
    if (get().boardId === boardId) set(state => ({ columns: state.columns.filter(item => item.id !== id) }));
  },
  move: async (id, direction) => {
    const { boardId, columns } = get();
    if (boardId === null) return;

    const ordered = sortColumns(columns);
    const index = ordered.findIndex(item => item.id === id);
    const targetIndex = direction === 'left' ? index - 1 : index + 1;
    if (index < 0 || targetIndex < 0 || targetIndex >= ordered.length) return;

    const current = ordered[index];
    const target = ordered[targetIndex];
    const snapshot = columns;
    const positions = new Set(ordered.map(item => item.ordinal_position));
    let temporaryPosition = ordered.length + 1;
    while (positions.has(temporaryPosition)) temporaryPosition += 1;

    set({
      error: '',
      columns: sortColumns(
        columns.map(item => {
          if (item.id === current.id) return { ...item, ordinal_position: target.ordinal_position };
          if (item.id === target.id) return { ...item, ordinal_position: current.ordinal_position };
          return item;
        }),
      ),
    });

    try {
      await updateColumn(boardId, current.id, { ordinal_position: temporaryPosition });
      const movedTarget = await updateColumn(boardId, target.id, { ordinal_position: current.ordinal_position });
      const movedCurrent = await updateColumn(boardId, current.id, { ordinal_position: target.ordinal_position });
      if (get().boardId !== boardId) return;
      const updated = new Map<number, Column>([
        [movedTarget.id, movedTarget],
        [movedCurrent.id, movedCurrent],
      ]);
      set(state => ({ columns: sortColumns(state.columns.map(item => updated.get(item.id) ?? item)) }));
    } catch {
      if (get().boardId !== boardId) return;
      set({ columns: snapshot, error: 'Не удалось изменить порядок колонок' });
    }
  },
}));
