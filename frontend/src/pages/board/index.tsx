import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { BoardModal } from '../../features/boards';
import { CreateColumnModal } from '../../features/create-column';
import { useBoardColumns } from '../../features/columns-list';
import { ApiError, getBoard, updateBoard } from '../../shared/lib/api';
import { Alert, Button } from '../../shared/ui';
import type { Board, Column } from '../../shared/types';

export function BoardPage() {
  const params = useParams();
  const boardId = Number(params.boardId);
  const validBoardId = Number.isFinite(boardId) && boardId > 0;
  const [board, setBoard] = useState<Board | null>(null);
  const [isLoading, setIsLoading] = useState(validBoardId);
  const [error, setError] = useState(validBoardId ? '' : 'Некорректный идентификатор доски');
  const [isBoardModalOpen, setIsBoardModalOpen] = useState(false);
  const [isColumnModalOpen, setIsColumnModalOpen] = useState(false);
  const [editingColumn, setEditingColumn] = useState<Column | null>(null);

  const columns = useBoardColumns(validBoardId ? boardId : null);

  useEffect(() => {
    if (!validBoardId) return;
    let cancelled = false;
    getBoard(boardId)
      .then(data => {
        if (!cancelled) {
          setBoard(data);
          setError('');
        }
      })
      .catch(err => {
        if (cancelled) return;
        if (err instanceof ApiError && err.status === 404) setError('Доска не найдена');
        else if (err instanceof ApiError && err.status === 403) setError('Нет доступа к доске');
        else setError('Не удалось загрузить доску');
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [boardId, validBoardId]);

  const handleUpdateBoard = async (id: number, input: { title: string }) => {
    const updated = await updateBoard(id, input);
    setBoard(updated);
    return updated;
  };

  const openCreateColumn = () => {
    setEditingColumn(null);
    setIsColumnModalOpen(true);
  };

  const openEditColumn = (column: Column) => {
    setEditingColumn(column);
    setIsColumnModalOpen(true);
  };

  const handleDeleteColumn = async (column: Column) => {
    if (!window.confirm(`Удалить колонку «${column.title}»?`)) return;
    await columns.remove(column.id);
  };

  return (
    <div className='flex flex-col gap-6'>
      <div className='flex flex-wrap items-start justify-between gap-4'>
        <div>
          <Link to='/' className='text-sm font-medium text-indigo-600 hover:text-indigo-700'>
            ← К доскам
          </Link>
          <h1 className='mt-2 text-2xl font-semibold text-slate-900'>{board?.title ?? 'Доска'}</h1>
        </div>
        <div className='flex gap-2'>
          {board && (
            <Button variant='secondary' onClick={() => setIsBoardModalOpen(true)}>
              Редактировать доску
            </Button>
          )}
          {board && <Button onClick={openCreateColumn}>Добавить колонку</Button>}
        </div>
      </div>

      <Alert message={error} />
      {board && <Alert message={columns.error} />}

      {isLoading ? (
        <p className='text-sm text-slate-500'>Загрузка...</p>
      ) : !board ? (
        <div className='rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500'>
          Доска недоступна.
        </div>
      ) : columns.isLoading ? (
        <p className='text-sm text-slate-500'>Загрузка...</p>
      ) : columns.columns.length === 0 ? (
        <div className='rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500'>
          В этой доске пока нет колонок.
        </div>
      ) : (
        <div className='grid gap-4 md:grid-cols-2 xl:grid-cols-4'>
          {columns.columns.map(column => (
            <div key={column.id} className='rounded-lg border border-slate-200 bg-white p-4 shadow-sm'>
              <div className='flex items-start justify-between gap-3'>
                <div>
                  <h2 className='font-semibold text-slate-900'>{column.title}</h2>
                  <p className='mt-1 text-xs text-slate-500'>Позиция: {column.ordinal_position}</p>
                </div>
                {column.color && (
                  <span
                    className='inline-block size-4 rounded-full border border-slate-300'
                    style={{ backgroundColor: `#${column.color}` }}
                    title={`#${column.color}`}
                  />
                )}
              </div>
              <div className='mt-4 flex gap-3'>
                <button
                  type='button'
                  className='text-sm text-indigo-600 hover:text-indigo-700'
                  onClick={() => openEditColumn(column)}
                >
                  Редактировать
                </button>
                <button
                  type='button'
                  className='text-sm text-red-600 hover:text-red-700'
                  onClick={() => void handleDeleteColumn(column)}
                >
                  Удалить
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <BoardModal
        isOpen={isBoardModalOpen}
        board={board}
        onClose={() => setIsBoardModalOpen(false)}
        onCreate={async () => undefined}
        onUpdate={handleUpdateBoard}
      />

      {board && (
        <CreateColumnModal
          isOpen={isColumnModalOpen}
          column={editingColumn}
          onClose={() => setIsColumnModalOpen(false)}
          onCreate={columns.create}
          onUpdate={columns.update}
        />
      )}
    </div>
  );
}
