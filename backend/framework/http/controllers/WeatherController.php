<?php declare(strict_types=1);

namespace Framework\Http\Controllers;

use Framework\Extensions\Config;
use Framework\Http\ControllerBase;
use Framework\Http\Routing\HttpRequest;
use Framework\Http\Routing\HttpResponse;
use Framework\Services\OpenWeatherClient;
use Framework\Services\OpenWeatherException;
use Framework\Services\WeatherCityNotFoundException;
use Framework\Services\WeatherService;

final class WeatherController extends ControllerBase
{
    public function index(HttpRequest $request): HttpResponse
    {
        $fallback = (string) Config::boot()->get('weather_forecast.fallback_city', 'Kirov');
        $city     = trim((string) ($request->query('city') ?: $fallback));

        if ($city === '') {
            return $this->json(['message' => 'Validation failed.'], 422);
        }

        try {
            $forecast = (new WeatherService(new OpenWeatherClient()))->forecast($city);

            return $this->json($forecast);
        } catch (WeatherCityNotFoundException) {
            return $this->json(['message' => 'City not found.'], 404);
        } catch (OpenWeatherException) {
            return $this->json(['message' => 'Weather service is unavailable.'], 502);
        }
    }
}
