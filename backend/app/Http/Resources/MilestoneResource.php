<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MilestoneResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'due_date' => optional($this->due_date)->toDateString(),
            'completed' => ! is_null($this->completed_at),
            'completed_at' => $this->completed_at,
            'sort_order' => $this->sort_order,
        ];
    }
}
