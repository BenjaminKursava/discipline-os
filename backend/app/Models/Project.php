<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Project extends Model
{
    public const TYPES = ['side', 'freelance', 'startup', 'personal'];
    public const STATUSES = ['active', 'paused', 'completed'];

    protected $fillable = [
        'user_id', 'name', 'description', 'type', 'status', 'deadline', 'progress_pct',
    ];

    protected function casts(): array
    {
        return [
            'deadline' => 'date',
            'progress_pct' => 'integer',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function milestones(): HasMany
    {
        return $this->hasMany(Milestone::class)->orderBy('sort_order');
    }

    /** Recompute progress from milestone completion ratio. */
    public function recomputeProgress(): void
    {
        $total = $this->milestones()->count();
        if ($total === 0) {
            return;
        }
        $done = $this->milestones()->whereNotNull('completed_at')->count();
        $pct = (int) round($done / $total * 100);

        $this->update([
            'progress_pct' => $pct,
            'status' => $pct >= 100 ? 'completed' : ($this->status === 'completed' ? 'active' : $this->status),
        ]);
    }
}
