<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class Task extends Model
{
    use HasFactory, SoftDeletes;

    public const STATUS_PENDING = 'pending';
    public const STATUS_IN_PROGRESS = 'in_progress';
    public const STATUS_COMPLETED = 'completed';
    public const STATUS_BLOCKED = 'blocked';
    public const STATUS_DELAYED = 'delayed';
    public const STATUS_MISSED = 'missed';

    public const PRIORITIES = ['low', 'medium', 'high', 'critical'];

    protected $fillable = [
        'user_id', 'category_id', 'title', 'description',
        'priority', 'status', 'scheduled_date', 'scheduled_start', 'scheduled_end',
        'started_at', 'ended_at', 'completed_at',
        'estimated_minutes', 'actual_minutes', 'progress_pct',
        'notes', 'source', 'recurring_rule_id', 'archived_at',
    ];

    protected function casts(): array
    {
        return [
            'scheduled_date' => 'date',
            'started_at' => 'datetime',
            'ended_at' => 'datetime',
            'completed_at' => 'datetime',
            'archived_at' => 'datetime',
            'estimated_minutes' => 'integer',
            'actual_minutes' => 'integer',
            'progress_pct' => 'integer',
        ];
    }

    /* Relationships ---------------------------------------------------- */

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    /* Scopes ----------------------------------------------------------- */

    public function scopeForUser(Builder $q, int $userId): Builder
    {
        return $q->where('user_id', $userId);
    }

    public function scopeForDate(Builder $q, string $date): Builder
    {
        return $q->whereDate('scheduled_date', $date);
    }

    public function scopeNotArchived(Builder $q): Builder
    {
        return $q->whereNull('archived_at');
    }

    /* Behavior --------------------------------------------------------- */

    /** Mark the task complete (sets status, progress, timestamps). */
    public function markCompleted(): void
    {
        $this->forceFill([
            'status' => self::STATUS_COMPLETED,
            'progress_pct' => 100,
            'completed_at' => now(),
            'ended_at' => $this->ended_at ?? now(),
        ])->save();
    }

    /** Reset the task back to pending (clears completion state). */
    public function resetToPending(): void
    {
        $this->forceFill([
            'status' => self::STATUS_PENDING,
            'progress_pct' => 0,
            'completed_at' => null,
            'started_at' => null,
            'ended_at' => null,
        ])->save();
    }
}
