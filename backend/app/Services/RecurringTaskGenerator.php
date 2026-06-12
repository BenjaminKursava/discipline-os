<?php

namespace App\Services;

use App\Models\RecurringRule;
use App\Models\Task;
use Carbon\CarbonInterface;

/**
 * Materializes concrete tasks from active recurring rules for a given date.
 * Idempotent: a rule produces at most one task per date.
 */
class RecurringTaskGenerator
{
    /**
     * Generate tasks for all active rules (optionally a single user) on $date.
     *
     * @return int number of tasks created
     */
    public function generateForDate(CarbonInterface $date, ?int $userId = null): int
    {
        $query = RecurringRule::query()->where('active', true);
        if ($userId !== null) {
            $query->where('user_id', $userId);
        }

        $created = 0;

        $query->each(function (RecurringRule $rule) use ($date, &$created) {
            if (! $rule->appliesOn($date)) {
                return;
            }

            // Skip if this rule already produced a task on this date.
            $exists = Task::withTrashed()
                ->where('recurring_rule_id', $rule->id)
                ->whereDate('scheduled_date', $date->toDateString())
                ->exists();

            if ($exists) {
                return;
            }

            Task::create($rule->taskAttributesFor($date));
            $rule->forceFill(['last_generated_date' => $date->toDateString()])->save();
            $created++;
        });

        return $created;
    }
}
