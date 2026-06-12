<?php

namespace App\Exports;

use Maatwebsite\Excel\Concerns\FromArray;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithTitle;

/**
 * Flattens a report payload into a single "Section / Metric / Value" sheet.
 */
class ReportExport implements FromArray, WithHeadings, WithTitle
{
    /**
     * @param  array<string, mixed>  $payload
     */
    public function __construct(private array $payload) {}

    public function title(): string
    {
        return ucfirst($this->payload['type']).' Report';
    }

    /**
     * @return array<int, array<int, string|int|float>>
     */
    public function array(): array
    {
        $p = $this->payload;
        $rows = [];

        $rows[] = ['Period', 'Range', $p['period']['label']];

        foreach ($p['summary'] as $k => $v) {
            $rows[] = ['Summary', ucwords(str_replace('_', ' ', $k)), $v];
        }
        foreach ($p['tasks'] as $k => $v) {
            $rows[] = ['Tasks', ucfirst($k), $v];
        }
        foreach ($p['habits'] as $habit) {
            $rows[] = ['Habit', $habit['name'], "Completed {$habit['completed_days']}d · streak {$habit['current_streak']}"];
        }
        foreach ($p['distractions'] as $source => $minutes) {
            $rows[] = ['Distraction', ucwords(str_replace('_', ' ', $source)), "{$minutes} min"];
        }

        return $rows;
    }

    /**
     * @return array<int, string>
     */
    public function headings(): array
    {
        return ['Section', 'Metric', 'Value'];
    }
}
