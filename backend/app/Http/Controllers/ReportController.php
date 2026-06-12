<?php

namespace App\Http\Controllers;

use App\Exports\ReportExport;
use App\Models\Report;
use App\Services\ReportService;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Maatwebsite\Excel\Facades\Excel;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ReportController extends Controller
{
    /** Live JSON preview of a report (no file generated). */
    public function preview(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'type' => ['required', Rule::in(['daily', 'weekly', 'monthly'])],
            'date' => ['nullable', 'date'],
        ]);

        $payload = (new ReportService($request->user()))
            ->build($validated['type'], $validated['date'] ?? null);

        return response()->json(['report' => $payload]);
    }

    /** List previously generated report files. */
    public function index(Request $request): JsonResponse
    {
        $reports = $request->user()->reports()->latest()->limit(50)->get()->map(fn (Report $r) => [
            'id' => $r->id,
            'type' => $r->type,
            'format' => $r->format,
            'period_start' => $r->period_start->toDateString(),
            'period_end' => $r->period_end->toDateString(),
            'created_at' => $r->created_at,
        ]);

        return response()->json(['reports' => $reports]);
    }

    /** Generate a PDF or XLSX, store it, and return its metadata. */
    public function generate(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'type' => ['required', Rule::in(['daily', 'weekly', 'monthly'])],
            'format' => ['required', Rule::in(['pdf', 'xlsx'])],
            'date' => ['nullable', 'date'],
        ]);

        $user = $request->user();
        $payload = (new ReportService($user))->build($validated['type'], $validated['date'] ?? null);

        $slug = "{$validated['type']}-{$payload['period']['start']}";
        $filename = "report-{$slug}-{$user->id}.{$validated['format']}";
        $path = "reports/{$filename}";

        if ($validated['format'] === 'pdf') {
            $pdf = Pdf::loadView('reports.report', ['payload' => $payload, 'user' => $user]);
            Storage::disk('public')->put($path, $pdf->output());
        } else {
            Excel::store(new ReportExport($payload), $path, 'public');
        }

        $report = $user->reports()->create([
            'type' => $validated['type'],
            'period_start' => $payload['period']['start'],
            'period_end' => $payload['period']['end'],
            'format' => $validated['format'],
            'file_path' => $path,
            'payload' => $payload,
        ]);

        return response()->json([
            'report' => [
                'id' => $report->id,
                'type' => $report->type,
                'format' => $report->format,
                'download_url' => route('reports.download', $report),
            ],
        ], 201);
    }

    /** Stream a generated report file for download. */
    public function download(Request $request, Report $report): StreamedResponse
    {
        abort_unless($report->user_id === $request->user()->id, 403);
        abort_unless(Storage::disk('public')->exists($report->file_path), 404);

        $name = "discipline-{$report->type}-report.{$report->format}";

        return Storage::disk('public')->download($report->file_path, $name);
    }
}
