import { useState } from 'react';
import type { SubmitEvent } from 'react';
import { ApiError, formatParameterErrors, formatRequestError } from '../../../shared/lib/api';
import type { Column } from '../../../entities/column';

type Props = {
  initial?: Pick<Column, 'title' | 'color'>;
  onSubmit: (input: { title: string; color: string | null }) => Promise<unknown>;
  onDone: () => void;
};

export function useColumnForm({ initial, onSubmit, onDone }: Props) {
  const [values, setValues] = useState({
    title: initial?.title ?? '',
    color: initial?.color ?? '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const setValue = (name: string, value: string) => {
    setValues(previous => ({ ...previous, [name]: value }));
    setErrors(previous => {
      const next = { ...previous };
      delete next[name];
      return next;
    });
  };

  const submit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError('');
    setErrors({});
    setIsSubmitting(true);
    try {
      await onSubmit({ title: values.title, color: values.color.trim() || null });
      onDone();
    } catch (error) {
      if (error instanceof ApiError) {
        const parameterErrors = formatParameterErrors(error.parameterErrors);
        setErrors(parameterErrors);
        setFormError(
          Object.keys(parameterErrors).length > 0
            ? 'Не удалось выполнить запрос. Попробуйте ещё раз.'
            : formatRequestError(error),
        );
      } else {
        setFormError('Не удалось выполнить запрос. Попробуйте ещё раз.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return { values, errors, formError, isSubmitting, setValue, submit };
}
