<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * A break session. Named WorkBreak because "Break" is a PHP reserved word;
 * the underlying table is still `breaks`.
 */
class WorkBreak extends Model
{
    protected $table = 'breaks';

    public const TYPES = ['tea', 'lunch', 'idle', 'other'];

    protected $fillable = [
        'attendance_id', 'type', 'started_at', 'ended_at', 'duration_minutes',
    ];

    protected function casts(): array
    {
        return [
            'started_at' => 'datetime',
            'ended_at' => 'datetime',
            'duration_minutes' => 'integer',
        ];
    }

    public function attendance(): BelongsTo
    {
        return $this->belongsTo(Attendance::class);
    }
}
