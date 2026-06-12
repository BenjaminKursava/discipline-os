<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreRecurringRuleRequest;
use App\Http\Requests\UpdateRecurringRuleRequest;
use App\Http\Resources\RecurringRuleResource;
use App\Models\RecurringRule;
use App\Services\RecurringTaskGenerator;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Carbon;

class RecurringRuleController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $rules = $request->user()->recurringRules()
            ->with('category')
            ->latest()
            ->get();

        return RecurringRuleResource::collection($rules);
    }

    public function store(StoreRecurringRuleRequest $request): JsonResponse
    {
        $rule = $request->user()->recurringRules()->create($request->validated());

        return response()->json(
            ['rule' => RecurringRuleResource::make($rule->load('category'))],
            201,
        );
    }

    public function update(UpdateRecurringRuleRequest $request, RecurringRule $recurringRule): JsonResponse
    {
        $this->authorizeOwner($request, $recurringRule);
        $recurringRule->update($request->validated());

        return response()->json([
            'rule' => RecurringRuleResource::make($recurringRule->load('category')),
        ]);
    }

    public function destroy(Request $request, RecurringRule $recurringRule): JsonResponse
    {
        $this->authorizeOwner($request, $recurringRule);
        $recurringRule->delete();

        return response()->json(['message' => 'Recurring rule deleted.']);
    }

    /**
     * Manually generate tasks from the current user's active rules for a date
     * (defaults to today). Useful for backfilling and for the planner.
     */
    public function generate(Request $request, RecurringTaskGenerator $generator): JsonResponse
    {
        $validated = $request->validate([
            'date' => ['nullable', 'date'],
        ]);

        $date = isset($validated['date']) ? Carbon::parse($validated['date']) : Carbon::today();
        $count = $generator->generateForDate($date, $request->user()->id);

        return response()->json([
            'message' => "Generated {$count} task(s).",
            'created' => $count,
            'date' => $date->toDateString(),
        ]);
    }

    /** Owner check (no shared rules, so a simple comparison). */
    private function authorizeOwner(Request $request, RecurringRule $rule): void
    {
        abort_unless($rule->user_id === $request->user()->id, 403);
    }
}
