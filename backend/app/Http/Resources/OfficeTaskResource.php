<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class OfficeTaskResource extends JsonResource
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
            'department' => $this->department,
            'priority' => $this->priority,
            'status' => $this->status,
            'deadline' => optional($this->deadline)->toDateString(),
            'estimated_hours' => $this->estimated_hours !== null ? (float) $this->estimated_hours : null,
            'actual_hours' => (float) $this->actual_hours,
            'progress_pct' => $this->progress_pct,
            'notes' => $this->notes,
            'assigned_by' => $this->whenLoaded('assignedBy', fn () => $this->assignedBy ? [
                'id' => $this->assignedBy->id,
                'name' => $this->assignedBy->name,
            ] : null),
            'assignee' => $this->whenLoaded('user', fn () => [
                'id' => $this->user->id,
                'name' => $this->user->name,
            ]),
            'is_overdue' => $this->deadline
                && $this->status !== 'completed'
                && $this->deadline->isPast(),
            'created_at' => $this->created_at,
        ];
    }
}
