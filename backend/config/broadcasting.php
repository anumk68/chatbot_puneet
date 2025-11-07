<?php

return [

    'default' => env('BROADCAST_DRIVER', 'null'),

    // 'connections' => [

    //     'pusher' => [
    //         'driver' => 'pusher',
    //         'key' => env('PUSHER_APP_KEY'),
    //         'secret' => env('PUSHER_APP_SECRET'),
    //         'app_id' => env('PUSHER_APP_ID'),
    //         'options' => [
    //             'cluster' => env('PUSHER_APP_CLUSTER'),
    //             'useTLS' => true,
    //         ],
    //     ],

    //     'log' => [
    //         'driver' => 'log',
    //     ],

    //     'null' => [
    //         'driver' => 'null',
    //     ],

    // ],
    'connections' => [

    'pusher' => [
        'driver' => 'pusher',
        'key' => env('PUSHER_APP_KEY'),
        'secret' => env('PUSHER_APP_SECRET'),
        'app_id' => env('PUSHER_APP_ID'),
        'options' => [
            'cluster' => env('PUSHER_APP_CLUSTER'),
            'useTLS' => true,
        ],
    ],

    // 👇 ADD THIS
    'redis' => [
        'driver' => 'redis',
        'connection' => 'default',
    ],

    'log' => [
        'driver' => 'log',
    ],

    'null' => [
        'driver' => 'null',
    ],
],


];

