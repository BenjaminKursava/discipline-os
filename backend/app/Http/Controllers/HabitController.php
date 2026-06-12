<?php

namespace App\Http\Controllers;

use App\Http\Resources\HabitResource;
use App\Models\Habit;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class HabitController extends Controller
{
    /** Habits with their recent logs (for streaks + the weekly view). */
    public function index(Request $request): AnonymousResourceCollection
    {
        $habits = $request->user()->habits()
            ->with(['logs' => fn ($q) => $q->where('date', '>=', today()->subDays(30))])
            ->latest()
            ->get();

        return HabitResource::collection($habits);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'unit' => ['nullable', 'string', 'max:40'],
            'target_per_day' => ['sometimes', 'integer', 'min:1', 'max:1000'],
            'color' => ['nullable', 'string', 'max:20'],
            'icon' => ['nullable', 'string', 'max:40'],
        ]);

        $habit = $request->user()->habits()->create($validated);
        $habit->refresh()->load('logs');

        return response()->json(['habit' => HabitResource::make($habit)], 201);
    }

    public function update(Request $request, Habit $habit): JsonResponse
    {
        $this->authorizeOwner($request, $habit);
        $validated = $request->validate([
            'name' => ['sometimes', 'string', 'max:255'],
            'unit' => ['nullable', 'string', 'max:40'],
            'target_per_day' => ['sometimes', 'integer', 'min:1', 'max:1000'],
            'color' => ['nullable', 'string', 'max:20'],
            'active' => ['sometimes', 'boolean'],
        ]);
        $habit->update($validated);

        return response()->json(['habit' => HabitResource::make($habit->load('logs'))]);
    }

    public function destroy(Request $request, Habit $habit): JsonResponse
    {
        $this->authorizeOwner($request, $habit);
        $habit->delete();

        return response()->json(['message' => 'Habit deleted.']);
    }

    /**
     * Log a habit for a date. With `value` sets it explicitly; without,
     * toggles completion for today. Recomputes streaks afterwards.
     */
    public function log(Request $request, Habit $habit): JsonResponse
    {
        $this->authorizeOwner($request, $habit);
        $validated = $request->validate([
            'date' => ['nullable', 'date'],
            'value' => ['nullable', 'integer', 'min:0', 'max:10000'],
        ]);

        $date = $validated['date'] ?? today()->toDateString();
        $existing = $habit->logs()->whereDate('date', $date)->first();

        if (array_key_exists('value', $validated) && $validated['value'] !== null) {
            $value = $validated['value'];
        } else {
            // Toggle: if already completed, clear; otherwise meet the target.
            $value = $existing?->completed ? 0 : $habit->target_per_day;
        }

        $attributes = ['value' => $value, 'completed' => $value >= $habit->target_per_day];

        // Reuse the date-matched lookup so we update the existing row instead
        // of relying on updateOrCreate (whose datetime cast can mismatch a
        // date-only column and trigger a duplicate insert).
        if ($existing) {
            $existing->update($attributes);
        } else {
            $habit->logs()->create([...$attributes, 'date' => $date]);
        }

        $habit->recomputeStreaks();

        return response()->json([
            'habit' => HabitResource::make($habit->fresh()->load([
                'logs' => fn ($q) => $q->where('date', '>=', today()->subDays(30)),
            ])),
        ]);
    }

    private function authorizeOwner(Request $request, Habit $habit): void
    {
        abort_unless($habit->user_id === $request->user()->id, 403);
    }
}
