<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * The central task table — a scheduled activity for a given day. Drives
 * the timeline view, the daily table, scoring and analytics.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tasks', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('category_id')->nullable()->constrained()->nullOnDelete();

            $table->string('title');
            $table->text('description')->nullable();

            $table->enum('priority', ['low', 'medium', 'high', 'critical'])
                ->default('medium')
                ->index();
            $table->enum('status', [
                'pending', 'in_progress', 'completed', 'blocked', 'delayed', 'missed',
            ])->default('pending')->index();

            // Scheduling
            $table->date('scheduled_date')->index();
            $table->time('scheduled_start')->nullable();
            $table->time('scheduled_end')->nullable();

            // Actual execution
            $table->timestamp('started_at')->nullable();
            $table->timestamp('ended_at')->nullable();
            $table->timestamp('completed_at')->nullable();

            // Time accounting (minutes)
            $table->unsignedSmallInteger('estimated_minutes')->nullable();
            $table->unsignedInteger('actual_minutes')->default(0);
            $table->unsignedTinyInteger('progress_pct')->default(0);

            $table->text('notes')->nullable();

            // Source: manual or generated from a recurring rule (P3)
            $table->string('source')->default('manual');
            $table->unsignedBigInteger('recurring_rule_id')->nullable()->index();

            $table->timestamp('archived_at')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['user_id', 'scheduled_date']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tasks');
    }
};
