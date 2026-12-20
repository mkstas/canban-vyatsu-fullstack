import { useState } from 'react';
import { useBoardColumns } from '../../../entities/column';
import { useBoardCards } from '../../../entities/card';
import { CreateColumnModal } from '../../../features/create-column';
import { CardModal } from '../../../features/create-card';
import { Alert, Button } from '../../../shared/ui';
import type { Column } from '../../../entities/column';
import type { Card } from '../../../entities/card';

type Props = {
  boardId: number;
  boardTitle: string;
  onEditBoard: () => void;
};

function PlusIcon() {
  return (
    <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8' className='size-4' aria-hidden='true'>
      <path strokeLinecap='round' strokeLinejoin='round' d='M12 4.5v15m7.5-7.5h-15' />
    </svg>
  );
}

function PencilIcon({ className = 'size-5' }: { className?: string }) {
  return (
    <svg
      viewBox='0 0 24 24'
      fill='none'
      stroke='currentColor'
      strokeWidth='1.8'
      className={className}
      aria-hidden='true'
    >
      <path
        strokeLinecap='round'
        strokeLinejoin='round'
        d='m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L7.5 19.154 3 20.25l1.096-4.5L16.862 4.487Z'
      />
    </svg>
  );
}

function DotsIcon() {
  return (
    <svg viewBox='0 0 24 24' fill='currentColor' className='size-5' aria-hidden='true'>
      <circle cx='12' cy='5' r='1.5' />
      <circle cx='12' cy='12' r='1.5' />
      <circle cx='12' cy='19' r='1.5' />
    </svg>
  );
}

function ArrowLeftIcon() {
  return (
    <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8' className='size-4' aria-hidden='true'>
      <path strokeLinecap='round' strokeLinejoin='round' d='M15.75 19.5 8.25 12l7.5-7.5' />
    </svg>
  );
}

function ArrowRightIcon() {
  return (
    <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8' className='size-4' aria-hidden='true'>
      <path strokeLinecap='round' strokeLinejoin='round' d='m8.25 4.5 7.5 7.5-7.5 7.5' />
    </svg>
  );
}

export function BoardColumns({ boardId, boardTitle, onEditBoard }: Props) {
  const columns = useBoardColumns(boardId);
  const cards = useBoardCards(boardId);
  const [isColumnModalOpen, setIsColumnModalOpen] = useState(false);
  const [editingColumn, setEditingColumn] = useState<Column | null>(null);
  const [isCardModalOpen, setIsCardModalOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<Card | null>(null);
  const [cardColumnId, setCardColumnId] = useState<number | null>(null);
  const [dragOverColumnId, setDragOverColumnId] = useState<number | null>(null);
  const [menuColumnId, setMenuColumnId] = useState<number | null>(null);
  const [menuCardId, setMenuCardId] = useState<number | null>(null);

  const openCreateColumn = () => {
    setEditingColumn(null);
    setIsColumnModalOpen(true);
  };

  const openEditColumn = (column: Column) => {
    setEditingColumn(column);
    setIsColumnModalOpen(true);
  };

  const openCreateCard = (columnId: number) => {
    setEditingCard(null);
    setCardColumnId(columnId);
    setIsCardModalOpen(true);
  };

  const openEditCard = (card: Card) => {
    setEditingCard(card);
    setCardColumnId(card.column_id);
    setIsCardModalOpen(true);
  };

  const handleDeleteColumn = async (column: Column) => {
    if (!window.confirm(`Удалить колонку «${column.title}»?`)) return;
    await columns.remove(column.id);
  };

  const handleDeleteCard = async (card: Card) => {
    if (!window.confirm(`Удалить карточку «${card.title}»?`)) return;
    await cards.remove(card.id);
  };

  const handleDrop = async (columnId: number) => {
    const raw = window.sessionStorage.getItem('drag-card-id');
    window.sessionStorage.removeItem('drag-card-id');
    setDragOverColumnId(null);
    const cardId = Number(raw);
    if (!Number.isFinite(cardId)) return;
    await cards.moveToColumn(cardId, columnId);
  };

  return (
    <div className='flex flex-col gap-4'>
      {(menuColumnId !== null || menuCardId !== null) && (
        <div
          className='fixed inset-0 z-10'
          onClick={() => {
            setMenuColumnId(null);
            setMenuCardId(null);
          }}
        />
      )}

      <div className='flex flex-wrap items-center justify-between gap-3'>
        <h1 className='min-w-0 text-2xl font-semibold text-slate-900'>{boardTitle}</h1>
        <div className='flex flex-wrap items-center gap-2'>
          <button
            type='button'
            className='rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-indigo-600'
            onClick={onEditBoard}
            aria-label='Редактировать доску'
            title='Редактировать доску'
          >
            <PencilIcon />
          </button>
          <Button onClick={openCreateColumn} className='gap-2'>
            Добавить колонку
            <PlusIcon />
          </Button>
        </div>
      </div>

      <Alert message={columns.error} />
      <Alert message={cards.error} />

      {columns.isLoading || cards.isLoading ? (
        <p className='text-sm text-slate-500'>Загрузка...</p>
      ) : columns.columns.length === 0 ? (
        <div className='rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500'>
          В этой доске пока нет колонок.
        </div>
      ) : (
        <div className='grid gap-4 md:grid-cols-2 xl:grid-cols-4'>
          {columns.columns.map((column, index) => {
            const columnCards = cards.cards.filter(card => card.column_id === column.id);
            const isOver = dragOverColumnId === column.id;

            return (
              <div key={column.id} className='flex flex-col gap-2'>
                <div className='flex items-center justify-between px-1'>
                  <button
                    type='button'
                    className='rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-30'
                    onClick={() => void columns.move(column.id, 'left')}
                    disabled={index === 0}
                    aria-label='Переместить колонку влево'
                    title='Влево'
                  >
                    <ArrowLeftIcon />
                  </button>
                  <button
                    type='button'
                    className='rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-30'
                    onClick={() => void columns.move(column.id, 'right')}
                    disabled={index === columns.columns.length - 1}
                    aria-label='Переместить колонку вправо'
                    title='Вправо'
                  >
                    <ArrowRightIcon />
                  </button>
                </div>

                <div
                  className={`rounded-lg border border-dashed p-2 ${!column.color && isOver ? 'bg-indigo-50' : ''}`}
                  style={
                    column.color
                      ? { borderColor: `#${column.color}`, backgroundColor: `#${column.color}${isOver ? '33' : '1A'}` }
                      : { borderColor: isOver ? '#818cf8' : '#cbd5e1' }
                  }
                  onDragOver={event => {
                    event.preventDefault();
                    setDragOverColumnId(column.id);
                  }}
                  onDragLeave={() => setDragOverColumnId(current => (current === column.id ? null : current))}
                  onDrop={event => {
                    event.preventDefault();
                    void handleDrop(column.id);
                  }}
                >
                  <div className='flex items-start justify-between gap-3'>
                    <div className='flex min-w-0 items-center gap-2'>
                      <h2 className='truncate font-semibold text-slate-900'>{column.title}</h2>
                      {column.color && (
                        <span
                          className='inline-block size-3 shrink-0 rounded-full border border-slate-300'
                          style={{ backgroundColor: `#${column.color}` }}
                          title={`#${column.color}`}
                        />
                      )}
                    </div>
                    <div className='relative'>
                      <button
                        type='button'
                        className='rounded-md p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-700'
                        onClick={() => {
                          setMenuCardId(null);
                          setMenuColumnId(current => (current === column.id ? null : column.id));
                        }}

                        aria-label='Действия с колонкой'
                        title='Действия'
                      >
                        <DotsIcon />
                      </button>
                      {menuColumnId === column.id && (
                        <div className='absolute right-0 top-8 z-20 w-40 rounded-md border border-slate-200 bg-white py-1 shadow-lg'>
                          <button
                            type='button'
                            className='flex w-full px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50'
                            onClick={() => {
                              setMenuColumnId(null);
                              openEditColumn(column);
                            }}
                          >
                            Редактировать
                          </button>
                          <button
                            type='button'
                            className='flex w-full px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50'
                            onClick={() => {
                              setMenuColumnId(null);
                              void handleDeleteColumn(column);
                            }}
                          >
                            Удалить
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className='mt-4 flex flex-col gap-2'>
                    {columnCards.map(card => (
                      <div
                        key={card.id}
                        draggable
                        onDragStart={event => {
                          event.dataTransfer.effectAllowed = 'move';
                          event.dataTransfer.setData('text/plain', String(card.id));
                          window.sessionStorage.setItem('drag-card-id', String(card.id));
                        }}
                        onDragEnd={() => {
                          window.sessionStorage.removeItem('drag-card-id');
                          setDragOverColumnId(null);
                        }}
                        className='relative cursor-grab rounded-md border border-slate-200 bg-white p-3 active:cursor-grabbing'
                      >
                        <div className='flex items-start justify-between gap-2'>
                          <p className='min-w-0 flex-1 text-sm font-medium text-slate-900'>{card.title}</p>
                          <div className='relative shrink-0'>
                            <button
                              type='button'
                              className='rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-700'
                              onClick={() => {
                                setMenuColumnId(null);
                                setMenuCardId(current => (current === card.id ? null : card.id));
                              }}
                              aria-label='Действия с карточкой'
                              title='Действия'
                            >
                              <DotsIcon />
                            </button>
                            {menuCardId === card.id && (
                              <div className='absolute right-0 top-7 z-20 w-40 rounded-md border border-slate-200 bg-white py-1 shadow-lg'>
                                <button
                                  type='button'
                                  className='flex w-full px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50'
                                  onClick={() => {
                                    setMenuCardId(null);
                                    openEditCard(card);
                                  }}
                                >
                                  Редактировать
                                </button>
                                <button
                                  type='button'
                                  className='flex w-full px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50'
                                  onClick={() => {
                                    setMenuCardId(null);
                                    void handleDeleteCard(card);
                                  }}
                                >
                                  Удалить
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <button
                    type='button'
                    className='mt-3 w-full rounded-md border border-dashed border-slate-300 px-3 py-2 text-sm text-slate-600 hover:border-indigo-300 hover:text-indigo-600'
                    onClick={() => openCreateCard(column.id)}
                  >
                    + Добавить карточку
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <CreateColumnModal
        isOpen={isColumnModalOpen}
        column={editingColumn}
        onClose={() => setIsColumnModalOpen(false)}
        onCreate={columns.create}
        onUpdate={columns.update}
      />

      <CardModal
        isOpen={isCardModalOpen}
        columnId={cardColumnId}
        card={editingCard}
        onClose={() => setIsCardModalOpen(false)}
        onCreate={cards.create}
        onUpdate={cards.update}
      />
    </div>
  );
}
