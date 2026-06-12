<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

/**
 * Seeds the seven shared system categories. Idempotent.
 */
class CategorySeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            ['name' => 'Health', 'color' => '#22c55e', 'icon' => 'HeartPulse'],
            ['name' => 'Office', 'color' => '#3b82f6', 'icon' => 'Briefcase'],
            ['name' => 'Learning', 'color' => '#a855f7', 'icon' => 'GraduationCap'],
            ['name' => 'Personal', 'color' => '#f59e0b', 'icon' => 'User'],
            ['name' => 'Side Projects', 'color' => '#06b6d4', 'icon' => 'Rocket'],
            ['name' => 'Family', 'color' => '#ec4899', 'icon' => 'Users'],
            ['name' => 'Entertainment', 'color' => '#64748b', 'icon' => 'Tv'],
        ];

        foreach ($categories as $i => $data) {
            Category::updateOrCreate(
                ['slug' => Str::slug($data['name']), 'is_system' => true],
                [
                    'user_id' => null,
                    'name' => $data['name'],
                    'color' => $data['color'],
                    'icon' => $data['icon'],
                    'is_system' => true,
                    'sort_order' => $i,
                ],
            );
        }
    }
}
