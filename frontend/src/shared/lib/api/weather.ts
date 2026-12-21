import { request } from './api';

export type WeatherDay = {
  date: string;
  avg_temperature: number;
  description: string;
  humidity: number;
  wind_speed: number;
};

export type WeatherForecast = {
  city: string;
  days: WeatherDay[];
  cached: boolean;
  stale: boolean;
  fetched_at: string | null;
};

export function getWeather(city?: string): Promise<WeatherForecast> {
  const trimmed = city?.trim();
  const query = trimmed ? `?city=${encodeURIComponent(trimmed)}` : '';
  return request<WeatherForecast>(`/api/weather${query}`);
}
