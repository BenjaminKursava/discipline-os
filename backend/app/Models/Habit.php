<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

class Habit extends Model
{
    protected $fillable = [
        'user_id', 'name', 'unit', 'target_per_day',
        'color', 'icon', 'current_streak', 'longest_streak', 'active',
    ];

    protected function casts(): array
    {
        return [
            'target_per_day' => 'integer',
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
        return $this->hasMany(HabitLog::class);
    }

    /**
     * Recompute current/longest streaks from completed logs.
     * Current streak counts consecutive completed days ending today or
     * yesterday (so a not-yet-logged today doesn't break the streak).
     */
    public function recomputeStreaks(): void
    {
        $dates = $this->logs()
            ->where('completed', true)
            ->orderByDesc('date')
            ->pluck('date')
            ->map(fn ($d) => Carbon::parse($d)->toDateString())
            ->all();

        $set = array_flip($dates);

        // Current streak
        $current = 0;
        $cursor = Carbon::today();
        if (! isset($set[$cursor->toDateString()])) {
            $cursor = $cursor->copy()->subDay(); // allow today to be unlogged
        }
        while (isset($set[$cursor->toDateString()])) {
            $current++;
            $cursor = $cursor->copy()->subDay();
        }

        // Longest streak across all completed days
        $longest = 0;
        $run = 0;
        $prev = null;
        foreach (array_reverse($dates) as $d) {
            $day = Carbon::parse($d);
            if ($prev && $day->diffInDays($prev) === 1) {
                $run++;
            } else {
                $run = 1;
            }
            $longest = max($longest, $run);
            $prev = $day;
        }

        $this->update([
            'current_streak' => $current,
            'longest_streak' => max($longest, $this->longest_streak),
        ]);
    }
}
