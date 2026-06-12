<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Per-user preferences: working hours, goals, productivity target,
 * theme, sound, and a flexible JSON bag of notification preferences.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('user_settings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();

            // Daily working-hours window (stored as HH:MM:SS time)
            $table->time('working_hours_start')->default('09:00:00');
            $table->time('working_hours_end')->default('18:00:00');

            // Goals & targets
            $table->unsignedSmallInteger('daily_goal_minutes')->default(480); // 8h
            $table->unsignedTinyInteger('productivity_target_pct')->default(80);

            // UI / behaviour
            $table->enum('theme', ['light', 'dark', 'system'])->default('system');
            $table->boolean('sound_enabled')->default(true);

            // Notification preferences (channels & toggles)
            $table->json('notification_prefs')->nullable();

            $table->timestamps();
            $table->unique('user_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('user_settings');
    }
};
