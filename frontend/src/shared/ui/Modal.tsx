import type { ReactNode } from 'react';

type ModalProps = {
  title: string;
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
};

export function Modal({ title, isOpen, onClose, children }: ModalProps) {
  if (!isOpen) return null;

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4' onMouseDown={onClose}>
      <div className='w-full max-w-md rounded-lg bg-white p-6 shadow-xl' onMouseDown={event => event.stopPropagation()}>
        <div className='mb-4 flex items-center justify-between gap-4'>
          <h2 className='text-lg font-semibold text-slate-900'>{title}</h2>
          <button
            type='button'
            className='rounded px-2 py-1 text-sm text-slate-500 hover:bg-slate-100 hover:text-slate-700'
            onClick={onClose}
          >
            Закрыть
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
