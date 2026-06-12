<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Doomscrolling / distraction sessions — either live-timed or logged manually.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('distractions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('source'); // instagram, youtube_shorts, facebook, netflix, browsing, social_media, other
            $table->date('date')->index();
            $table->timestamp('started_at');
            $table->timestamp('ended_at')->nullable();
            $table->unsignedInteger('duration_seconds')->default(0);
            $table->boolean('logged_manually')->default(false);
            $table->string('note')->nullable();
            $table->timestamps();

            $table->index(['user_id', 'date']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('distractions');
    }
};
