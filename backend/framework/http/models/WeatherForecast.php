<?php declare(strict_types=1);

namespace Framework\Http\Models;

use Illuminate\Database\Eloquent\Model;

class WeatherForecast extends Model
{
    public const CREATED_AT = 'created_at';
    public const UPDATED_AT = 'updated_at';

    protected $table = 'weather_forecasts';

    protected $primaryKey = 'weather_forecast_id';

    protected $fillable = [
        'city',
        'city_name',
        'forecast_date',
        'avg_temperature',
        'description',
        'humidity',
        'wind_speed',
        'fetched_at',
    ];

    protected $casts = [
        'forecast_date'  => 'date:Y-m-d',
        'avg_temperature' => 'float',
        'humidity'       => 'integer',
        'wind_speed'     => 'float',
        'fetched_at'     => 'datetime',
    ];
}
