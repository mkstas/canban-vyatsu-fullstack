import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useBoards } from '../../../entities/board';
import { BoardModal } from '../../../features/boards';
import { Alert, Button } from '../../../shared/ui';
import type { Board } from '../../../entities/board';

function PencilIcon() {
  return (
    <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8' className='size-4' aria-hidden='true'>
      <path
        strokeLinecap='round'
        strokeLinejoin='round'
        d='m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L7.5 19.154 3 20.25l1.096-4.5L16.862 4.487Z'
      />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8' className='size-4' aria-hidden='true'>
      <path
        strokeLinecap='round'
        strokeLinejoin='round'
        d='m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673A2.25 2.25 0 0 1 15.916 21.75H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916A1.125 1.125 0 0 0 14.625 3.75h-5.25A1.125 1.125 0 0 0 8.25 4.875v.916m7.5 0a48.667 48.667 0 0 0-7.5 0'
      />
    </svg>
  );
}

export function BoardsList() {
  const navigate = useNavigate();
  const boards = useBoards();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBoard, setEditingBoard] = useState<Board | null>(null);

  const openCreate = () => {
    setEditingBoard(null);
    setIsModalOpen(true);
  };

  const openEdit = (board: Board) => {
    setEditingBoard(board);
    setIsModalOpen(true);
  };

  const handleCreate = async (input: { title: string }) => {
    const board = await boards.create(input);
    navigate(`/boards/${board.id}`);
  };

  const handleDelete = async (board: Board) => {
    if (!window.confirm(`Удалить доску «${board.title}»?`)) return;
    await boards.remove(board.id);
  };

  return (
    <div className='flex flex-col gap-6'>
      <div className='flex flex-wrap items-start justify-between gap-4'>
        <div>
          <h1 className='text-2xl font-semibold text-slate-900'>Мои доски</h1>
        </div>
        <Button onClick={openCreate}>Создать доску</Button>
      </div>

      <Alert message={boards.error} />

      {boards.isLoading ? (
        <p className='text-sm text-slate-500'>Загрузка...</p>
      ) : boards.boards.length === 0 ? (
        <div className='rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500'>
          Пока нет досок.
        </div>
      ) : (
        <div className='flex flex-col gap-3'>
          {boards.boards.map(board => (
            <div
              key={board.id}
              className='flex items-center justify-between gap-4 rounded-lg border border-slate-200 bg-white px-4 py-3 shadow-sm'
            >
              <Link to={`/boards/${board.id}`} className='min-w-0 flex-1'>
                <h2 className='truncate text-lg font-semibold text-slate-900 hover:text-indigo-600'>{board.title}</h2>
              </Link>
              <div className='flex shrink-0 items-center gap-1'>
                <button
                  type='button'
                  className='rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-indigo-600'
                  onClick={() => openEdit(board)}
                  aria-label='Редактировать доску'
                  title='Редактировать'
                >
                  <PencilIcon />
                </button>
                <button
                  type='button'
                  className='rounded-md p-2 text-slate-500 hover:bg-red-50 hover:text-red-600'
                  onClick={() => void handleDelete(board)}
                  aria-label='Удалить доску'
                  title='Удалить'
                >
                  <TrashIcon />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <BoardModal
        isOpen={isModalOpen}
        board={editingBoard}
        onClose={() => setIsModalOpen(false)}
        onCreate={handleCreate}
        onUpdate={boards.update}
      />
    </div>
  );
}
