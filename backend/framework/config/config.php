<?php declare(strict_types=1);

return [
    'dev' => [
        'db' => [
            'host'     => 'enc:82tpmXPra9Gcvx0m9NQjJJHSKoaQiki37jXjWh5ecXgDPIf4',
            'port'     => 'enc:PLgzVMRaDDFE3qLo0szWjbO/mQTOLiA0+sfl7FtBkV8=',
            'database' => 'enc:+zfq0u29voKrDi5uL+euLVFdBh9fOlNM8rjOVuglrIkhcg==',
            'username' => 'enc:ogLJI85Kd28q+vnHX7jrF3x/ISf2Cz/aha/W7MV5oeE=',
            'password' => 'enc:ogLJI85Kd28q+vnHX7jrF3x/ISf2Cz/aha/W7MV5oeE=',
        ],

        'session' => [
            'cookie'    => 'enc:LlimZiLlLtyStJwRL/yk1TBH5t8+y1cFXOCM4cXZD4yS3sKaK4tgRgk1',
            'lifetime'  => 604800,
            'idle'      => 7200,
            'secure'    => false,
            'same_site' => 'Lax'
        ],

        'weather_forecast' => [
            'key'           => 'enc:WfNkEn/fSPGJ6nftEzhiZBFPMCIRZEUMmFOIHodqsPiU7uavlazaGkDtCAiadKUSgJ5wybHfFmJGGboS',
            'fallback_city' => 'Kirov',
            'language'      => 'ru',
            'cache_ttl'     => 3600
        ],
    ]
];
