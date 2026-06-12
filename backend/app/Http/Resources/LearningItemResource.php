<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class LearningItemResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'topic' => $this->topic,
            'description' => $this->description,
            'goal_hours' => $this->goal_hours !== null ? (float) $this->goal_hours : null,
            'hours_spent' => (float) $this->hours_spent,
            'progress_pct' => $this->progress_pct,
            'current_streak' => $this->current_streak,
            'longest_streak' => $this->longest_streak,
            'active' => $this->active,
        ];
    }
}
