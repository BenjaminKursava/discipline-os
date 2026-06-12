<?php

namespace App\Http\Controllers\Office;

use App\Http\Controllers\Controller;
use App\Http\Resources\AttendanceResource;
use App\Models\Attendance;
use App\Models\WorkBreak;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class BreakController extends Controller
{
    /** Start a break (tea/lunch/idle). Requires an active work session. */
    public function start(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'type' => ['required', Rule::in(WorkBreak::TYPES)],
        ]);

        $attendance = $this->activeAttendance($request);

        if ($attendance->activeBreak()) {
            throw ValidationException::withMessages(['break' => 'A break is already in progress.']);
        }

        $attendance->breaks()->create([
            'type' => $validated['type'],
            'started_at' => now(),
        ]);

        return $this->respond($attendance);
    }

    /** Stop the current break and add its duration to the day's total. */
    public function stop(Request $request): JsonResponse
    {
        $attendance = $this->activeAttendance($request);
        $active = $attendance->activeBreak();

        if (! $active) {
            throw ValidationException::withMessages(['break' => 'No break in progress.']);
        }

        $minutes = $active->started_at->diffInMinutes(now());
        $active->update(['ended_at' => now(), 'duration_minutes' => $minutes]);
        $attendance->increment('total_break_minutes', $minutes);

        return $this->respond($attendance->fresh());
    }

    /** The user's open work session for today (checked in, not out). */
    private function activeAttendance(Request $request): Attendance
    {
        $attendance = $request->user()->attendances()
            ->whereDate('date', today())
            ->with('breaks')
            ->first();

        if (! $attendance?->check_in || $attendance->check_out) {
            throw ValidationException::withMessages(['attendance' => 'You must be checked in to take a break.']);
        }

        return $attendance;
    }

    private function respond(Attendance $attendance): JsonResponse
    {
        return response()->json([
            'attendance' => AttendanceResource::make($attendance->load('breaks')),
        ]);
    }
}
