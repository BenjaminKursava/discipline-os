<?php

namespace App\Http\Controllers;

use App\Http\Resources\LearningItemResource;
use App\Models\LearningItem;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class LearningController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $items = $request->user()->learningItems()->latest()->get();

        return LearningItemResource::collection($items);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'topic' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'goal_hours' => ['nullable', 'numeric', 'min:0', 'max:99999'],
        ]);

        $item = $request->user()->learningItems()->create($validated);

        return response()->json(['item' => LearningItemResource::make($item)], 201);
    }

    public function update(Request $request, LearningItem $learning): JsonResponse
    {
        $this->authorizeOwner($request, $learning);
        $validated = $request->validate([
            'topic' => ['sometimes', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'goal_hours' => ['nullable', 'numeric', 'min:0', 'max:99999'],
            'active' => ['sometimes', 'boolean'],
        ]);
        $learning->update($validated);
        $learning->recompute();

        return response()->json(['item' => LearningItemResource::make($learning->fresh())]);
    }

    public function destroy(Request $request, LearningItem $learning): JsonResponse
    {
        $this->authorizeOwner($request, $learning);
        $learning->delete();

        return response()->json(['message' => 'Learning item deleted.']);
    }

    /** Log study minutes for a date, then recompute hours/progress/streak. */
    public function log(Request $request, LearningItem $learning): JsonResponse
    {
        $this->authorizeOwner($request, $learning);
        $validated = $request->validate([
            'minutes' => ['required', 'integer', 'min:1', 'max:1440'],
            'date' => ['nullable', 'date'],
        ]);

        $learning->logs()->create([
            'date' => $validated['date'] ?? today()->toDateString(),
            'minutes' => $validated['minutes'],
        ]);

        $learning->recompute();

        return response()->json(['item' => LearningItemResource::make($learning->fresh())]);
    }

    private function authorizeOwner(Request $request, LearningItem $item): void
    {
        abort_unless($item->user_id === $request->user()->id, 403);
    }
}
