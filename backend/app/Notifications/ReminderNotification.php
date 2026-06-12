<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

/**
 * Generic in-app reminder/alert stored on the database channel.
 */
class ReminderNotification extends Notification
{
    use Queueable;

    /**
     * @param  array<string, mixed>  $meta
     */
    public function __construct(
        public string $type,      // task_upcoming | task_missed | inactivity | info
        public string $title,
        public string $message,
        public string $level = 'info', // info | warning | danger | success
        public array $meta = [],
    ) {}

    /**
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['database'];
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'type' => $this->type,
            'title' => $this->title,
            'message' => $this->message,
            'level' => $this->level,
            'meta' => $this->meta,
        ];
    }
}
