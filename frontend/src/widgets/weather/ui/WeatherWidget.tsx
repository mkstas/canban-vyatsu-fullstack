import { useState } from 'react';
import type { FormEvent } from 'react';
import { useWeather } from '../../../entities/weather';
import { Alert, Button } from '../../../shared/ui';

function formatDate(value: string) {
  return new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short' }).format(new Date(`${value}T12:00:00`));
}

export function WeatherWidget() {
  const { forecast, isLoading, error, load } = useWeather();
  const [city, setCity] = useState('');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void load(city);
  };

  return (
    <section className='rounded-lg border border-slate-200 bg-white p-4 shadow-sm'>
      <div className='flex flex-wrap items-start justify-between gap-3'>
        <div>
          <h2 className='text-base font-semibold text-slate-900'>Погода{forecast ? ` · ${forecast.city}` : ''}</h2>
        </div>
        <form onSubmit={handleSubmit} className='flex items-center gap-2'>
          <input
            type='text'
            value={city}
            onChange={event => setCity(event.target.value)}
            placeholder='Город'
            aria-label='Город для прогноза погоды'
            className='w-36 rounded-md border border-slate-300 px-3 py-2 text-sm shadow-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200'
          />
          <Button type='submit' variant='secondary' isLoading={isLoading} className='px-3 py-2'>
            Обновить
          </Button>
        </form>
      </div>

      <Alert message={error} />

      {isLoading && !forecast ? (
        <p className='mt-4 text-sm text-slate-500'>Загрузка...</p>
      ) : !forecast || forecast.days.length === 0 ? (
        <p className='mt-4 text-sm text-slate-500'>Прогноз недоступен.</p>
      ) : (
        <div className='mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5'>
          {forecast.days.map(day => (
            <article key={day.date} className='rounded-md border border-slate-200 bg-slate-50 p-3'>
              <p className='text-xs font-medium text-slate-500'>{formatDate(day.date)}</p>
              <p className='mt-1 text-lg font-semibold text-slate-900'>{day.avg_temperature.toFixed(1)} °C</p>
              <p className='text-sm capitalize text-slate-600'>{day.description}</p>
              <p className='mt-2 text-xs text-slate-500'>Влажность {day.humidity}%</p>
              <p className='mt-2 text-xs text-slate-500'>Ветер {day.wind_speed.toFixed(1)} м/с</p>
            </article>
          ))}
        </div>
      )}

      {forecast?.stale && <p className='mt-2 text-xs text-amber-600'>Показаны устаревшие данные из кэша.</p>}
    </section>
  );
}
