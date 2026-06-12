<?php

namespace Database\Factories;

use App\Models\Task;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Task>
 */
class TaskFactory extends Factory
{
    protected $model = Task::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'category_id' => null,
            'title' => fake()->sentence(3),
            'priority' => 'medium',
            'status' => Task::STATUS_PENDING,
            'scheduled_date' => today()->toDateString(),
            'scheduled_start' => null,
            'scheduled_end' => null,
            'estimated_minutes' => 30,
            'actual_minutes' => 0,
            'progress_pct' => 0,
            'source' => 'manual',
        ];
    }
}
