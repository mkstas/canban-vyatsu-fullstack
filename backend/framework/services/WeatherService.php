<?php declare(strict_types=1);

namespace Framework\Services;

use Framework\Extensions\Config;
use Framework\Http\Models\WeatherForecast;
use Illuminate\Database\Capsule\Manager as Capsule;

final class WeatherService
{
    private const DAYS = 5;

    public function __construct(private OpenWeatherClient $client)
    {
    }

    public function forecast(string $cityQuery): array
    {
        $cityKey = mb_strtolower(trim($cityQuery));

        if ($cityKey === '') {
            throw new WeatherCityNotFoundException();
        }

        $cached = $this->readCache($cityKey);

        if ($cached !== null) {
            return $cached;
        }

        try {
            $city     = $this->client->resolveCity($cityQuery);
            $response = $this->client->forecast($city['lat'], $city['lon']);
            $days     = $this->aggregate($response, $city['timezone']);
            $this->storeCache($cityKey, $city['name'], $days);
        } catch (OpenWeatherException | WeatherCityNotFoundException $exception) {
            $stale = $this->readCache($cityKey, false);

            if ($stale !== null) {
                return $stale;
            }

            throw $exception;
        }

        return $this->readCache($cityKey) ?? [
            'city'       => $city['name'],
            'days'       => $days,
            'cached'     => false,
            'stale'      => false,
            'fetched_at' => null,
        ];
    }

    private function readCache(string $cityKey, bool $requireFresh = true): ?array
    {
        $rows = WeatherForecast::query()
            ->where('city', $cityKey)
            ->orderBy('forecast_date')
            ->get();

        if ($rows->isEmpty()) {
            return null;
        }

        $fetchedAt = $rows->first()->fetched_at;
        $ttl       = (int) Config::boot()->get('weather_forecast.cache_ttl', 3600);
        $isFresh   = $fetchedAt !== null && $fetchedAt->getTimestamp() > time() - $ttl;

        if ($requireFresh && !$isFresh) {
            return null;
        }

        $days = $rows->map(fn (WeatherForecast $row) => [
            'date'            => $row->forecast_date->toDateString(),
            'avg_temperature' => (float) $row->avg_temperature,
            'description'     => (string) $row->description,
            'humidity'        => (int) $row->humidity,
            'wind_speed'      => (float) $row->wind_speed,
        ])->all();

        return [
            'city'       => (string) $rows->first()->city_name,
            'days'       => $days,
            'cached'     => true,
            'stale'      => !$isFresh,
            'fetched_at' => $fetchedAt?->toIso8601String(),
        ];
    }

    private function storeCache(string $cityKey, string $cityName, array $days): void
    {
        $fetchedAt = date('Y-m-d H:i:s');
        $dates     = array_column($days, 'date');

        Capsule::connection()->transaction(function () use ($cityKey, $cityName, $days, $dates, $fetchedAt) {
            foreach ($days as $day) {
                WeatherForecast::query()->updateOrCreate(
                    ['city' => $cityKey, 'forecast_date' => $day['date']],
                    [
                        'city_name'       => $cityName,
                        'avg_temperature' => $day['avg_temperature'],
                        'description'     => $day['description'],
                        'humidity'        => $day['humidity'],
                        'wind_speed'      => $day['wind_speed'],
                        'fetched_at'      => $fetchedAt,
                    ],
                );
            }

            WeatherForecast::query()
                ->where('city', $cityKey)
                ->whereNotIn('forecast_date', $dates)
                ->delete();
        });
    }

    private function aggregate(array $response, int $timezoneOffset): array
    {
        $groups = [];

        foreach ($response['list'] as $item) {
            if (!is_array($item)) {
                continue;
            }

            $main    = $item['main'] ?? null;
            $wind    = $item['wind'] ?? null;
            $weather = $item['weather'][0] ?? null;
            $dt      = $item['dt'] ?? null;

            if (!is_array($main) || !is_array($wind) || !is_array($weather) || !is_numeric($dt)) {
                continue;
            }

            $temp        = $main['temp'] ?? null;
            $humidity    = $main['humidity'] ?? null;
            $windSpeed   = $wind['speed'] ?? null;
            $description = $weather['description'] ?? null;

            if (!is_numeric($temp) || !is_numeric($humidity) || !is_numeric($windSpeed) || !is_string($description)) {
                continue;
            }

            $date              = gmdate('Y-m-d', (int) $dt + $timezoneOffset);
            $groups[$date][]   = [
                'temp'        => (float) $temp,
                'humidity'    => (float) $humidity,
                'wind'        => (float) $windSpeed,
                'description' => $description,
            ];
        }

        ksort($groups);

        if ($groups === []) {
            throw new OpenWeatherException('Empty forecast response');
        }

        $days = [];

        foreach (array_slice($groups, 0, self::DAYS, true) as $date => $entries) {
            $count = count($entries);

            $days[] = [
                'date'            => (string) $date,
                'avg_temperature' => round(array_sum(array_column($entries, 'temp')) / $count, 1),
                'description'     => $this->mostCommonDescription($entries),
                'humidity'        => (int) round(array_sum(array_column($entries, 'humidity')) / $count),
                'wind_speed'      => round(array_sum(array_column($entries, 'wind')) / $count, 1),
            ];
        }

        return $days;
    }

    private function mostCommonDescription(array $entries): string
    {
        $counts = [];

        foreach ($entries as $entry) {
            $description       = (string) ($entry['description'] ?? '');
            $counts[$description] = ($counts[$description] ?? 0) + 1;
        }

        arsort($counts);

        return (string) array_key_first($counts);
    }
}
