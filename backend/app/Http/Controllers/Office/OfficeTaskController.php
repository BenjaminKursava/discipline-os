<?php

namespace App\Http\Controllers\Office;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreOfficeTaskRequest;
use App\Http\Requests\UpdateOfficeTaskRequest;
use App\Http\Resources\OfficeTaskResource;
use App\Models\OfficeTask;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class OfficeTaskController extends Controller
{
    /** The current user's office tasks. */
    public function index(Request $request): AnonymousResourceCollection
    {
        $tasks = OfficeTask::forUser($request->user()->id)
            ->with('assignedBy')
            ->orderByRaw("FIELD(status,'in_progress','pending','blocked','delayed','completed','missed')")
            ->orderBy('deadline')
            ->get();

        return OfficeTaskResource::collection($tasks);
    }

    public function store(StoreOfficeTaskRequest $request): JsonResponse
    {
        $task = $request->user()->officeTasks()->create($request->validated());
        $task->refresh();

        return response()->json(['task' => OfficeTaskResource::make($task)], 201);
    }

    public function update(UpdateOfficeTaskRequest $request, OfficeTask $officeTask): JsonResponse
    {
        $this->authorizeOwner($request, $officeTask);

        $data = $request->validated();
        // Keep completed_at in sync with status transitions.
        if (($data['status'] ?? null) === OfficeTask::STATUS_COMPLETED) {
            $data['completed_at'] = now();
            $data['progress_pct'] = 100;
        }
        $officeTask->update($data);

        return response()->json(['task' => OfficeTaskResource::make($officeTask->load('assignedBy'))]);
    }

    public function destroy(Request $request, OfficeTask $officeTask): JsonResponse
    {
        $this->authorizeOwner($request, $officeTask);
        $officeTask->delete();

        return response()->json(['message' => 'Office task deleted.']);
    }

    public function complete(Request $request, OfficeTask $officeTask): JsonResponse
    {
        $this->authorizeOwner($request, $officeTask);
        $officeTask->markCompleted();

        return response()->json(['task' => OfficeTaskResource::make($officeTask->load('assignedBy'))]);
    }

    private function authorizeOwner(Request $request, OfficeTask $task): void
    {
        abort_unless($task->user_id === $request->user()->id, 403);
    }
}
