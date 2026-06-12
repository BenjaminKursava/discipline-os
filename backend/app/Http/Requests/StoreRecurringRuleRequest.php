<?php

namespace App\Http\Requests;

use App\Models\RecurringRule;
use App\Models\Task;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreRecurringRuleRequest extends FormRequest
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
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'category_id' => ['nullable', 'integer', 'exists:categories,id'],
            'priority' => ['sometimes', Rule::in(Task::PRIORITIES)],
            'frequency' => ['required', Rule::in(RecurringRule::FREQUENCIES)],
            // Required for weekly/custom
            'days_of_week' => ['nullable', 'array'],
            'days_of_week.*' => ['integer', 'between:1,7'],
            // Required for monthly
            'day_of_month' => ['nullable', 'integer', 'between:1,31'],
            'start_time' => ['nullable', 'date_format:H:i'],
            'end_time' => ['nullable', 'date_format:H:i', 'after_or_equal:start_time'],
            'estimated_minutes' => ['nullable', 'integer', 'min:0', 'max:1440'],
            'active' => ['sometimes', 'boolean'],
        ];
    }

    /**
     * Cross-field rules: ensure required fields per frequency are present.
     */
    public function withValidator($validator): void
    {
        $validator->after(function ($validator) {
            $freq = $this->input('frequency');
            if (in_array($freq, ['weekly', 'custom'], true) && empty($this->input('days_of_week'))) {
                $validator->errors()->add('days_of_week', 'Select at least one day.');
            }
            if ($freq === 'monthly' && ! $this->input('day_of_month')) {
                $validator->errors()->add('day_of_month', 'Day of month is required.');
            }
        });
    }
}
