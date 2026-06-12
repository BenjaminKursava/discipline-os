<?php

namespace App\Http\Requests;

use App\Models\RecurringRule;
use App\Models\Task;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateRecurringRuleRequest extends FormRequest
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
            'title' => ['sometimes', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'category_id' => ['nullable', 'integer', 'exists:categories,id'],
            'priority' => ['sometimes', Rule::in(Task::PRIORITIES)],
            'frequency' => ['sometimes', Rule::in(RecurringRule::FREQUENCIES)],
            'days_of_week' => ['nullable', 'array'],
            'days_of_week.*' => ['integer', 'between:1,7'],
            'day_of_month' => ['nullable', 'integer', 'between:1,31'],
            'start_time' => ['nullable', 'date_format:H:i'],
            'end_time' => ['nullable', 'date_format:H:i', 'after_or_equal:start_time'],
            'estimated_minutes' => ['nullable', 'integer', 'min:0', 'max:1440'],
            'active' => ['sometimes', 'boolean'],
        ];
    }
}
