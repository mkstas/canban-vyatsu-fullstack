<?php declare(strict_types=1);

use Illuminate\Database\Capsule\Manager as Capsule;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;

return new class extends Migration {
    public function up(): void
    {
        Capsule::schema()->create('weather_forecasts', function(Blueprint $table) {
            $table->increments('weather_forecast_id');
            $table->string('city', 100);
            $table->string('city_name', 150);
            $table->date('forecast_date');
            $table->decimal('avg_temperature', 5, 2);
            $table->string('description', 150);
            $table->unsignedSmallInteger('humidity');
            $table->decimal('wind_speed', 6, 2);
            $table->timestamp('fetched_at');
            $table->timestamps();
            $table->unique(['city', 'forecast_date'], 'idx_weather_city_date');
            $table->index('fetched_at', 'idx_weather_fetched_at');
        });
    }

    public function down(): void
    {
        Capsule::schema()->dropIfExists('weather_forecasts');
    }
};
