import { useEffect } from 'react';
import { useColumnsStore } from './columns-store';

export function useBoardColumns(boardId: number) {
  const store = useColumnsStore();
  const load = useColumnsStore(state => state.load);

  useEffect(() => {
    void load(boardId);
  }, [boardId, load]);

  const isCurrent = store.boardId === boardId;

  return {
    columns: isCurrent ? store.columns : [],
    isLoading: isCurrent ? store.isLoading : true,
    error: isCurrent ? store.error : '',
    create: store.create,
    update: store.update,
    remove: store.remove,
    move: store.move,
  };
}
