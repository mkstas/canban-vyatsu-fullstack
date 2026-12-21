import { create } from 'zustand';
import { createBoard, deleteBoard, listBoards, updateBoard } from '../../../shared/lib/api';
import type { Board } from './types';

type BoardsState = {
  boards: Board[];
  isLoading: boolean;
  error: string;
  load: () => Promise<void>;
  create: (input: { title: string; is_public?: boolean }) => Promise<Board>;
  update: (id: number, input: { title?: string; is_public?: boolean }) => Promise<Board>;
  remove: (id: number) => Promise<void>;
};

export const useBoardsStore = create<BoardsState>(set => ({
  boards: [],
  isLoading: true,
  error: '',
  load: async () => {
    set({ isLoading: true });
    try {
      const boards = await listBoards();
      set({ boards, error: '' });
    } catch {
      set({ error: 'Не удалось загрузить доски' });
    } finally {
      set({ isLoading: false });
    }
  },
  create: async input => {
    const board = await createBoard(input);
    set(state => ({ boards: [...state.boards, board] }));
    return board;
  },
  update: async (id, input) => {
    const board = await updateBoard(id, input);
    set(state => ({ boards: state.boards.map(item => (item.id === id ? board : item)) }));
    return board;
  },
  remove: async id => {
    await deleteBoard(id);
    set(state => ({ boards: state.boards.filter(item => item.id !== id) }));
  },
}));
