import { useCallback, useEffect, useState } from 'react';
import { createCard, deleteCard, listCards, updateCard } from '../../../shared/lib/api';
import type { Card } from './types';

function sortCards(cards: Card[]) {
  return [...cards].sort((a, b) => a.sort_index - b.sort_index || a.id - b.id);
}

export function useBoardCards(boardId: number) {
  const [cards, setCards] = useState<Card[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    listCards(boardId)
      .then(data => {
        if (!cancelled) {
          setCards(data);
          setError('');
        }
      })
      .catch(() => {
        if (!cancelled) setError('Не удалось загрузить карточки');
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [boardId]);

  const create = async (input: { column_id: number; title: string; content?: string | null }) => {
    const card = await createCard(boardId, input);
    setCards(prev => sortCards([...prev, card]));
    return card;
  };

  const update = async (id: number, input: Partial<Pick<Card, 'title' | 'content' | 'column_id' | 'sort_index'>>) => {
    const card = await updateCard(boardId, id, input);
    setCards(prev => sortCards(prev.map(item => (item.id === id ? card : item))));
    return card;
  };

  const remove = async (id: number) => {
    await deleteCard(boardId, id);
    setCards(prev => prev.filter(item => item.id !== id));
  };

  const moveToColumn = useCallback(
    async (cardId: number, columnId: number) => {
      let snapshot: Card[] = [];
      let moved: Card | undefined;
      setCards(prev => {
        snapshot = prev;
        moved = prev.find(item => item.id === cardId);
        if (!moved || moved.column_id === columnId) return prev;
        const maxIndex = prev
          .filter(item => item.column_id === columnId && item.id !== cardId)
          .reduce((max, item) => Math.max(max, item.sort_index), -1);
        return sortCards(
          prev.map(item => (item.id === cardId ? { ...item, column_id: columnId, sort_index: maxIndex + 1 } : item)),
        );
      });
      if (!moved || moved.column_id === columnId) return;
      const maxIndex = snapshot
        .filter(item => item.column_id === columnId && item.id !== cardId)
        .reduce((max, item) => Math.max(max, item.sort_index), -1);
      try {
        const card = await updateCard(boardId, cardId, { column_id: columnId, sort_index: maxIndex + 1 });
        setCards(prev => sortCards(prev.map(item => (item.id === cardId ? card : item))));
      } catch {
        setCards(snapshot);
        setError('Не удалось переместить карточку');
      }
    },
    [boardId],
  );

  return { cards, isLoading, error, create, update, remove, moveToColumn };
}
