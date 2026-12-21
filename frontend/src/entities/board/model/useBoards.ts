import { useEffect } from 'react';
import { useBoardsStore } from './boards-store';

export function useBoards() {
  const store = useBoardsStore();
  const load = useBoardsStore(state => state.load);

  useEffect(() => {
    void load();
  }, [load]);

  return store;
}
