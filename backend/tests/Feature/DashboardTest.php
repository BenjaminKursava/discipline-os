<?php

namespace Tests\Feature;

use App\Models\Task;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_dashboard_returns_scores_and_widgets(): void
    {
        $user = User::factory()->create();
        Task::factory()->count(2)->create([
            'user_id' => $user->id,
            'scheduled_date' => today()->toDateString(),
            'status' => 'completed',
        ]);
        Task::factory()->create([
            'user_id' => $user->id,
            'scheduled_date' => today()->toDateString(),
            'status' => 'pending',
        ]);

        $response = $this->loginAs($user)->getJson('/api/v1/dashboard')->assertOk();

        $response->assertJsonStructure([
            'scores' => ['productivity', 'focus', 'health', 'learning', 'work_life_balance'],
            'widgets' => ['today_tasks', 'completed_tasks', 'pending_tasks', 'overdue_tasks'],
        ]);

        // 2 of 3 tasks complete -> 67% productivity.
        $this->assertSame(67, $response->json('scores.productivity'));
        $this->assertSame(3, $response->json('widgets.today_tasks'));
        $this->assertSame(2, $response->json('widgets.completed_tasks'));
    }

    public function test_analytics_returns_a_series(): void
    {
        $user = User::factory()->create();

        $this->loginAs($user)
            ->getJson('/api/v1/analytics?days=7')
            ->assertOk()
            ->assertJsonPath('days', 7)
            ->assertJsonCount(7, 'series');
    }
}
