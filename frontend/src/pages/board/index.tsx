import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { BoardModal } from '../../features/boards';
import { BoardColumns } from '../../widgets/board-columns';
import { Alert } from '../../shared/ui';
import { useCurrentBoard } from '../../entities/board';

export function BoardPage() {
  const params = useParams();
  const boardId = Number(params.boardId);
  const validBoardId = Number.isFinite(boardId) && boardId > 0;
  const { board, isLoading, error, update } = useCurrentBoard(validBoardId ? boardId : null);
  const [isBoardModalOpen, setIsBoardModalOpen] = useState(false);

  const displayError = validBoardId ? error : 'Некорректный идентификатор доски';

  return (
    <div className='flex flex-col gap-6'>
      <Link to='/' className='text-sm font-medium text-indigo-600 hover:text-indigo-700'>
        ← К доскам
      </Link>

      <Alert message={displayError} />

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
        onUpdate={update}
      />
    </div>
  );
}
