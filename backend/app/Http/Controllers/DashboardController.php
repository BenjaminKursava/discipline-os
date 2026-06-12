<?php

namespace App\Http\Controllers;

use App\Services\DashboardService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    /** Scores + widgets for the dashboard header. */
    public function index(Request $request): JsonResponse
    {
        $service = new DashboardService($request->user());

        return response()->json([
            'scores' => $service->scores(),
            'widgets' => $service->widgets(),
        ]);
    }

    /** Daily analytics time-series (default 14 days, max 90). */
    public function analytics(Request $request): JsonResponse
    {
        $days = (int) $request->integer('days', 14);
        $days = max(7, min(90, $days));

        $service = new DashboardService($request->user());

        return response()->json([
            'days' => $days,
            'series' => $service->analytics($days),
        ]);
    }
}
