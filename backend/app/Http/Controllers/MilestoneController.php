<?php

namespace App\Http\Controllers;

use App\Http\Resources\ProjectResource;
use App\Models\Milestone;
use App\Models\Project;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MilestoneController extends Controller
{
    /** Add a milestone to a project. */
    public function store(Request $request, Project $project): JsonResponse
    {
        $this->authorizeProject($request, $project);
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'due_date' => ['nullable', 'date'],
        ]);

        $project->milestones()->create([
            ...$validated,
            'sort_order' => (int) $project->milestones()->max('sort_order') + 1,
        ]);

        $project->recomputeProgress();

        return $this->respond($project);
    }

    /** Toggle a milestone's completion (recomputes project progress). */
    public function toggle(Request $request, Project $project, Milestone $milestone): JsonResponse
    {
        $this->authorizeProject($request, $project);
        abort_unless($milestone->project_id === $project->id, 404);

        $milestone->update([
            'completed_at' => $milestone->completed_at ? null : now(),
        ]);

        $project->recomputeProgress();

        return $this->respond($project);
    }

    public function destroy(Request $request, Project $project, Milestone $milestone): JsonResponse
    {
        $this->authorizeProject($request, $project);
        abort_unless($milestone->project_id === $project->id, 404);

        $milestone->delete();
        $project->recomputeProgress();

        return $this->respond($project);
    }

    private function authorizeProject(Request $request, Project $project): void
    {
        abort_unless($project->user_id === $request->user()->id, 403);
    }

    private function respond(Project $project): JsonResponse
    {
        return response()->json([
            'project' => ProjectResource::make($project->fresh()->load('milestones')),
        ]);
    }
}
