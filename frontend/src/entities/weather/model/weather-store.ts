import { create } from 'zustand';
import { getWeather } from '../../../shared/lib/api';
import type { WeatherForecast } from '../../../shared/lib/api';

type WeatherState = {
  forecast: WeatherForecast | null;
  isLoading: boolean;
  error: string;
  load: (city?: string) => Promise<void>;
};

export const useWeatherStore = create<WeatherState>(set => ({
  forecast: null,
  isLoading: false,
  error: '',
  load: async city => {
    set({ isLoading: true, error: '' });
    try {
      const forecast = await getWeather(city);
      set({ forecast });
    } catch {
      set({ forecast: null, error: 'Не удалось загрузить прогноз погоды' });
    } finally {
      set({ isLoading: false });
    }
  },
}));
