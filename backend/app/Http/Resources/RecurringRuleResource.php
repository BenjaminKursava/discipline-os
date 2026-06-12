<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class RecurringRuleResource extends JsonResource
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
            'frequency' => $this->frequency,
            'days_of_week' => $this->days_of_week ?? [],
            'day_of_month' => $this->day_of_month,
            'start_time' => $this->start_time ? substr((string) $this->start_time, 0, 5) : null,
            'end_time' => $this->end_time ? substr((string) $this->end_time, 0, 5) : null,
            'estimated_minutes' => $this->estimated_minutes,
            'active' => $this->active,
            'last_generated_date' => optional($this->last_generated_date)->toDateString(),
        ];
    }
}
