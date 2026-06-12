<?php

namespace Tests\Feature;

use App\Models\Task;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TaskTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_create_a_task(): void
    {
        $user = User::factory()->create();

        $this->loginAs($user)
            ->postJson('/api/v1/tasks', [
                'title' => 'Morning Run',
                'priority' => 'high',
                'scheduled_date' => today()->toDateString(),
                'scheduled_start' => '06:00',
                'scheduled_end' => '06:45',
            ])
            ->assertCreated()
            ->assertJsonPath('task.title', 'Morning Run')
            ->assertJsonPath('task.status', 'pending')
            ->assertJsonPath('task.progress_pct', 0);
    }

    public function test_user_can_list_tasks_for_a_date(): void
    {
        $user = User::factory()->create();
        Task::factory()->count(3)->create([
            'user_id' => $user->id,
            'scheduled_date' => today()->toDateString(),
        ]);

        $this->loginAs($user)
            ->getJson('/api/v1/tasks?date='.today()->toDateString())
            ->assertOk()
            ->assertJsonCount(3, 'data');
    }

    public function test_completing_a_task_sets_status_and_progress(): void
    {
        $user = User::factory()->create();
        $task = Task::factory()->create(['user_id' => $user->id]);

        $this->loginAs($user)
            ->postJson("/api/v1/tasks/{$task->id}/complete")
            ->assertOk()
            ->assertJsonPath('task.status', 'completed')
            ->assertJsonPath('task.progress_pct', 100);

        $this->loginAs($user)
            ->postJson("/api/v1/tasks/{$task->id}/reset")
            ->assertOk()
            ->assertJsonPath('task.status', 'pending')
            ->assertJsonPath('task.progress_pct', 0);
    }

    public function test_progress_update_auto_completes_at_100(): void
    {
        $user = User::factory()->create();
        $task = Task::factory()->create(['user_id' => $user->id]);

        $this->loginAs($user)
            ->patchJson("/api/v1/tasks/{$task->id}/progress", ['progress_pct' => 100])
            ->assertOk()
            ->assertJsonPath('task.status', 'completed');
    }

    public function test_user_cannot_modify_another_users_task(): void
    {
        $owner = User::factory()->create();
        $other = User::factory()->create();
        $task = Task::factory()->create(['user_id' => $owner->id]);

        $this->loginAs($other)
            ->postJson("/api/v1/tasks/{$task->id}/complete")
            ->assertForbidden();
    }

    public function test_user_can_delete_their_task(): void
    {
        $user = User::factory()->create();
        $task = Task::factory()->create(['user_id' => $user->id]);

        $this->loginAs($user)
            ->deleteJson("/api/v1/tasks/{$task->id}")
            ->assertOk();

        $this->assertSoftDeleted('tasks', ['id' => $task->id]);
    }
}
