<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

/**
 * Seeds the four application roles and a baseline permission set.
 * Idempotent — safe to run repeatedly.
 */
class RolesAndPermissionsSeeder extends Seeder
{
    public function run(): void
    {
        // Reset cached roles and permissions.
        app(PermissionRegistrar::class)->forgetCachedPermissions();

        $permissions = [
            // Tasks / scheduling
            'tasks.manage',
            // Office work
            'office.manage',
            'office.attendance.manage',
            // Manager capabilities
            'team.view',
            'team.assign_tasks',
            'reports.team.view',
            // Admin
            'users.manage',
            'roles.manage',
        ];

        foreach ($permissions as $permission) {
            Permission::firstOrCreate([
                'name' => $permission,
                'guard_name' => 'web',
            ]);
        }

        // Personal user — manages only their own data.
        $personal = Role::firstOrCreate(['name' => User::ROLE_PERSONAL, 'guard_name' => 'web']);
        $personal->syncPermissions(['tasks.manage']);

        // Employee — personal + office work.
        $employee = Role::firstOrCreate(['name' => User::ROLE_EMPLOYEE, 'guard_name' => 'web']);
        $employee->syncPermissions(['tasks.manage', 'office.manage', 'office.attendance.manage']);

        // Manager — employee + team oversight.
        $manager = Role::firstOrCreate(['name' => User::ROLE_MANAGER, 'guard_name' => 'web']);
        $manager->syncPermissions([
            'tasks.manage', 'office.manage', 'office.attendance.manage',
            'team.view', 'team.assign_tasks', 'reports.team.view',
        ]);

        // Admin — everything.
        $admin = Role::firstOrCreate(['name' => User::ROLE_ADMIN, 'guard_name' => 'web']);
        $admin->syncPermissions(Permission::all());
    }
}
