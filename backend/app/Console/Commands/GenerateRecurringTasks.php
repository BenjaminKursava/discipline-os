<?php

namespace App\Console\Commands;

use App\Services\RecurringTaskGenerator;
use Illuminate\Console\Command;
use Illuminate\Support\Carbon;

class GenerateRecurringTasks extends Command
{
    /**
     * Optional --date=YYYY-MM-DD (defaults to today).
     */
    protected $signature = 'tasks:generate-recurring {--date= : The date to generate for (Y-m-d), defaults to today}';

    protected $description = 'Generate tasks from active recurring rules for a given day';

    public function handle(RecurringTaskGenerator $generator): int
    {
        $date = $this->option('date')
            ? Carbon::parse($this->option('date'))
            : Carbon::today();

        $count = $generator->generateForDate($date);

        $this->info("Generated {$count} task(s) for {$date->toDateString()}.");

        return self::SUCCESS;
    }
}
