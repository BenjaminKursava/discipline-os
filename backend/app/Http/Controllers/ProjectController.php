<?php

namespace App\Http\Controllers;

use App\Http\Resources\ProjectResource;
use App\Models\Project;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Validation\Rule;

class ProjectController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $projects = $request->user()->projects()
            ->with('milestones')
            ->latest()
            ->get();

        return ProjectResource::collection($projects);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'type' => ['sometimes', Rule::in(Project::TYPES)],
            'deadline' => ['nullable', 'date'],
        ]);

        $project = $request->user()->projects()->create($validated);
        $project->refresh()->load('milestones');

        return response()->json([
            'project' => ProjectResource::make($project),
        ], 201);
    }

    public function update(Request $request, Project $project): JsonResponse
    {
        $this->authorizeOwner($request, $project);
        $validated = $request->validate([
            'name' => ['sometimes', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'type' => ['sometimes', Rule::in(Project::TYPES)],
            'status' => ['sometimes', Rule::in(Project::STATUSES)],
            'deadline' => ['nullable', 'date'],
            'progress_pct' => ['sometimes', 'integer', 'min:0', 'max:100'],
        ]);
        $project->update($validated);

        return response()->json([
            'project' => ProjectResource::make($project->load('milestones')),
        ]);
    }

    public function destroy(Request $request, Project $project): JsonResponse
    {
        $this->authorizeOwner($request, $project);
        $project->delete();

        return response()->json(['message' => 'Project deleted.']);
    }

    private function authorizeOwner(Request $request, Project $project): void
    {
        abort_unless($project->user_id === $request->user()->id, 403);
    }
}
