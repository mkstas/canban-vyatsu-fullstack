import { Alert, Button, Input } from '../../../shared/ui';
import { useColumnForm } from '../model/useColumnForm';
import type { Column } from '../../../entities/column';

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

      <div className='flex flex-col gap-1'>
        <label htmlFor='column-color' className='text-sm font-medium text-slate-700'>
          Цвет
        </label>
        <div className='flex items-center gap-3'>
          <input
            id='column-color'
            name='color'
            type='color'
            value={values.color ? `#${values.color}` : '#e2e8f0'}
            onChange={event => setValue('color', event.target.value.replace('#', ''))}
            className='h-10 w-14 cursor-pointer rounded border border-slate-300 bg-white p-1'
            aria-label='Цвет колонки'
          />
          <span className='text-sm text-slate-500'>{values.color ? `#${values.color}` : 'Не выбран'}</span>
          {values.color && (
            <button
              type='button'
              className='text-sm text-slate-500 hover:text-slate-700'
              onClick={() => setValue('color', '')}
            >
              Сбросить
            </button>
          )}
        </div>
        {errors.color && <p className='text-sm text-red-600'>{errors.color}</p>}
      </div>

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
