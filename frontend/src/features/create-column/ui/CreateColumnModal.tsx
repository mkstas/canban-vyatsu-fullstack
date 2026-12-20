import { Modal } from '../../../shared/ui';
import type { Column } from '../../../entities/column';
import { CreateColumnForm } from './CreateColumnForm';

type Props = {
  isOpen: boolean;
  column?: Column | null;
  onClose: () => void;
  onCreate: (input: { title: string; color: string | null }) => Promise<unknown>;
  onUpdate: (id: number, input: { title: string; color: string | null }) => Promise<unknown>;
};

export function CreateColumnModal({ isOpen, column, onClose, onCreate, onUpdate }: Props) {
  const isEdit = Boolean(column);

  return (
    <Modal title={isEdit ? 'Редактировать колонку' : 'Новая колонка'} isOpen={isOpen} onClose={onClose}>
      <CreateColumnForm
        key={column?.id ?? 'new'}
        initial={column ? { title: column.title, color: column.color } : undefined}
        submitLabel={isEdit ? 'Сохранить' : 'Создать'}
        onSubmit={input => (column ? onUpdate(column.id, input) : onCreate(input))}
        onDone={onClose}
        onCancel={onClose}
      />
    </Modal>
  );
}
