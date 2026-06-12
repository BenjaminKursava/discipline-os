<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class HabitTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_create_and_log_a_habit(): void
    {
        $user = User::factory()->create();

        $habit = $this->loginAs($user)
            ->postJson('/api/v1/habits', ['name' => 'Running', 'unit' => 'km', 'target_per_day' => 5])
            ->assertCreated()
            ->json('habit');

        // Logging with a value meeting the target marks it complete + streak 1.
        $this->loginAs($user)
            ->postJson("/api/v1/habits/{$habit['id']}/log", ['value' => 5])
            ->assertOk()
            ->assertJsonPath('habit.today.completed', true)
            ->assertJsonPath('habit.current_streak', 1);
    }

    public function test_toggling_a_completed_habit_clears_it(): void
    {
        $user = User::factory()->create();
        $habit = $this->loginAs($user)
            ->postJson('/api/v1/habits', ['name' => 'Gym', 'target_per_day' => 1])
            ->json('habit');

        // First toggle completes it.
        $this->loginAs($user)->postJson("/api/v1/habits/{$habit['id']}/log");
        // Second toggle clears it.
        $this->loginAs($user)
            ->postJson("/api/v1/habits/{$habit['id']}/log")
            ->assertOk()
            ->assertJsonPath('habit.today.completed', false)
            ->assertJsonPath('habit.current_streak', 0);
    }
}
