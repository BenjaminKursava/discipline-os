<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// Materialize each day's recurring tasks just after midnight.
Schedule::command('tasks:generate-recurring')
    ->dailyAt('00:05')
    ->withoutOverlapping();

// Dispatch task/inactivity reminders every 5 minutes.
Schedule::command('notifications:dispatch-reminders')
    ->everyFiveMinutes()
    ->withoutOverlapping();
