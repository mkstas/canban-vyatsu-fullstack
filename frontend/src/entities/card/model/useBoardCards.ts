import { useEffect } from 'react';
import { useCardsStore } from './cards-store';

export function useBoardCards(boardId: number) {
  const store = useCardsStore();
  const load = useCardsStore(state => state.load);

  useEffect(() => {
    void load(boardId);
  }, [boardId, load]);

  const isCurrent = store.boardId === boardId;

  return {
    cards: isCurrent ? store.cards : [],
    isLoading: isCurrent ? store.isLoading : true,
    error: isCurrent ? store.error : '',
    create: store.create,
    update: store.update,
    remove: store.remove,
    moveToColumn: store.moveToColumn,
  };
}
