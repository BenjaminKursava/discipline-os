<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Attendance extends Model
{
    protected $table = 'attendance';

    protected $fillable = [
        'user_id', 'date', 'check_in', 'check_out', 'late',
        'total_work_minutes', 'total_break_minutes',
    ];

    protected function casts(): array
    {
        return [
            'date' => 'date',
            'check_in' => 'datetime',
            'check_out' => 'datetime',
            'late' => 'boolean',
            'total_work_minutes' => 'integer',
            'total_break_minutes' => 'integer',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function breaks(): HasMany
    {
        return $this->hasMany(WorkBreak::class);
    }

    /** Is there an open (not yet ended) break right now? */
    public function activeBreak(): ?WorkBreak
    {
        return $this->breaks()->whereNull('ended_at')->latest('started_at')->first();
    }

    /** Recompute worked minutes from check-in/out minus break time. */
    public function recomputeWorkMinutes(): void
    {
        if (! $this->check_in || ! $this->check_out) {
            return;
        }
        $gross = $this->check_in->diffInMinutes($this->check_out);
        $this->total_work_minutes = max(0, $gross - $this->total_break_minutes);
    }
}
