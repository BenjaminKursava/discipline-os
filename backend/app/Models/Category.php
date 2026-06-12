<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Category extends Model
{
    protected $fillable = [
        'user_id', 'name', 'slug', 'color', 'icon', 'is_system', 'sort_order',
    ];

    protected function casts(): array
    {
        return [
            'is_system' => 'boolean',
            'sort_order' => 'integer',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function tasks(): HasMany
    {
        return $this->hasMany(Task::class);
    }

    /** System categories plus the given user's own categories. */
    public function scopeAvailableTo(Builder $query, int $userId): Builder
    {
        return $query->where('is_system', true)
            ->orWhere('user_id', $userId)
            ->orderBy('sort_order');
    }
}
