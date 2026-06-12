<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserSettingsResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'working_hours_start' => substr((string) $this->working_hours_start, 0, 5),
            'working_hours_end' => substr((string) $this->working_hours_end, 0, 5),
            'daily_goal_minutes' => $this->daily_goal_minutes,
            'productivity_target_pct' => $this->productivity_target_pct,
            'theme' => $this->theme,
            'sound_enabled' => $this->sound_enabled,
            'notification_prefs' => $this->notification_prefs ?? [],
        ];
    }
}
