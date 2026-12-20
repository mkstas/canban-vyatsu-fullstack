import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { BoardModal } from '../../features/boards';
import { BoardColumns } from '../../widgets/board-columns';
import { ApiError, getBoard, updateBoard } from '../../shared/lib/api';
import { Alert } from '../../shared/ui';
import type { Board } from '../../entities/board';

export function BoardPage() {
  const params = useParams();
  const boardId = Number(params.boardId);
  const validBoardId = Number.isFinite(boardId) && boardId > 0;
  const [board, setBoard] = useState<Board | null>(null);
  const [isLoading, setIsLoading] = useState(validBoardId);
  const [error, setError] = useState(validBoardId ? '' : 'Некорректный идентификатор доски');
  const [isBoardModalOpen, setIsBoardModalOpen] = useState(false);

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

  return (
    <div className='flex flex-col gap-6'>
      <Link to='/' className='text-sm font-medium text-indigo-600 hover:text-indigo-700'>
        ← К доскам
      </Link>

      <Alert message={error} />

      {isLoading ? (
        <p className='text-sm text-slate-500'>Загрузка...</p>
      ) : !board ? (
        <div className='rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500'>
          Доска недоступна.
        </div>
      ) : (
        <BoardColumns boardId={board.id} boardTitle={board.title} onEditBoard={() => setIsBoardModalOpen(true)} />
      )}

      <BoardModal
        isOpen={isBoardModalOpen}
        board={board}
        onClose={() => setIsBoardModalOpen(false)}
        onCreate={async () => undefined}
        onUpdate={handleUpdateBoard}
      />
    </div>
  );
}
