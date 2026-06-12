<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Carbon;

class HabitResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $logs = $this->relationLoaded('logs') ? $this->logs : collect();
        $byDate = $logs->keyBy(fn ($l) => Carbon::parse($l->date)->toDateString());

        $today = $byDate->get(today()->toDateString());

        // Last 7 days (oldest -> newest) completion map for the weekly view.
        $week = collect(range(6, 0))->map(function ($offset) use ($byDate) {
            $date = today()->subDays($offset)->toDateString();
            $log = $byDate->get($date);

            return [
                'date' => $date,
                'completed' => (bool) ($log?->completed ?? false),
                'value' => (int) ($log?->value ?? 0),
            ];
        });

        return [
            'id' => $this->id,
            'name' => $this->name,
            'unit' => $this->unit,
            'target_per_day' => $this->target_per_day,
            'color' => $this->color,
            'icon' => $this->icon,
            'current_streak' => $this->current_streak,
            'longest_streak' => $this->longest_streak,
            'active' => $this->active,
            'today' => [
                'value' => (int) ($today?->value ?? 0),
                'completed' => (bool) ($today?->completed ?? false),
            ],
            'week' => $week,
        ];
    }
}
