<?php

namespace App\Services;

use App\Models\Task;
use App\Models\User;
use Illuminate\Support\Carbon;

/**
 * Computes the dashboard scores, widgets and analytics time-series for a user.
 * Pure read aggregation — no side effects.
 */
class DashboardService
{
    public function __construct(private User $user) {}

    /**
     * The five headline scores (0–100).
     *
     * @return array<string, int>
     */
    public function scores(): array
    {
        $health = $this->habitCompletionPct(today());
        $learning = $this->learningProgressPct();
        $productivity = $this->taskCompletionPct(today());
        $focus = min(100, (int) round($this->focusMinutes(today()) / 120 * 100)); // 2h target
        $wasted = $this->distractionMinutes(today());
        $distractionScore = max(0, 100 - (int) round($wasted / 2)); // 200m -> 0
        $workLife = (int) round((($health + $learning) / 2 + $distractionScore) / 2);

        return [
            'productivity' => $productivity,
            'focus' => $focus,
            'health' => $health,
            'learning' => $learning,
            'work_life_balance' => $workLife,
        ];
    }

    /**
     * Headline widget counters.
     *
     * @return array<string, mixed>
     */
    public function widgets(): array
    {
        $tasks = $this->todayTasks();
        $completed = $tasks->where('status', Task::STATUS_COMPLETED)->count();
        $now = now();

        $overdue = $tasks->filter(function (Task $t) use ($now) {
            if (in_array($t->status, [Task::STATUS_COMPLETED, Task::STATUS_MISSED], true)) {
                return false;
            }
            if (! $t->scheduled_end) {
                return false;
            }
            $end = $t->scheduled_date->copy()->setTimeFromTimeString(
                substr((string) $t->scheduled_end, 0, 8),
            );

            return $end->isPast();
        })->count();

        $workedMin = (int) $this->user->attendances()->whereDate('date', today())->sum('total_work_minutes');
        $focusMin = $this->focusMinutes(today());
        $wastedMin = $this->distractionMinutes(today());
        $streak = (int) ($this->user->habits()->max('current_streak') ?? 0);

        return [
            'today_tasks' => $tasks->count(),
            'completed_tasks' => $completed,
            'pending_tasks' => $tasks->where('status', Task::STATUS_PENDING)->count(),
            'overdue_tasks' => $overdue,
            'hours_worked' => round($workedMin / 60, 1),
            'focus_minutes' => $focusMin,
            'productive_hours' => round(($workedMin + $focusMin) / 60, 1),
            'wasted_minutes' => $wastedMin,
            'longest_streak' => $streak,
        ];
    }

    /**
     * Daily time-series for the last $days days (oldest -> newest).
     *
     * @return array<int, array<string, mixed>>
     */
    public function analytics(int $days = 14): array
    {
        return collect(range($days - 1, 0))->map(function ($offset) {
            $date = today()->subDays($offset);

            return [
                'date' => $date->toDateString(),
                'label' => $date->format('M j'),
                'productivity' => $this->taskCompletionPct($date),
                'focus_minutes' => $this->focusMinutes($date),
                'wasted_minutes' => $this->distractionMinutes($date),
                'habits' => $this->habitCompletionPct($date),
                'learning_minutes' => $this->learningMinutes($date),
            ];
        })->values()->all();
    }

    /* ----------------------------------------------------------------- */
    /* Building blocks                                                    */
    /* ----------------------------------------------------------------- */

    private function todayTasks()
    {
        return $this->user->tasks()
            ->whereDate('scheduled_date', today())
            ->whereNull('archived_at')
            ->get();
    }

    private function taskCompletionPct(Carbon $date): int
    {
        $q = $this->user->tasks()->whereDate('scheduled_date', $date)->whereNull('archived_at');
        $total = (clone $q)->count();
        if ($total === 0) {
            return 0;
        }
        $done = (clone $q)->where('status', Task::STATUS_COMPLETED)->count();

        return (int) round($done / $total * 100);
    }

    private function habitCompletionPct(Carbon $date): int
    {
        $active = $this->user->habits()->where('active', true)->count();
        if ($active === 0) {
            return 0;
        }
        $done = $this->user->habits()
            ->whereHas('logs', fn ($q) => $q->whereDate('date', $date)->where('completed', true))
            ->count();

        return (int) round($done / $active * 100);
    }

    private function learningProgressPct(): int
    {
        $avg = $this->user->learningItems()->where('active', true)->avg('progress_pct');

        return (int) round($avg ?? 0);
    }

    private function focusMinutes(Carbon $date): int
    {
        $seconds = (int) $this->user->focusSessions()->whereDate('date', $date)->sum('duration_seconds');

        return (int) round($seconds / 60);
    }

    private function distractionMinutes(Carbon $date): int
    {
        $seconds = (int) $this->user->distractions()->whereDate('date', $date)->sum('duration_seconds');

        return (int) round($seconds / 60);
    }

    private function learningMinutes(Carbon $date): int
    {
        return (int) $this->user->learningItems()
            ->join('learning_logs', 'learning_items.id', '=', 'learning_logs.learning_item_id')
            ->whereDate('learning_logs.date', $date)
            ->sum('learning_logs.minutes');
    }
}
