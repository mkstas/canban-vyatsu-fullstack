import { Modal } from '../../../shared/ui';
import type { Board } from '../../../entities/board';
import { BoardForm } from './BoardForm';

type Props = {
  isOpen: boolean;
  board?: Board | null;
  onClose: () => void;
  onCreate: (input: { title: string }) => Promise<unknown>;
  onUpdate: (id: number, input: { title: string }) => Promise<unknown>;
};

export function BoardModal({ isOpen, board, onClose, onCreate, onUpdate }: Props) {
  const isEdit = Boolean(board);

  return (
    <Modal title={isEdit ? 'Редактировать доску' : 'Новая доска'} isOpen={isOpen} onClose={onClose}>
      <BoardForm
        key={board?.id ?? 'new'}
        initial={board ? { title: board.title } : undefined}
        submitLabel={isEdit ? 'Сохранить' : 'Создать'}
        onSubmit={input => (board ? onUpdate(board.id, input) : onCreate(input))}
        onDone={onClose}
        onCancel={onClose}
      />
    </Modal>
  );
}
