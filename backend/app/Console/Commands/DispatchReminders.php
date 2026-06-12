<?php

namespace App\Console\Commands;

use App\Models\User;
use App\Services\ReminderService;
use Illuminate\Console\Command;

class DispatchReminders extends Command
{
    protected $signature = 'notifications:dispatch-reminders';

    protected $description = 'Generate task/inactivity reminders for all users';

    public function handle(ReminderService $service): int
    {
        $total = 0;

        User::query()->chunk(100, function ($users) use ($service, &$total) {
            foreach ($users as $user) {
                $total += $service->generateFor($user);
            }
        });

        $this->info("Dispatched {$total} reminder(s).");

        return self::SUCCESS;
    }
}
