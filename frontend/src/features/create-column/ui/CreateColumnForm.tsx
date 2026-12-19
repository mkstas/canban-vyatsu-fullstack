import { Alert, Button, Input } from '../../../shared/ui';
import { useColumnForm } from '../model/useColumnForm';
import type { Column } from '../../../shared/types';

type Props = {
  initial?: Pick<Column, 'title' | 'color'>;
  submitLabel: string;
  onSubmit: (input: { title: string; color: string | null }) => Promise<unknown>;
  onDone: () => void;
  onCancel: () => void;
};

export function CreateColumnForm({ initial, submitLabel, onSubmit, onDone, onCancel }: Props) {
  const { values, errors, formError, isSubmitting, setValue, submit } = useColumnForm({ initial, onSubmit, onDone });

  return (
    <form className='flex flex-col gap-4' onSubmit={submit} noValidate>
      <Alert message={formError} />
      <Input
        name='title'
        label='Название колонки'
        value={values.title}
        onChange={setValue}
        error={errors.title}
        placeholder='Например: В работе'
        autoComplete='off'
      />
      <Input
        name='color'
        label='Цвет (HEX, необязательно)'
        value={values.color}
        onChange={setValue}
        error={errors.color}
        placeholder='ff8800'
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
