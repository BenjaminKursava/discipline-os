<?php

namespace App\Models;

use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RecurringRule extends Model
{
    public const FREQUENCIES = ['daily', 'weekly', 'monthly', 'custom'];

    protected $fillable = [
        'user_id', 'category_id', 'title', 'description', 'priority',
        'frequency', 'days_of_week', 'day_of_month',
        'start_time', 'end_time', 'estimated_minutes',
        'active', 'last_generated_date',
    ];

    protected function casts(): array
    {
        return [
            'days_of_week' => 'array',
            'day_of_month' => 'integer',
            'estimated_minutes' => 'integer',
            'active' => 'boolean',
            'last_generated_date' => 'date',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    /**
     * Does this rule fire on the given date?
     */
    public function appliesOn(CarbonInterface $date): bool
    {
        return match ($this->frequency) {
            'daily' => true,
            'weekly', 'custom' => in_array($date->dayOfWeekIso, $this->days_of_week ?? [], true),
            'monthly' => (int) $date->day === (int) $this->day_of_month,
            default => false,
        };
    }

    /**
     * Build the attribute array for a task generated from this rule on a date.
     *
     * @return array<string, mixed>
     */
    public function taskAttributesFor(CarbonInterface $date): array
    {
        return [
            'user_id' => $this->user_id,
            'category_id' => $this->category_id,
            'title' => $this->title,
            'description' => $this->description,
            'priority' => $this->priority,
            'status' => Task::STATUS_PENDING,
            'scheduled_date' => $date->toDateString(),
            'scheduled_start' => $this->start_time,
            'scheduled_end' => $this->end_time,
            'estimated_minutes' => $this->estimated_minutes,
            'source' => 'recurring',
            'recurring_rule_id' => $this->id,
        ];
    }
}
