<?php

namespace App\Http\Controllers;

use App\Models\Order;
use Illuminate\Http\Request;
use Inertia\Inertia;

class OrderController extends Controller
{
    public function index()
    {
        $orders = Order::with(['items.product', 'user'])
            ->latest()
            ->take(20)
            ->get()
            ->map(function ($order) {
                return [
                    'id' => $order->id,
                    'order_number' => $order->order_number,
                    'customer_name' => $order->customer_name,
                    'payment_method' => $order->payment_method,
                    'status' => $order->status,
                    'total' => (float) $order->total,
                    'paid_amount' => (float) $order->paid_amount,
                    'change_amount' => (float) $order->change_amount,
                    'created_at' => $order->created_at->format('d M Y H:i'),
                    'items' => $order->items->map(function ($item) {
                        return [
                            'product_name' => $item->product_name,
                            'quantity' => $item->quantity,
                            'total_price' => (float) $item->total_price,
                        ];
                    }),
                ];
            });

        $stats = [
            'total_sales' => Order::sum('total'),
            'today_sales' => Order::whereDate('created_at', today())->sum('total'),
            'orders_count' => Order::count(),
            'cash_orders' => Order::where('payment_method', 'cash')->count(),
        ];

        return Inertia::render('Orders/Index', [
            'orders' => $orders,
            'stats' => $stats,
        ]);
    }
}
