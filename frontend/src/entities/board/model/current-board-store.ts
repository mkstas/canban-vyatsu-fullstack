import { create } from 'zustand';
import { ApiError, getBoard, updateBoard } from '../../../shared/lib/api';
import type { Board } from './types';

type CurrentBoardState = {
  board: Board | null;
  isLoading: boolean;
  error: string;
  load: (id: number) => Promise<void>;
  update: (id: number, input: { title?: string; is_public?: boolean }) => Promise<Board>;
};

function getBoardError(error: unknown) {
  if (error instanceof ApiError && error.status === 404) return 'Доска не найдена';
  if (error instanceof ApiError && error.status === 403) return 'Нет доступа к доске';
  return 'Не удалось загрузить доску';
}

export const useCurrentBoardStore = create<CurrentBoardState>((set, get) => {
  let activeRequest = 0;

  return {
    board: null,
    isLoading: false,
    error: '',
    load: async id => {
      const requestId = ++activeRequest;
      set({ board: null, isLoading: true, error: '' });
      try {
        const board = await getBoard(id);
        if (requestId === activeRequest) set({ board, error: '' });
      } catch (error) {
        if (requestId === activeRequest) set({ board: null, error: getBoardError(error) });
      } finally {
        if (requestId === activeRequest) set({ isLoading: false });
      }
    },
    update: async (id, input) => {
      const board = await updateBoard(id, input);
      if (get().board?.id === id) set({ board });
      return board;
    },
  };
});
