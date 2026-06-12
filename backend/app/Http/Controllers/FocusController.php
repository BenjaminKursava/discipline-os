<?php

namespace App\Http\Controllers;

use App\Models\FocusSession;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class FocusController extends Controller
{
    /** The user's currently running focus session, if any. */
    public function current(Request $request): JsonResponse
    {
        $session = $request->user()->focusSessions()
            ->whereNull('ended_at')
            ->with('task:id,title')
            ->latest('started_at')
            ->first();

        return response()->json(['session' => $session ? $this->shape($session) : null]);
    }

    /** Start a focus / Pomodoro session (closes any stale open one). */
    public function start(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'task_id' => ['nullable', 'integer', 'exists:tasks,id'],
            'planned_minutes' => ['sometimes', 'integer', 'min:1', 'max:180'],
            'type' => ['sometimes', Rule::in(['pomodoro', 'free'])],
        ]);

        // Close any lingering open session first.
        $request->user()->focusSessions()->whereNull('ended_at')->update([
            'ended_at' => now(),
        ]);

        $session = $request->user()->focusSessions()->create([
            'task_id' => $validated['task_id'] ?? null,
            'date' => today()->toDateString(),
            'started_at' => now(),
            'planned_minutes' => $validated['planned_minutes'] ?? 25,
            'type' => $validated['type'] ?? 'pomodoro',
        ]);

        return response()->json(['session' => $this->shape($session->load('task:id,title'))], 201);
    }

    /** Stop the active focus session and record duration / completion. */
    public function stop(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'completed' => ['sometimes', 'boolean'],
        ]);

        $session = $request->user()->focusSessions()->whereNull('ended_at')->latest('started_at')->first();

        if (! $session) {
            return response()->json(['session' => null]);
        }

        $session->update([
            'ended_at' => now(),
            'duration_seconds' => $session->started_at->diffInSeconds(now()),
            'completed' => $validated['completed'] ?? false,
        ]);

        return response()->json(['session' => $this->shape($session->load('task:id,title'))]);
    }

    /** Today's focus totals (minutes + completed pomodoros). */
    public function today(Request $request): JsonResponse
    {
        $sessions = $request->user()->focusSessions()->whereDate('date', today())->get();

        return response()->json([
            'total_minutes' => (int) round($sessions->sum('duration_seconds') / 60),
            'completed_pomodoros' => $sessions->where('completed', true)->count(),
            'sessions' => $sessions->count(),
        ]);
    }

    /** @return array<string, mixed> */
    private function shape(FocusSession $s): array
    {
        return [
            'id' => $s->id,
            'task' => $s->task ? ['id' => $s->task->id, 'title' => $s->task->title] : null,
            'started_at' => $s->started_at,
            'planned_minutes' => $s->planned_minutes,
            'type' => $s->type,
            'completed' => $s->completed,
        ];
    }
}
