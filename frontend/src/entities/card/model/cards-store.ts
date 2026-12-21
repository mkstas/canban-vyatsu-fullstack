import { create } from 'zustand';
import { createCard, deleteCard, listCards, updateCard } from '../../../shared/lib/api';
import type { Card } from './types';

type CardInput = Partial<Pick<Card, 'title' | 'content' | 'column_id' | 'sort_index'>>;

type CardsState = {
  boardId: number | null;
  cards: Card[];
  isLoading: boolean;
  error: string;
  load: (boardId: number) => Promise<void>;
  create: (input: { column_id: number; title: string; content?: string | null }) => Promise<Card | undefined>;
  update: (id: number, input: CardInput) => Promise<Card | undefined>;
  remove: (id: number) => Promise<void>;
  moveToColumn: (cardId: number, columnId: number) => Promise<void>;
};

function sortCards(cards: Card[]) {
  return [...cards].sort((a, b) => a.sort_index - b.sort_index || a.id - b.id);
}

export const useCardsStore = create<CardsState>((set, get) => ({
  boardId: null,
  cards: [],
  isLoading: false,
  error: '',
  load: async boardId => {
    set({ boardId, cards: [], isLoading: true, error: '' });
    try {
      const cards = await listCards(boardId);
      if (get().boardId === boardId) set({ cards, error: '' });
    } catch {
      if (get().boardId === boardId) set({ error: 'Не удалось загрузить карточки' });
    } finally {
      if (get().boardId === boardId) set({ isLoading: false });
    }
  },
  create: async input => {
    const boardId = get().boardId;
    if (boardId === null) return;
    const card = await createCard(boardId, input);
    if (get().boardId === boardId) set(state => ({ cards: sortCards([...state.cards, card]) }));
    return card;
  },
  update: async (id, input) => {
    const boardId = get().boardId;
    if (boardId === null) return;
    const card = await updateCard(boardId, id, input);
    if (get().boardId === boardId) {
      set(state => ({ cards: sortCards(state.cards.map(item => (item.id === id ? card : item))) }));
    }
    return card;
  },
  remove: async id => {
    const boardId = get().boardId;
    if (boardId === null) return;
    await deleteCard(boardId, id);
    if (get().boardId === boardId) set(state => ({ cards: state.cards.filter(item => item.id !== id) }));
  },
  moveToColumn: async (cardId, columnId) => {
    const { boardId, cards } = get();
    if (boardId === null) return;

    const moved = cards.find(item => item.id === cardId);
    if (!moved || moved.column_id === columnId) return;

    const snapshot = cards;
    const maxIndex = cards
      .filter(item => item.column_id === columnId && item.id !== cardId)
      .reduce((max, item) => Math.max(max, item.sort_index), -1);

    set({
      cards: sortCards(
        cards.map(item => (item.id === cardId ? { ...item, column_id: columnId, sort_index: maxIndex + 1 } : item)),
      ),
    });

    try {
      const card = await updateCard(boardId, cardId, { column_id: columnId, sort_index: maxIndex + 1 });
      if (get().boardId !== boardId) return;
      set(state => ({ cards: sortCards(state.cards.map(item => (item.id === cardId ? card : item))) }));
    } catch {
      if (get().boardId !== boardId) return;
      set({ cards: snapshot, error: 'Не удалось переместить карточку' });
    }
  },
}));
