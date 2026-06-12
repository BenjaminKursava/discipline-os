<?php

namespace App\Http\Controllers\Office;

use App\Http\Controllers\Controller;
use App\Http\Resources\OfficeTaskResource;
use App\Models\OfficeTask;
use App\Models\Task;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class TeamController extends Controller
{
    /**
     * Team overview for a manager/admin: each report with today's attendance
     * status and office-task completion stats.
     */
    public function index(Request $request): JsonResponse
    {
        $reports = $this->reports($request->user());

        $members = $reports->map(function (User $member) {
            $attendance = $member->attendances()->whereDate('date', today())->with('breaks')->first();
            $tasks = $member->officeTasks();

            return [
                'id' => $member->id,
                'name' => $member->name,
                'email' => $member->email,
                'role' => $member->role,
                'attendance' => [
                    'status' => $this->attendanceStatus($attendance),
                    'check_in' => $attendance?->check_in,
                    'late' => (bool) $attendance?->late,
                    'work_minutes' => $attendance?->total_work_minutes ?? 0,
                ],
                'tasks' => [
                    'total' => (clone $tasks)->count(),
                    'completed' => (clone $tasks)->where('status', 'completed')->count(),
                    'in_progress' => (clone $tasks)->where('status', 'in_progress')->count(),
                ],
            ];
        })->values();

        return response()->json(['members' => $members]);
    }

    /** Assign a new office task to a direct report. */
    public function assignTask(Request $request): JsonResponse
    {
        $reportIds = $this->reports($request->user())->pluck('id');

        $validated = $request->validate([
            'user_id' => ['required', 'integer', Rule::in($reportIds)],
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'department' => ['nullable', 'string', 'max:120'],
            'priority' => ['sometimes', Rule::in(Task::PRIORITIES)],
            'deadline' => ['nullable', 'date'],
            'estimated_hours' => ['nullable', 'numeric', 'min:0', 'max:999'],
        ]);

        $task = OfficeTask::create([
            ...$validated,
            'assigned_by' => $request->user()->id,
        ]);

        return response()->json([
            'task' => OfficeTaskResource::make($task->load(['assignedBy', 'user'])),
        ], 201);
    }

    /** Aggregate attendance + productivity report for the team. */
    public function report(Request $request): JsonResponse
    {
        $reports = $this->reports($request->user());

        $rows = $reports->map(function (User $member) {
            $attendances = $member->attendances()->orderByDesc('date')->limit(30)->get();
            $tasks = $member->officeTasks()->get();
            $completed = $tasks->where('status', 'completed')->count();

            return [
                'id' => $member->id,
                'name' => $member->name,
                'days_present' => $attendances->whereNotNull('check_in')->count(),
                'days_late' => $attendances->where('late', true)->count(),
                'avg_work_hours' => round($attendances->avg('total_work_minutes') / 60, 1) ?: 0,
                'task_completion_pct' => $tasks->count()
                    ? round($completed / $tasks->count() * 100)
                    : 0,
            ];
        })->values();

        return response()->json(['report' => $rows]);
    }

    /** Direct reports (and, for admins, all employees). */
    private function reports(User $manager)
    {
        if ($manager->isAdmin()) {
            return User::whereIn('role', [User::ROLE_MANAGER, User::ROLE_EMPLOYEE])->get();
        }

        return $manager->subordinates()->get();
    }

    private function attendanceStatus($attendance): string
    {
        if (! $attendance?->check_in) {
            return 'not_checked_in';
        }
        if ($attendance->check_out) {
            return 'checked_out';
        }

        return $attendance->activeBreak() ? 'on_break' : 'working';
    }
}
