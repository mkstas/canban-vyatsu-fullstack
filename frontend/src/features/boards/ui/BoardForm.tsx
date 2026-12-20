import { Alert, Button, Input } from '../../../shared/ui';
import { useBoardForm } from '../../../entities/board';
import type { Board } from '../../../entities/board';

type Props = {
  initial?: Pick<Board, 'title'>;
  submitLabel: string;
  onSubmit: (input: { title: string }) => Promise<unknown>;
  onDone: () => void;
  onCancel: () => void;
};

export function BoardForm({ initial, submitLabel, onSubmit, onDone, onCancel }: Props) {
  const { values, errors, formError, isSubmitting, setValue, submit } = useBoardForm({ initial, onSubmit, onDone });

  return (
    <form className='flex flex-col gap-4' onSubmit={submit} noValidate>
      <Alert message={formError} />
      <Input
        name='title'
        label='Название доски'
        value={values.title}
        onChange={setValue}
        error={errors.title}
        placeholder='Мой проект'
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
