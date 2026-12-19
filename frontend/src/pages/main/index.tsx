import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { BoardModal, useBoards } from '../../features/boards';
import { Alert, Button } from '../../shared/ui';
import type { Board } from '../../shared/types';

export function MainPage() {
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
        <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-3'>
          {boards.boards.map(board => (
            <div key={board.id} className='rounded-lg border border-slate-200 bg-white p-4 shadow-sm'>
              <Link to={`/boards/${board.id}`} className='block'>
                <h2 className='text-lg font-semibold text-slate-900 hover:text-indigo-600'>{board.title}</h2>
              </Link>
              <div className='mt-4 flex gap-3'>
                <button
                  type='button'
                  className='text-sm text-indigo-600 hover:text-indigo-700'
                  onClick={() => openEdit(board)}
                >
                  Редактировать
                </button>
                <button
                  type='button'
                  className='text-sm text-red-600 hover:text-red-700'
                  onClick={() => void handleDelete(board)}
                >
                  Удалить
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
