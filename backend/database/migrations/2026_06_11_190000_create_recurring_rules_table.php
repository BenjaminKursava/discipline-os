<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Recurring routine definitions. The scheduler materializes concrete
 * tasks from these each day (see GenerateRecurringTasks command).
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('recurring_rules', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('category_id')->nullable()->constrained()->nullOnDelete();

            $table->string('title');
            $table->text('description')->nullable();
            $table->enum('priority', ['low', 'medium', 'high', 'critical'])->default('medium');

            // daily | weekly | monthly | custom
            $table->enum('frequency', ['daily', 'weekly', 'monthly', 'custom'])->default('daily');
            // ISO weekday numbers (1=Mon … 7=Sun) for weekly/custom
            $table->json('days_of_week')->nullable();
            // 1–31 for monthly
            $table->unsignedTinyInteger('day_of_month')->nullable();

            $table->time('start_time')->nullable();
            $table->time('end_time')->nullable();
            $table->unsignedSmallInteger('estimated_minutes')->nullable();

            $table->boolean('active')->default(true);
            $table->date('last_generated_date')->nullable();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('recurring_rules');
    }
};
