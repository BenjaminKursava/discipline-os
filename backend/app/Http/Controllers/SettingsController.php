<?php

namespace App\Http\Controllers;

use App\Http\Requests\UpdateSettingsRequest;
use App\Http\Resources\UserSettingsResource;
use App\Models\UserSettings;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SettingsController extends Controller
{
    /** Current user's settings (auto-created with defaults if missing). */
    public function show(Request $request): JsonResponse
    {
        $settings = $request->user()->settings()->firstOrCreate(
            [],
            ['notification_prefs' => UserSettings::defaultNotificationPrefs()],
        );

        return response()->json([
            'settings' => UserSettingsResource::make($settings),
        ]);
    }

    /** Update preferences. notification_prefs is merged, not replaced. */
    public function update(UpdateSettingsRequest $request): JsonResponse
    {
        $settings = $request->user()->settings()->firstOrCreate(
            [],
            ['notification_prefs' => UserSettings::defaultNotificationPrefs()],
        );

        $data = $request->validated();

        if (array_key_exists('notification_prefs', $data)) {
            $data['notification_prefs'] = array_merge(
                $settings->notification_prefs ?? [],
                $data['notification_prefs'],
            );
        }

        $settings->update($data);

        return response()->json([
            'settings' => UserSettingsResource::make($settings->fresh()),
        ]);
    }
}
