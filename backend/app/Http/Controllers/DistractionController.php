<?php

namespace App\Http\Controllers;

use App\Http\Resources\DistractionResource;
use App\Models\Distraction;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Carbon;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class DistractionController extends Controller
{
    /** Today's distractions (including any active timer). */
    public function index(Request $request): AnonymousResourceCollection
    {
        $items = $request->user()->distractions()
            ->whereDate('date', today())
            ->orderByDesc('started_at')
            ->get();

        return DistractionResource::collection($items);
    }

    /** Start a live distraction timer. Only one may be active at a time. */
    public function start(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'source' => ['required', Rule::in(Distraction::SOURCES)],
        ]);

        if ($request->user()->distractions()->whereNull('ended_at')->exists()) {
            throw ValidationException::withMessages(['distraction' => 'A distraction is already being tracked.']);
        }

        $distraction = $request->user()->distractions()->create([
            'source' => $validated['source'],
            'date' => today()->toDateString(),
            'started_at' => now(),
        ]);

        return response()->json(['distraction' => DistractionResource::make($distraction)], 201);
    }

    /** Stop the active distraction timer and record its duration. */
    public function stop(Request $request): JsonResponse
    {
        $active = $request->user()->distractions()->whereNull('ended_at')->latest('started_at')->first();

        if (! $active) {
            throw ValidationException::withMessages(['distraction' => 'No active distraction.']);
        }

        $active->update([
            'ended_at' => now(),
            'duration_seconds' => $active->started_at->diffInSeconds(now()),
        ]);

        return response()->json(['distraction' => DistractionResource::make($active)]);
    }

    /** Log a completed distraction by its duration (manual entry). */
    public function logManual(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'source' => ['required', Rule::in(Distraction::SOURCES)],
            'minutes' => ['required', 'integer', 'min:1', 'max:1440'],
            'date' => ['nullable', 'date'],
            'note' => ['nullable', 'string', 'max:255'],
        ]);

        $date = isset($validated['date']) ? Carbon::parse($validated['date']) : today();

        $distraction = $request->user()->distractions()->create([
            'source' => $validated['source'],
            'date' => $date->toDateString(),
            'started_at' => $date->copy()->setTimeFrom(now()),
            'ended_at' => $date->copy()->setTimeFrom(now()),
            'duration_seconds' => $validated['minutes'] * 60,
            'logged_manually' => true,
            'note' => $validated['note'] ?? null,
        ]);

        return response()->json(['distraction' => DistractionResource::make($distraction)], 201);
    }

    public function destroy(Request $request, Distraction $distraction): JsonResponse
    {
        abort_unless($distraction->user_id === $request->user()->id, 403);
        $distraction->delete();

        return response()->json(['message' => 'Removed.']);
    }

    /**
     * Wasted-time report: today's by-source breakdown + last-7-day daily trend.
     */
    public function report(Request $request): JsonResponse
    {
        $userId = $request->user()->id;

        $todayRows = $request->user()->distractions()
            ->whereDate('date', today())
            ->whereNotNull('ended_at')
            ->selectRaw('source, SUM(duration_seconds) as seconds')
            ->groupBy('source')
            ->pluck('seconds', 'source');

        $todayTotal = (int) $todayRows->sum();

        // Daily trend for the last 7 days.
        $trend = collect(range(6, 0))->map(function ($offset) use ($request) {
            $date = today()->subDays($offset);
            $seconds = (int) $request->user()->distractions()
                ->whereDate('date', $date)
                ->sum('duration_seconds');

            return [
                'date' => $date->toDateString(),
                'minutes' => (int) round($seconds / 60),
            ];
        });

        $weekTotal = (int) $request->user()->distractions()
            ->where('date', '>=', today()->subDays(6))
            ->sum('duration_seconds');

        return response()->json([
            'today_total_seconds' => $todayTotal,
            'by_source' => $todayRows->map(fn ($s) => (int) $s),
            'week_total_seconds' => $weekTotal,
            'trend' => $trend,
        ]);
    }
}
