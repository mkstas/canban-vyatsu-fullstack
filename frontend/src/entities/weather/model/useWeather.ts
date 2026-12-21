import { useEffect } from 'react';
import { useWeatherStore } from './weather-store';

export function useWeather() {
  const store = useWeatherStore();
  const load = useWeatherStore(state => state.load);

  useEffect(() => {
    void load();
  }, [load]);

  return store;
}
