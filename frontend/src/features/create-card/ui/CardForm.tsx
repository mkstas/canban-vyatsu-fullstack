import { Alert, Button, Input } from '../../../shared/ui';
import { useCardForm } from '../model/useCardForm';
import type { Card } from '../../../entities/card';

type Props = {
  initial?: Pick<Card, 'title'>;
  submitLabel: string;
  onSubmit: (input: { title: string }) => Promise<unknown>;
  onDone: () => void;
  onCancel: () => void;
};

export function CardForm({ initial, submitLabel, onSubmit, onDone, onCancel }: Props) {
  const { values, errors, formError, isSubmitting, setValue, submit } = useCardForm({ initial, onSubmit, onDone });

  return (
    <form className='flex flex-col gap-4' onSubmit={submit} noValidate>
      <Alert message={formError} />
      <Input
        name='title'
        label='Название карточки'
        value={values.title}
        onChange={setValue}
        error={errors.title}
        placeholder='Новая задача'
        autoComplete='off'
      />
      <div className='flex justify-end gap-2'>
        <Button type='button' variant='secondary' onClick={onCancel}>
          Отмена
        </Button>
        <Button type='submit' isLoading={isSubmitting}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
