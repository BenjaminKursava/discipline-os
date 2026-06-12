<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\UserSettings;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call(RolesAndPermissionsSeeder::class);
        $this->call(CategorySeeder::class);

        // One demo user per role. Password for all: "password".
        $demoUsers = [
            ['name' => 'Admin User', 'email' => 'admin@discipline.test', 'role' => User::ROLE_ADMIN],
            ['name' => 'Manager User', 'email' => 'manager@discipline.test', 'role' => User::ROLE_MANAGER],
            ['name' => 'Employee User', 'email' => 'employee@discipline.test', 'role' => User::ROLE_EMPLOYEE],
            ['name' => 'Personal User', 'email' => 'personal@discipline.test', 'role' => User::ROLE_PERSONAL],
        ];

        $created = [];
        foreach ($demoUsers as $data) {
            $user = User::firstOrCreate(
                ['email' => $data['email']],
                [
                    'name' => $data['name'],
                    'password' => Hash::make('password'),
                    'role' => $data['role'],
                    'email_verified_at' => now(),
                ],
            );

            $user->syncRoles([$data['role']]);

            $user->settings()->firstOrCreate(
                [],
                ['notification_prefs' => UserSettings::defaultNotificationPrefs()],
            );

            $created[$data['role']] = $user;
        }

        // Reporting lines: employee -> manager -> admin.
        $created[User::ROLE_MANAGER]?->update(['manager_id' => $created[User::ROLE_ADMIN]->id]);
        $created[User::ROLE_EMPLOYEE]?->update(['manager_id' => $created[User::ROLE_MANAGER]->id]);
    }
}
