import { Modal } from '../../../shared/ui';
import type { Card } from '../../../entities/card';
import { CardForm } from './CardForm';

type Props = {
  isOpen: boolean;
  columnId: number | null;
  card?: Card | null;
  onClose: () => void;
  onCreate: (input: { column_id: number; title: string }) => Promise<unknown>;
  onUpdate: (id: number, input: { title: string }) => Promise<unknown>;
};

export function CardModal({ isOpen, columnId, card, onClose, onCreate, onUpdate }: Props) {
  const isEdit = Boolean(card);

  return (
    <Modal title={isEdit ? 'Редактировать карточку' : 'Новая карточка'} isOpen={isOpen} onClose={onClose}>
      <CardForm
        key={card?.id ?? `new-${columnId ?? 'none'}`}
        initial={card ? { title: card.title } : undefined}
        submitLabel={isEdit ? 'Сохранить' : 'Создать'}
        onSubmit={input =>
          card ? onUpdate(card.id, input) : onCreate({ column_id: columnId as number, title: input.title })
        }
        onDone={onClose}
        onCancel={onClose}
      />
    </Modal>
  );
}
