<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AttendanceResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $activeBreak = $this->relationLoaded('breaks')
            ? $this->breaks->firstWhere('ended_at', null)
            : null;

        return [
            'id' => $this->id,
            'date' => $this->date->toDateString(),
            'check_in' => $this->check_in,
            'check_out' => $this->check_out,
            'late' => $this->late,
            'total_work_minutes' => $this->total_work_minutes,
            'total_break_minutes' => $this->total_break_minutes,
            'status' => $this->derivedStatus($activeBreak),
            'active_break' => $activeBreak ? WorkBreakResource::make($activeBreak) : null,
            'breaks' => WorkBreakResource::collection($this->whenLoaded('breaks')),
        ];
    }

    private function derivedStatus($activeBreak): string
    {
        if (! $this->check_in) {
            return 'not_checked_in';
        }
        if ($this->check_out) {
            return 'checked_out';
        }
        if ($activeBreak) {
            return 'on_break';
        }

        return 'working';
    }
}
