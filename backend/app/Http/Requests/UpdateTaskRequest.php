<?php

namespace App\Http\Requests;

use App\Models\Task;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateTaskRequest extends FormRequest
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
            'status' => ['sometimes', Rule::in([
                Task::STATUS_PENDING, Task::STATUS_IN_PROGRESS, Task::STATUS_COMPLETED,
                Task::STATUS_BLOCKED, Task::STATUS_DELAYED, Task::STATUS_MISSED,
            ])],
            'scheduled_date' => ['sometimes', 'date'],
            'scheduled_start' => ['nullable', 'date_format:H:i'],
            'scheduled_end' => ['nullable', 'date_format:H:i', 'after_or_equal:scheduled_start'],
            'estimated_minutes' => ['nullable', 'integer', 'min:0', 'max:1440'],
            'actual_minutes' => ['sometimes', 'integer', 'min:0'],
            'progress_pct' => ['sometimes', 'integer', 'min:0', 'max:100'],
            'notes' => ['nullable', 'string'],
        ];
    }
}
