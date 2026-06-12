<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Per-user preferences (working hours, goals, theme, notifications).
 * One row per user (see migration unique constraint).
 */
class UserSettings extends Model
{
    protected $fillable = [
        'user_id',
        'working_hours_start',
        'working_hours_end',
        'daily_goal_minutes',
        'productivity_target_pct',
        'theme',
        'sound_enabled',
        'notification_prefs',
    ];

    protected function casts(): array
    {
        return [
            'daily_goal_minutes' => 'integer',
            'productivity_target_pct' => 'integer',
            'sound_enabled' => 'boolean',
            'notification_prefs' => 'array',
        ];
    }

    /** Sensible default notification preferences for new users. */
    public static function defaultNotificationPrefs(): array
    {
        return [
            'email_reminders' => true,
            'browser_notifications' => true,
            'task_start_reminder' => true,
            'missed_task_warning' => true,
            'doomscrolling_warning' => true,
            'inactivity_reminder' => true,
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
