import { useCallback, useEffect, useState } from 'react';
import { createColumn, deleteColumn, listColumns, updateColumn } from '../../../shared/lib/api';
import type { Column } from './types';

function sortColumns(columns: Column[]) {
  return [...columns].sort((a, b) => a.ordinal_position - b.ordinal_position || a.id - b.id);
}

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
          setColumns(sortColumns(data));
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
    setColumns(prev => sortColumns([...prev, column]));
    return column;
  };

  const update = async (id: number, input: { title?: string; color?: string | null; ordinal_position?: number }) => {
    if (boardId === null) return;
    const column = await updateColumn(boardId, id, input);
    setColumns(prev => sortColumns(prev.map(item => (item.id === id ? column : item))));
    return column;
  };

  const remove = async (id: number) => {
    if (boardId === null) return;
    await deleteColumn(boardId, id);
    setColumns(prev => prev.filter(item => item.id !== id));
  };

  const move = async (id: number, direction: 'left' | 'right') => {
    if (boardId === null) return;
    const ordered = sortColumns(columns);
    const index = ordered.findIndex(item => item.id === id);
    const targetIndex = direction === 'left' ? index - 1 : index + 1;
    if (index < 0 || targetIndex < 0 || targetIndex >= ordered.length) return;

    const current = ordered[index];
    const target = ordered[targetIndex];
    const snapshot = columns;
    const positions = new Set(ordered.map(item => item.ordinal_position));
    let temporaryPosition = ordered.length + 1;
    while (positions.has(temporaryPosition)) temporaryPosition += 1;

    setError('');
    setColumns(
      sortColumns(
        columns.map(item => {
          if (item.id === current.id) return { ...item, ordinal_position: target.ordinal_position };
          if (item.id === target.id) return { ...item, ordinal_position: current.ordinal_position };
          return item;
        }),
      ),
    );

    try {
      await updateColumn(boardId, current.id, { ordinal_position: temporaryPosition });
      const movedTarget = await updateColumn(boardId, target.id, { ordinal_position: current.ordinal_position });
      const movedCurrent = await updateColumn(boardId, current.id, { ordinal_position: target.ordinal_position });
      const updated = new Map<number, Column>([
        [movedTarget.id, movedTarget],
        [movedCurrent.id, movedCurrent],
      ]);
      setColumns(prev => sortColumns(prev.map(item => updated.get(item.id) ?? item)));
    } catch {
      setColumns(snapshot);
      setError('Не удалось изменить порядок колонок');
    }
  };

  return {
    columns: boardId === null ? [] : columns,
    isLoading: boardId === null ? false : isLoading,
    error: boardId === null ? '' : error,
    reload,
    create,
    update,
    remove,
    move,
  };
}
