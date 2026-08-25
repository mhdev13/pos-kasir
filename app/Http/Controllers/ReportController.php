<?php

namespace App\Http\Controllers;

use App\Models\Order;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ReportController extends Controller
{
    public function index(Request $request)
    {
        $start = $request->input('start_date', now()->startOfMonth()->toDateString());
        $end = $request->input('end_date', now()->toDateString());

        $orders = Order::with('items.product', 'member')
            ->whereBetween('created_at', [$start.' 00:00:00', $end.' 23:59:59'])
            ->orderBy('created_at', 'desc')
            ->get();

        $totalSales = $orders->sum('total');
        $dailySales = $orders->groupBy(fn ($order) => $order->created_at->format('Y-m-d'))
            ->map(fn ($group) => $group->sum('total'))
            ->sortKeys();

        $cashflowByMethod = Order::query()
            ->whereBetween('created_at', [$start.' 00:00:00', $end.' 23:59:59'])
            ->selectRaw('payment_method, SUM(total) as total, COUNT(*) as count')
            ->groupBy('payment_method')
            ->get();

        $netCashflow = $orders->sum('paid_amount') - $orders->sum('change_amount');

        return Inertia::render('Reports/Index', [
            'orders' => $orders->map(function ($order) {
                return [
                    'id' => $order->id,
                    'order_number' => $order->order_number,
                    'customer_name' => $order->customer_name,
                    'payment_method' => $order->payment_method,
                    'total' => (float) $order->total,
                    'discount' => (float) $order->discount,
                    'paid_amount' => (float) $order->paid_amount,
                    'created_at' => $order->created_at->format('d M Y H:i'),
                    'member' => $order->member ? $order->member->name : null,
                ];
            }),
            'stats' => [
                'total_sales' => (float) $totalSales,
                'total_orders' => $orders->count(),
                'average_order' => $orders->count() > 0 ? $totalSales / $orders->count() : 0,
                'discount_total' => (float) $orders->sum('discount'),
                'net_cashflow' => (float) $netCashflow,
                'cash_in' => (float) $orders->sum('paid_amount'),
                'cash_out' => (float) $orders->sum('change_amount'),
            ],
            'daily_sales' => $dailySales->toArray(),
            'payment_method_totals' => $cashflowByMethod->map(function ($item) {
                return [
                    'method' => $item->payment_method,
                    'total' => (float) $item->total,
                    'count' => (int) $item->count,
                ];
            })->values()->all(),
            'filters' => [
                'start_date' => $start,
                'end_date' => $end,
            ],
        ]);
    }

    public function exportExcel(Request $request)
    {
        $start = $request->input('start_date', now()->startOfMonth()->toDateString());
        $end = $request->input('end_date', now()->toDateString());

        $orders = Order::with('member')->whereBetween('created_at', [$start.' 00:00:00', $end.' 23:59:59'])->orderBy('created_at', 'desc')->get();

        $filename = 'laporan-penjualan-'.$start.'-to-'.$end.'.csv';

        $headers = [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => 'attachment; filename="'.$filename.'"',
        ];

        $callback = function () use ($orders) {
            $handle = fopen('php://output', 'w');
            fputcsv($handle, ['Order Number', 'Customer', 'Member', 'Payment', 'Subtotal', 'Discount', 'Tax', 'Total', 'Date']);

            foreach ($orders as $order) {
                fputcsv($handle, [
                    $order->order_number,
                    $order->customer_name,
                    $order->member ? $order->member->name : '-',
                    $order->payment_method,
                    $order->subtotal,
                    $order->discount,
                    $order->tax,
                    $order->total,
                    $order->created_at->format('Y-m-d H:i:s'),
                ]);
            }

            fclose($handle);
        };

        return response()->streamDownload($callback, $filename, $headers);
    }

    public function exportPdf(Request $request)
    {
        $start = $request->input('start_date', now()->startOfMonth()->toDateString());
        $end = $request->input('end_date', now()->toDateString());

        $orders = Order::with('member')->whereBetween('created_at', [$start.' 00:00:00', $end.' 23:59:59'])->orderBy('created_at', 'desc')->get();

        return view('report-pdf', [
            'orders' => $orders,
            'start' => $start,
            'end' => $end,
            'total' => $orders->sum('total'),
        ]);
    }
}
