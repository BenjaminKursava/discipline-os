<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateSettingsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'working_hours_start' => ['sometimes', 'date_format:H:i'],
            'working_hours_end' => ['sometimes', 'date_format:H:i', 'after:working_hours_start'],
            'daily_goal_minutes' => ['sometimes', 'integer', 'min:0', 'max:1440'],
            'productivity_target_pct' => ['sometimes', 'integer', 'min:0', 'max:100'],
            'theme' => ['sometimes', Rule::in(['light', 'dark', 'system'])],
            'sound_enabled' => ['sometimes', 'boolean'],
            'notification_prefs' => ['sometimes', 'array'],
            'notification_prefs.*' => ['boolean'],
        ];
    }
}
