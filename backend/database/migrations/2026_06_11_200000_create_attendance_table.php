<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Daily office attendance — one row per user per day.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('attendance', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->date('date')->index();

            $table->timestamp('check_in')->nullable();
            $table->timestamp('check_out')->nullable();
            $table->boolean('late')->default(false);

            $table->unsignedInteger('total_work_minutes')->default(0);
            $table->unsignedInteger('total_break_minutes')->default(0);

            $table->timestamps();
            $table->unique(['user_id', 'date']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('attendance');
    }
};
