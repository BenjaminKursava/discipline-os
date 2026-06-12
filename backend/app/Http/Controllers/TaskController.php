<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreTaskRequest;
use App\Http\Requests\UpdateTaskRequest;
use App\Http\Resources\TaskResource;
use App\Models\Task;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class TaskController extends Controller
{
    /**
     * List the current user's tasks, optionally filtered by date / status /
     * category. Defaults to today. Used by both the table and timeline views.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $query = Task::query()
            ->forUser($request->user()->id)
            ->with('category')
            ->notArchived();

        if ($date = $request->query('date')) {
            $query->forDate($date);
        }
        // Date range (inclusive) — used by the weekly/monthly planner.
        if ($from = $request->query('date_from')) {
            $query->whereDate('scheduled_date', '>=', $from);
        }
        if ($to = $request->query('date_to')) {
            $query->whereDate('scheduled_date', '<=', $to);
        }
        if ($status = $request->query('status')) {
            $query->where('status', $status);
        }
        if ($category = $request->query('category_id')) {
            $query->where('category_id', $category);
        }

        $tasks = $query
            ->orderByRaw('scheduled_start IS NULL') // timed tasks first
            ->orderBy('scheduled_start')
            ->orderByDesc('priority')
            ->get();

        return TaskResource::collection($tasks);
    }

    public function store(StoreTaskRequest $request): JsonResponse
    {
        $task = $request->user()->tasks()->create($request->validated());

        // Reload so DB-level defaults (status, progress_pct, actual_minutes)
        // are present in the response.
        $task->refresh()->load('category');

        return response()->json(
            ['task' => TaskResource::make($task)],
            201,
        );
    }

    public function show(Request $request, Task $task): JsonResponse
    {
        $this->authorize('view', $task);

        return response()->json(['task' => TaskResource::make($task->load('category'))]);
    }

    public function update(UpdateTaskRequest $request, Task $task): JsonResponse
    {
        $this->authorize('update', $task);
        $task->update($request->validated());

        return response()->json(['task' => TaskResource::make($task->load('category'))]);
    }

    public function destroy(Request $request, Task $task): JsonResponse
    {
        $this->authorize('delete', $task);
        $task->delete();

        return response()->json(['message' => 'Task deleted.']);
    }

    /* ----------------------------------------------------------------- */
    /* Actions                                                            */
    /* ----------------------------------------------------------------- */

    /** Tick the checkbox -> mark complete. */
    public function complete(Request $request, Task $task): JsonResponse
    {
        $this->authorize('update', $task);
        $task->markCompleted();

        return response()->json(['task' => TaskResource::make($task->load('category'))]);
    }

    /** Reset -> back to pending. */
    public function reset(Request $request, Task $task): JsonResponse
    {
        $this->authorize('update', $task);
        $task->resetToPending();

        return response()->json(['task' => TaskResource::make($task->load('category'))]);
    }

    /** Duplicate a task (as a fresh pending copy on the same day). */
    public function duplicate(Request $request, Task $task): JsonResponse
    {
        $this->authorize('view', $task);

        $copy = $task->replicate([
            'status', 'progress_pct', 'started_at', 'ended_at',
            'completed_at', 'actual_minutes', 'archived_at',
        ]);
        $copy->status = Task::STATUS_PENDING;
        $copy->progress_pct = 0;
        $copy->actual_minutes = 0;
        $copy->title = $task->title.' (copy)';
        $copy->save();

        return response()->json(
            ['task' => TaskResource::make($copy->load('category'))],
            201,
        );
    }

    /** Move the task to tomorrow (relative to its scheduled date). */
    public function moveToTomorrow(Request $request, Task $task): JsonResponse
    {
        $this->authorize('update', $task);
        $task->update([
            'scheduled_date' => $task->scheduled_date->copy()->addDay(),
            'status' => Task::STATUS_PENDING,
        ]);

        return response()->json(['task' => TaskResource::make($task->load('category'))]);
    }

    /** Archive (hide from active views without deleting). */
    public function archive(Request $request, Task $task): JsonResponse
    {
        $this->authorize('update', $task);
        $task->update(['archived_at' => now()]);

        return response()->json(['message' => 'Task archived.']);
    }

    /** Update only the progress percentage (auto-completes at 100). */
    public function updateProgress(Request $request, Task $task): JsonResponse
    {
        $this->authorize('update', $task);
        $validated = $request->validate([
            'progress_pct' => ['required', 'integer', 'min:0', 'max:100'],
        ]);

        $pct = $validated['progress_pct'];
        if ($pct >= 100) {
            $task->markCompleted();
        } else {
            $task->update([
                'progress_pct' => $pct,
                'status' => $pct > 0 ? Task::STATUS_IN_PROGRESS : Task::STATUS_PENDING,
            ]);
        }

        return response()->json(['task' => TaskResource::make($task->load('category'))]);
    }
}
