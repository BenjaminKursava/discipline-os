<?php

namespace App\Http\Controllers;

use App\Services\ReminderService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    /** Recent notifications + unread count. */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        $items = $user->notifications()->latest()->limit(50)->get()->map(fn ($n) => [
            'id' => $n->id,
            'type' => $n->data['type'] ?? 'info',
            'title' => $n->data['title'] ?? '',
            'message' => $n->data['message'] ?? '',
            'level' => $n->data['level'] ?? 'info',
            'meta' => $n->data['meta'] ?? [],
            'read' => ! is_null($n->read_at),
            'created_at' => $n->created_at,
        ]);

        return response()->json([
            'notifications' => $items,
            'unread_count' => $user->unreadNotifications()->count(),
        ]);
    }

    public function unreadCount(Request $request): JsonResponse
    {
        return response()->json(['unread_count' => $request->user()->unreadNotifications()->count()]);
    }

    public function markRead(Request $request, string $id): JsonResponse
    {
        $request->user()->notifications()->where('id', $id)->update(['read_at' => now()]);

        return response()->json(['message' => 'Marked read.']);
    }

    public function markAllRead(Request $request): JsonResponse
    {
        $request->user()->unreadNotifications->markAsRead();

        return response()->json(['message' => 'All marked read.']);
    }

    /** Manually run the reminder sweep for the current user (also scheduled). */
    public function generate(Request $request, ReminderService $service): JsonResponse
    {
        $count = $service->generateFor($request->user());

        return response()->json(['created' => $count]);
    }
}
