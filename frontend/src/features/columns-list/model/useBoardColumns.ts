import { useCallback, useEffect, useState } from 'react';
import { createColumn, deleteColumn, listColumns, updateColumn } from '../../../shared/lib/api';
import type { Column } from '../../../shared/types';

export function useBoardColumns(boardId: number | null) {
  const [columns, setColumns] = useState<Column[]>([]);
  const [isLoading, setIsLoading] = useState(boardId !== null);
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (boardId === null) return;
    let cancelled = false;
    listColumns(boardId)
      .then(data => {
        if (!cancelled) {
          setColumns(data);
          setError('');
        }
      })
      .catch(() => {
        if (!cancelled) setError('Не удалось загрузить колонки');
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [boardId, version]);

  const reload = useCallback(() => {
    setIsLoading(true);
    setVersion(v => v + 1);
  }, []);

  const create = async (input: { title: string; color?: string | null }) => {
    if (boardId === null) return;
    const column = await createColumn(boardId, input);
    setColumns(prev => [...prev, column].sort((a, b) => a.ordinal_position - b.ordinal_position));
    return column;
  };

  const update = async (id: number, input: { title?: string; color?: string | null }) => {
    if (boardId === null) return;
    const column = await updateColumn(boardId, id, input);
    setColumns(prev => prev.map(item => (item.id === id ? column : item)));
    return column;
  };

  const remove = async (id: number) => {
    if (boardId === null) return;
    await deleteColumn(boardId, id);
    setColumns(prev => prev.filter(item => item.id !== id));
  };

  return {
    columns: boardId === null ? [] : columns,
    isLoading: boardId === null ? false : isLoading,
    error: boardId === null ? '' : error,
    reload,
    create,
    update,
    remove,
  };
}
