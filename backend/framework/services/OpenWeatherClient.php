<?php declare(strict_types=1);

namespace Framework\Services;

use Framework\Extensions\Config;

final class OpenWeatherClient
{
    private const BASE_URL = 'https://api.openweathermap.org';

    private string $apiKey;

    private string $language;

    public function __construct()
    {
        $key = Config::boot()->get('weather_forecast.key');

        if (!is_string($key) || $key === '') {
            throw new OpenWeatherException('OpenWeather key is not configured');
        }

        $this->apiKey   = $key;
        $this->language = (string) Config::boot()->get('weather_forecast.language', 'ru');
    }

    public function resolveCity(string $query): array
    {
        $url = self::BASE_URL . '/geo/1.0/direct?' . http_build_query([
            'q'     => $query,
            'limit' => 1,
            'lang'  => $this->language,
            'appid' => $this->apiKey,
        ]);

        $data = $this->getJson($url);
        $city = $data[0] ?? null;

        if (!is_array($city) || !isset($city['lat'], $city['lon'])) {
            throw new WeatherCityNotFoundException();
        }

        $localNames = $city['local_names'] ?? null;
        $name       = is_array($localNames)
            ? (string) ($localNames[$this->language] ?? $city['name'] ?? $query)
            : (string) ($city['name'] ?? $query);

        return [
            'name'     => $name,
            'lat'      => (float) $city['lat'],
            'lon'      => (float) $city['lon'],
            'timezone' => (int) ($city['timezone'] ?? 0),
        ];
    }

    public function forecast(float $lat, float $lon): array
    {
        $url = self::BASE_URL . '/data/2.5/forecast?' . http_build_query([
            'lat'   => $lat,
            'lon'   => $lon,
            'units' => 'metric',
            'lang'  => $this->language,
            'appid' => $this->apiKey,
        ]);

        $data = $this->getJson($url);

        if (!isset($data['list']) || !is_array($data['list'])) {
            throw new OpenWeatherException('Invalid forecast response');
        }

        return $data;
    }

    private function getJson(string $url): array
    {
        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT        => 15,
            CURLOPT_CONNECTTIMEOUT => 5,
            CURLOPT_USERAGENT      => 'canban-weather/1.0',
        ]);

        $body   = curl_exec($ch);
        $status = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $error  = curl_error($ch);

        if (!is_string($body) || $error !== '') {
            throw new OpenWeatherException('OpenWeather request failed');
        }

        if ($status < 200 || $status >= 300) {
            throw new OpenWeatherException('OpenWeather request failed with status ' . $status);
        }

        $data = json_decode($body, true);

        if (!is_array($data)) {
            throw new OpenWeatherException('Invalid OpenWeather response');
        }

        return $data;
    }
}
