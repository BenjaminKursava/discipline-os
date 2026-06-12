<?php

namespace App\Http\Resources;

use App\Models\Task;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TaskResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'description' => $this->description,
            'category' => CategoryResource::make($this->whenLoaded('category')),
            'category_id' => $this->category_id,
            'priority' => $this->priority,
            'status' => $this->status,
            'scheduled_date' => optional($this->scheduled_date)->toDateString(),
            'scheduled_start' => $this->shortTime($this->scheduled_start),
            'scheduled_end' => $this->shortTime($this->scheduled_end),
            'started_at' => $this->started_at,
            'ended_at' => $this->ended_at,
            'completed_at' => $this->completed_at,
            'estimated_minutes' => $this->estimated_minutes,
            'actual_minutes' => $this->actual_minutes,
            'progress_pct' => $this->progress_pct,
            'notes' => $this->notes,
            'source' => $this->source,
            'is_archived' => ! is_null($this->archived_at),
            'is_overdue' => $this->isOverdue(),
            'created_at' => $this->created_at,
        ];
    }

    /** Trim "HH:MM:SS" time strings to "HH:MM" for the UI. */
    private function shortTime($value): ?string
    {
        return $value ? substr((string) $value, 0, 5) : null;
    }

    /** Overdue: a scheduled end time in the past for an unfinished task. */
    private function isOverdue(): bool
    {
        if (in_array($this->status, [Task::STATUS_COMPLETED, Task::STATUS_MISSED], true)) {
            return false;
        }
        if (! $this->scheduled_date || ! $this->scheduled_end) {
            return false;
        }

        $end = $this->scheduled_date->copy()->setTimeFromTimeString(
            substr((string) $this->scheduled_end, 0, 8),
        );

        return $end->isPast();
    }
}
