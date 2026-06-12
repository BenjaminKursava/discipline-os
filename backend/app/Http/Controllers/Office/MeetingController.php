<?php

namespace App\Http\Controllers\Office;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreMeetingRequest;
use App\Http\Resources\MeetingResource;
use App\Models\Meeting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class MeetingController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $meetings = $request->user()->meetings()
            ->orderByDesc('scheduled_at')
            ->limit(100)
            ->get();

        return MeetingResource::collection($meetings);
    }

    public function store(StoreMeetingRequest $request): JsonResponse
    {
        $meeting = $request->user()->meetings()->create($request->validated());

        return response()->json(['meeting' => MeetingResource::make($meeting)], 201);
    }

    public function update(StoreMeetingRequest $request, Meeting $meeting): JsonResponse
    {
        abort_unless($meeting->user_id === $request->user()->id, 403);
        $meeting->update($request->validated());

        return response()->json(['meeting' => MeetingResource::make($meeting)]);
    }

    public function destroy(Request $request, Meeting $meeting): JsonResponse
    {
        abort_unless($meeting->user_id === $request->user()->id, 403);
        $meeting->delete();

        return response()->json(['message' => 'Meeting deleted.']);
    }
}
