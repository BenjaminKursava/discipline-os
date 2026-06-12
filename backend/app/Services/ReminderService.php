<?php

namespace App\Services;

use App\Models\Task;
use App\Models\User;
use App\Notifications\ReminderNotification;
use Illuminate\Support\Carbon;

/**
 * Generates in-app reminders for a user (upcoming tasks, missed tasks,
 * inactivity). Idempotent within a window — avoids duplicate reminders by
 * checking recent notifications for the same task/type.
 */
class ReminderService
{
    /** @return int number of reminders created */
    public function generateFor(User $user): int
    {
        $created = 0;
        $created += $this->upcomingTasks($user);
        $created += $this->missedTasks($user);
        $created += $this->inactivity($user);

        return $created;
    }

    /** Tasks starting within the next 15 minutes. */
    private function upcomingTasks(User $user): int
    {
        $now = now();
        $count = 0;

        $tasks = $user->tasks()
            ->whereDate('scheduled_date', today())
            ->whereNotNull('scheduled_start')
            ->where('status', Task::STATUS_PENDING)
            ->whereNull('archived_at')
            ->get();

        foreach ($tasks as $task) {
            $start = $task->scheduled_date->copy()->setTimeFromTimeString(
                substr((string) $task->scheduled_start, 0, 8),
            );
            $minutesAway = $now->diffInMinutes($start, false);

            if ($minutesAway >= 0 && $minutesAway <= 15 && ! $this->recentlyNotified($user, 'task_upcoming', $task->id)) {
                $user->notify(new ReminderNotification(
                    'task_upcoming',
                    'Upcoming: '.$task->title,
                    'Starts at '.substr((string) $task->scheduled_start, 0, 5).'.',
                    'info',
                    ['task_id' => $task->id],
                ));
                $count++;
            }
        }

        return $count;
    }

    /** Past-due tasks that are still unfinished. */
    private function missedTasks(User $user): int
    {
        $now = now();
        $count = 0;

        $tasks = $user->tasks()
            ->whereDate('scheduled_date', today())
            ->whereNotNull('scheduled_end')
            ->whereIn('status', [Task::STATUS_PENDING, Task::STATUS_IN_PROGRESS])
            ->whereNull('archived_at')
            ->get();

        foreach ($tasks as $task) {
            $end = $task->scheduled_date->copy()->setTimeFromTimeString(
                substr((string) $task->scheduled_end, 0, 8),
            );

            if ($end->isPast() && ! $this->recentlyNotified($user, 'task_missed', $task->id)) {
                $user->notify(new ReminderNotification(
                    'task_missed',
                    'Overdue: '.$task->title,
                    'This task was due at '.substr((string) $task->scheduled_end, 0, 5).'.',
                    'warning',
                    ['task_id' => $task->id],
                ));
                $count++;
            }
        }

        return $count;
    }

    /** No completed task in the last 3 hours during working time. */
    private function inactivity(User $user): int
    {
        $lastCompleted = $user->tasks()->whereNotNull('completed_at')->max('completed_at');
        $threshold = now()->subHours(3);

        if (($lastCompleted === null || Carbon::parse($lastCompleted)->lt($threshold))
            && ! $this->recentlyNotified($user, 'inactivity', null, 180)) {
            $user->notify(new ReminderNotification(
                'inactivity',
                'Still on track?',
                'No tasks completed in a while. Pick one and make progress.',
                'info',
            ));

            return 1;
        }

        return 0;
    }

    /**
     * Has a same-type (and optional task) notification been created recently?
     */
    private function recentlyNotified(User $user, string $type, ?int $taskId, int $withinMinutes = 60): bool
    {
        return $user->notifications()
            ->where('created_at', '>=', now()->subMinutes($withinMinutes))
            ->where('data->type', $type)
            ->when($taskId !== null, fn ($q) => $q->where('data->meta->task_id', $taskId))
            ->exists();
    }
}
