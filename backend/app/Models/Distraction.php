<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Distraction extends Model
{
    public const SOURCES = [
        'instagram', 'youtube_shorts', 'facebook', 'netflix',
        'browsing', 'social_media', 'other',
    ];

    protected $fillable = [
        'user_id', 'source', 'date', 'started_at', 'ended_at',
        'duration_seconds', 'logged_manually', 'note',
    ];

    protected function casts(): array
    {
        return [
            'date' => 'date',
            'started_at' => 'datetime',
            'ended_at' => 'datetime',
            'duration_seconds' => 'integer',
            'logged_manually' => 'boolean',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
