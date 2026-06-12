<?php

namespace App\Services;

use App\Models\Task;
use App\Models\User;
use Illuminate\Support\Carbon;

/**
 * Assembles a daily/weekly/monthly report payload for a user.
 */
class ReportService
{
    public function __construct(private User $user) {}

    /**
     * @return array{type:string, period:array, summary:array, tasks:array, habits:array, distractions:array}
     */
    public function build(string $type, ?string $dateStr = null): array
    {
        $anchor = $dateStr ? Carbon::parse($dateStr) : today();
        [$start, $end] = $this->period($type, $anchor);

        $taskQuery = $this->user->tasks()
            ->whereBetween('scheduled_date', [$start->toDateString(), $end->toDateString()])
            ->whereNull('archived_at');

        $total = (clone $taskQuery)->count();
        $completed = (clone $taskQuery)->where('status', Task::STATUS_COMPLETED)->count();
        $pending = (clone $taskQuery)->where('status', Task::STATUS_PENDING)->count();
        $missed = (clone $taskQuery)->whereIn('status', [Task::STATUS_MISSED, Task::STATUS_DELAYED])->count();

        $workMinutes = (int) $this->user->attendances()
            ->whereBetween('date', [$start->toDateString(), $end->toDateString()])
            ->sum('total_work_minutes');

        $learningMinutes = (int) $this->user->learningItems()
            ->join('learning_logs', 'learning_items.id', '=', 'learning_logs.learning_item_id')
            ->whereBetween('learning_logs.date', [$start->toDateString(), $end->toDateString()])
            ->sum('learning_logs.minutes');

        $focusMinutes = (int) round($this->user->focusSessions()
            ->whereBetween('date', [$start->toDateString(), $end->toDateString()])
            ->sum('duration_seconds') / 60);

        $doomscrollMinutes = (int) round($this->user->distractions()
            ->whereBetween('date', [$start->toDateString(), $end->toDateString()])
            ->sum('duration_seconds') / 60);

        // Habits: completed-day counts within the period.
        $habits = $this->user->habits()->get()->map(function ($habit) use ($start, $end) {
            $days = $habit->logs()
                ->whereBetween('date', [$start->toDateString(), $end->toDateString()])
                ->where('completed', true)
                ->count();

            return [
                'name' => $habit->name,
                'completed_days' => $days,
                'current_streak' => $habit->current_streak,
                'longest_streak' => $habit->longest_streak,
            ];
        })->all();

        // Distraction breakdown by source.
        $bySource = $this->user->distractions()
            ->whereBetween('date', [$start->toDateString(), $end->toDateString()])
            ->selectRaw('source, SUM(duration_seconds) as seconds')
            ->groupBy('source')
            ->pluck('seconds', 'source')
            ->map(fn ($s) => (int) round($s / 60))
            ->all();

        $productivity = $total > 0 ? (int) round($completed / $total * 100) : 0;

        return [
            'type' => $type,
            'period' => [
                'start' => $start->toDateString(),
                'end' => $end->toDateString(),
                'label' => $this->periodLabel($type, $start, $end),
            ],
            'summary' => [
                'productivity_score' => $productivity,
                'work_hours' => round($workMinutes / 60, 1),
                'learning_hours' => round($learningMinutes / 60, 1),
                'focus_minutes' => $focusMinutes,
                'doomscrolling_minutes' => $doomscrollMinutes,
                'running_streak' => (int) ($this->user->habits()->max('current_streak') ?? 0),
            ],
            'tasks' => [
                'total' => $total,
                'completed' => $completed,
                'pending' => $pending,
                'missed' => $missed,
            ],
            'habits' => $habits,
            'distractions' => $bySource,
        ];
    }

    /** @return array{0: Carbon, 1: Carbon} */
    private function period(string $type, Carbon $anchor): array
    {
        return match ($type) {
            'daily' => [$anchor->copy()->startOfDay(), $anchor->copy()->endOfDay()],
            'weekly' => [$anchor->copy()->startOfWeek(), $anchor->copy()->endOfWeek()],
            'monthly' => [$anchor->copy()->startOfMonth(), $anchor->copy()->endOfMonth()],
            default => [$anchor->copy()->startOfDay(), $anchor->copy()->endOfDay()],
        };
    }

    private function periodLabel(string $type, Carbon $start, Carbon $end): string
    {
        return match ($type) {
            'daily' => $start->format('l, M j, Y'),
            'weekly' => $start->format('M j').' – '.$end->format('M j, Y'),
            'monthly' => $start->format('F Y'),
            default => $start->toDateString(),
        };
    }
}
