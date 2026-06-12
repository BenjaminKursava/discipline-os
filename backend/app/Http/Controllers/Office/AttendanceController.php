<?php

namespace App\Http\Controllers\Office;

use App\Http\Controllers\Controller;
use App\Http\Resources\AttendanceResource;
use App\Models\Attendance;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Validation\ValidationException;

class AttendanceController extends Controller
{
    /** Today's attendance for the current user (null if not checked in). */
    public function today(Request $request): JsonResponse
    {
        $attendance = $this->todayRecord($request);

        return response()->json([
            'attendance' => $attendance
                ? AttendanceResource::make($attendance->load('breaks'))
                : null,
        ]);
    }

    /** Last 30 days of attendance history. */
    public function history(Request $request): AnonymousResourceCollection
    {
        $records = $request->user()->attendances()
            ->with('breaks')
            ->orderByDesc('date')
            ->limit(30)
            ->get();

        return AttendanceResource::collection($records);
    }

    /** Check in for today. Late if after the user's configured start time. */
    public function checkIn(Request $request): JsonResponse
    {
        if ($this->todayRecord($request)?->check_in) {
            throw ValidationException::withMessages(['attendance' => 'Already checked in today.']);
        }

        $settings = $request->user()->settings;
        $startTime = $settings?->working_hours_start ?? '09:00:00';
        $late = now()->format('H:i:s') > $startTime;

        $attendance = Attendance::updateOrCreate(
            ['user_id' => $request->user()->id, 'date' => today()->toDateString()],
            ['check_in' => now(), 'late' => $late],
        );

        return response()->json([
            'attendance' => AttendanceResource::make($attendance->load('breaks')),
        ], 201);
    }

    /** Check out — ends any active break and computes worked minutes. */
    public function checkOut(Request $request): JsonResponse
    {
        $attendance = $this->todayRecord($request);

        if (! $attendance?->check_in) {
            throw ValidationException::withMessages(['attendance' => 'You have not checked in.']);
        }
        if ($attendance->check_out) {
            throw ValidationException::withMessages(['attendance' => 'Already checked out.']);
        }

        // Close any open break first.
        if ($active = $attendance->activeBreak()) {
            $minutes = $active->started_at->diffInMinutes(now());
            $active->update(['ended_at' => now(), 'duration_minutes' => $minutes]);
            $attendance->increment('total_break_minutes', $minutes);
            $attendance->refresh();
        }

        $attendance->check_out = now();
        $attendance->recomputeWorkMinutes();
        $attendance->save();

        return response()->json([
            'attendance' => AttendanceResource::make($attendance->load('breaks')),
        ]);
    }

    private function todayRecord(Request $request): ?Attendance
    {
        return $request->user()->attendances()
            ->whereDate('date', today())
            ->with('breaks')
            ->first();
    }
}
