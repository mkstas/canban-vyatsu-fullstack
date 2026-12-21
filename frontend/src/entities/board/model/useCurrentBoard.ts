import { useEffect } from 'react';
import { useCurrentBoardStore } from './current-board-store';

export function useCurrentBoard(boardId: number | null) {
  const store = useCurrentBoardStore();
  const load = useCurrentBoardStore(state => state.load);

  useEffect(() => {
    if (boardId === null) return;
    void load(boardId);
  }, [boardId, load]);

  return store;
}
