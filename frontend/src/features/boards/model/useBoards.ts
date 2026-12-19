import { useCallback, useEffect, useState } from 'react';
import { createBoard, deleteBoard, listBoards, updateBoard } from '../../../shared/lib/api';
import type { Board } from '../../../shared/types';

export function useBoards() {
  const [boards, setBoards] = useState<Board[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let cancelled = false;
    listBoards()
      .then(data => {
        if (!cancelled) {
          setBoards(data);
          setError('');
        }
      })
      .catch(() => {
        if (!cancelled) setError('Не удалось загрузить доски');
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [version]);

  const reload = useCallback(() => {
    setIsLoading(true);
    setVersion(v => v + 1);
  }, []);

  const create = async (input: { title: string; is_public?: boolean }) => {
    const board = await createBoard(input);
    setBoards(prev => [...prev, board]);
    return board;
  };

  const update = async (id: number, input: { title?: string; is_public?: boolean }) => {
    const board = await updateBoard(id, input);
    setBoards(prev => prev.map(item => (item.id === id ? board : item)));
    return board;
  };

  const remove = async (id: number) => {
    await deleteBoard(id);
    setBoards(prev => prev.filter(item => item.id !== id));
  };

  return { boards, isLoading, error, reload, create, update, remove };
}
