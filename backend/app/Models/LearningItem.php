<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

class LearningItem extends Model
{
    protected $fillable = [
        'user_id', 'topic', 'description', 'goal_hours', 'hours_spent',
        'progress_pct', 'current_streak', 'longest_streak', 'active',
    ];

    protected function casts(): array
    {
        return [
            'goal_hours' => 'decimal:1',
            'hours_spent' => 'decimal:1',
            'progress_pct' => 'integer',
            'current_streak' => 'integer',
            'longest_streak' => 'integer',
            'active' => 'boolean',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function logs(): HasMany
    {
        return $this->hasMany(LearningLog::class);
    }

    /** Recompute hours, progress and streaks from the logs. */
    public function recompute(): void
    {
        $totalMinutes = (int) $this->logs()->sum('minutes');
        $hours = round($totalMinutes / 60, 1);
        $progress = $this->goal_hours > 0
            ? min(100, (int) round($hours / $this->goal_hours * 100))
            : 0;

        // Streak from distinct days with logged minutes.
        $dates = $this->logs()
            ->where('minutes', '>', 0)
            ->orderByDesc('date')
            ->pluck('date')
            ->map(fn ($d) => Carbon::parse($d)->toDateString())
            ->unique()
            ->values()
            ->all();

        $set = array_flip($dates);
        $current = 0;
        $cursor = Carbon::today();
        if (! isset($set[$cursor->toDateString()])) {
            $cursor = $cursor->copy()->subDay();
        }
        while (isset($set[$cursor->toDateString()])) {
            $current++;
            $cursor = $cursor->copy()->subDay();
        }

        $this->update([
            'hours_spent' => $hours,
            'progress_pct' => $progress,
            'current_streak' => $current,
            'longest_streak' => max($current, $this->longest_streak),
        ]);
    }
}
