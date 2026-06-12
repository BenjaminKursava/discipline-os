<?php

use App\Http\Controllers\Auth\AuthController;
use App\Http\Controllers\Auth\EmailVerificationController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\DistractionController;
use App\Http\Controllers\FocusController;
use App\Http\Controllers\HabitController;
use App\Http\Controllers\LearningController;
use App\Http\Controllers\MilestoneController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\Office\AttendanceController;
use App\Http\Controllers\Office\BreakController;
use App\Http\Controllers\Office\MeetingController;
use App\Http\Controllers\Office\OfficeTaskController;
use App\Http\Controllers\Office\TeamController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\ProjectController;
use App\Http\Controllers\RecurringRuleController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\SettingsController;
use App\Http\Controllers\TaskController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes (prefix: /api/v1)
|--------------------------------------------------------------------------
| The version prefix is configured in bootstrap/app.php (apiPrefix).
| Module route groups are added per phase.
*/

// Lightweight health check — no DB access, works before migrations.
Route::get('/health', function () {
    return response()->json([
        'status' => 'ok',
        'app' => config('app.name'),
        'version' => 'v1',
        'laravel' => app()->version(),
        'time' => now()->toIso8601String(),
    ]);
});

/*
| ---------------------------------------------------------------------------
| Authentication (public, rate-limited)
| ---------------------------------------------------------------------------
*/
Route::prefix('auth')->group(function () {
    Route::post('/register', [AuthController::class, 'register'])
        ->middleware('throttle:10,1');
    Route::post('/login', [AuthController::class, 'login'])
        ->middleware('throttle:10,1');
    Route::post('/forgot-password', [AuthController::class, 'forgotPassword'])
        ->middleware('throttle:5,1');
    Route::post('/reset-password', [AuthController::class, 'resetPassword'])
        ->middleware('throttle:5,1');

    // Authenticated auth actions
    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/me', [AuthController::class, 'me']);
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::post('/email/resend', [AuthController::class, 'resendVerification'])
            ->middleware('throttle:5,1');
    });
});

// Signed email-verification link target (hit from the email).
Route::get('/auth/email/verify/{id}/{hash}', [EmailVerificationController::class, 'verify'])
    ->middleware('signed')
    ->name('verification.verify');

/*
| ---------------------------------------------------------------------------
| Authenticated app routes
| ---------------------------------------------------------------------------
*/
Route::middleware('auth:sanctum')->group(function () {
    // Profile
    Route::get('/profile', [ProfileController::class, 'show']);
    Route::put('/profile', [ProfileController::class, 'update']);
    Route::post('/profile/avatar', [ProfileController::class, 'uploadAvatar']);

    // Settings
    Route::get('/settings', [SettingsController::class, 'show']);
    Route::put('/settings', [SettingsController::class, 'update']);

    // Dashboard & analytics
    Route::get('/dashboard', [DashboardController::class, 'index']);
    Route::get('/analytics', [DashboardController::class, 'analytics']);

    // Categories
    Route::get('/categories', [CategoryController::class, 'index']);

    // Tasks
    Route::get('/tasks', [TaskController::class, 'index']);
    Route::post('/tasks', [TaskController::class, 'store']);
    Route::get('/tasks/{task}', [TaskController::class, 'show']);
    Route::put('/tasks/{task}', [TaskController::class, 'update']);
    Route::delete('/tasks/{task}', [TaskController::class, 'destroy']);

    // Task actions
    Route::post('/tasks/{task}/complete', [TaskController::class, 'complete']);
    Route::post('/tasks/{task}/reset', [TaskController::class, 'reset']);
    Route::post('/tasks/{task}/duplicate', [TaskController::class, 'duplicate']);
    Route::post('/tasks/{task}/move-tomorrow', [TaskController::class, 'moveToTomorrow']);
    Route::post('/tasks/{task}/archive', [TaskController::class, 'archive']);
    Route::patch('/tasks/{task}/progress', [TaskController::class, 'updateProgress']);

    // Recurring rules
    Route::get('/recurring-rules', [RecurringRuleController::class, 'index']);
    Route::post('/recurring-rules', [RecurringRuleController::class, 'store']);
    Route::put('/recurring-rules/{recurringRule}', [RecurringRuleController::class, 'update']);
    Route::delete('/recurring-rules/{recurringRule}', [RecurringRuleController::class, 'destroy']);
    Route::post('/recurring-rules/generate', [RecurringRuleController::class, 'generate']);

    /*
    | Office work
    */
    Route::prefix('office')->group(function () {
        // Attendance
        Route::get('/attendance/today', [AttendanceController::class, 'today']);
        Route::get('/attendance/history', [AttendanceController::class, 'history']);
        Route::post('/attendance/check-in', [AttendanceController::class, 'checkIn']);
        Route::post('/attendance/check-out', [AttendanceController::class, 'checkOut']);

        // Breaks
        Route::post('/breaks/start', [BreakController::class, 'start']);
        Route::post('/breaks/stop', [BreakController::class, 'stop']);

        // Office tasks
        Route::get('/tasks', [OfficeTaskController::class, 'index']);
        Route::post('/tasks', [OfficeTaskController::class, 'store']);
        Route::put('/tasks/{officeTask}', [OfficeTaskController::class, 'update']);
        Route::delete('/tasks/{officeTask}', [OfficeTaskController::class, 'destroy']);
        Route::post('/tasks/{officeTask}/complete', [OfficeTaskController::class, 'complete']);

        // Meetings
        Route::get('/meetings', [MeetingController::class, 'index']);
        Route::post('/meetings', [MeetingController::class, 'store']);
        Route::put('/meetings/{meeting}', [MeetingController::class, 'update']);
        Route::delete('/meetings/{meeting}', [MeetingController::class, 'destroy']);

        // Manager / admin team features
        Route::middleware('role:manager|admin')->group(function () {
            Route::get('/team', [TeamController::class, 'index']);
            Route::post('/team/assign-task', [TeamController::class, 'assignTask']);
            Route::get('/team/report', [TeamController::class, 'report']);
        });
    });

    /*
    | Habits
    */
    Route::get('/habits', [HabitController::class, 'index']);
    Route::post('/habits', [HabitController::class, 'store']);
    Route::put('/habits/{habit}', [HabitController::class, 'update']);
    Route::delete('/habits/{habit}', [HabitController::class, 'destroy']);
    Route::post('/habits/{habit}/log', [HabitController::class, 'log']);

    /*
    | Learning
    */
    Route::get('/learning', [LearningController::class, 'index']);
    Route::post('/learning', [LearningController::class, 'store']);
    Route::put('/learning/{learning}', [LearningController::class, 'update']);
    Route::delete('/learning/{learning}', [LearningController::class, 'destroy']);
    Route::post('/learning/{learning}/log', [LearningController::class, 'log']);

    /*
    | Personal projects + milestones
    */
    Route::get('/projects', [ProjectController::class, 'index']);
    Route::post('/projects', [ProjectController::class, 'store']);
    Route::put('/projects/{project}', [ProjectController::class, 'update']);
    Route::delete('/projects/{project}', [ProjectController::class, 'destroy']);
    Route::post('/projects/{project}/milestones', [MilestoneController::class, 'store']);
    Route::post('/projects/{project}/milestones/{milestone}/toggle', [MilestoneController::class, 'toggle']);
    Route::delete('/projects/{project}/milestones/{milestone}', [MilestoneController::class, 'destroy']);

    /*
    | Distraction / doomscrolling tracking
    */
    Route::get('/distractions', [DistractionController::class, 'index']);
    Route::get('/distractions/report', [DistractionController::class, 'report']);
    Route::post('/distractions/start', [DistractionController::class, 'start']);
    Route::post('/distractions/stop', [DistractionController::class, 'stop']);
    Route::post('/distractions/manual', [DistractionController::class, 'logManual']);
    Route::delete('/distractions/{distraction}', [DistractionController::class, 'destroy']);

    /*
    | Focus mode / Pomodoro
    */
    Route::get('/focus/current', [FocusController::class, 'current']);
    Route::get('/focus/today', [FocusController::class, 'today']);
    Route::post('/focus/start', [FocusController::class, 'start']);
    Route::post('/focus/stop', [FocusController::class, 'stop']);

    /*
    | Notifications
    */
    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::get('/notifications/unread-count', [NotificationController::class, 'unreadCount']);
    Route::post('/notifications/generate', [NotificationController::class, 'generate']);
    Route::post('/notifications/{id}/read', [NotificationController::class, 'markRead']);
    Route::post('/notifications/read-all', [NotificationController::class, 'markAllRead']);

    /*
    | Reports
    */
    Route::get('/reports', [ReportController::class, 'index']);
    Route::get('/reports/preview', [ReportController::class, 'preview']);
    Route::post('/reports/generate', [ReportController::class, 'generate']);
    Route::get('/reports/{report}/download', [ReportController::class, 'download'])->name('reports.download');
});
