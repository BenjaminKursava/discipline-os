<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProjectResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'description' => $this->description,
            'type' => $this->type,
            'status' => $this->status,
            'deadline' => optional($this->deadline)->toDateString(),
            'progress_pct' => $this->progress_pct,
            'is_overdue' => $this->deadline
                && $this->status !== 'completed'
                && $this->deadline->isPast(),
            'milestones' => MilestoneResource::collection($this->whenLoaded('milestones')),
            'milestone_count' => $this->whenLoaded('milestones', fn () => $this->milestones->count()),
            'created_at' => $this->created_at,
        ];
    }
}
