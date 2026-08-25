<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Member;
use App\Models\Order;
use App\Models\Product;
use App\Services\PaymentGatewayService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;
use Inertia\Inertia;

class PosController extends Controller
{
    public function index()
    {
        $products = Product::with('category')->where('is_active', true)->orderBy('name')->get();
        $categories = Category::orderBy('name')->get();
        $members = Member::where('is_active', true)->orderBy('name')->get();
        $lowStockProducts = Product::with('category')->where('stock', '<=', 10)->orderBy('stock')->get();

        $categorySales = Product::query()
            ->join('categories', 'categories.id', '=', 'products.category_id')
            ->join('order_items', 'order_items.product_id', '=', 'products.id')
            ->selectRaw('categories.name as category_name, SUM(order_items.total_price) as total_revenue')
            ->groupBy('categories.id', 'categories.name')
            ->orderByDesc('total_revenue')
            ->get();

        $startDate = now()->subDays(6)->startOfDay();
        $dailySales = collect(range(0, 6))->mapWithKeys(function ($offset) use ($startDate) {
            $date = $startDate->copy()->addDays($offset);
            $total = Order::whereDate('created_at', $date)->sum('total');

            return [$date->format('Y-m-d') => (float) $total];
        });

        $monthStart = now()->startOfMonth();
        $monthlySales = collect(range(0, 5))->mapWithKeys(function ($offset) use ($monthStart) {
            $date = $monthStart->copy()->addMonths($offset);
            $total = Order::whereMonth('created_at', $date->month)
                ->whereYear('created_at', $date->year)
                ->sum('total');

            return [$date->format('Y-m') => (float) $total];
        });

        $stats = [
            'total_products' => Product::count(),
            'total_orders' => Order::count(),
            'today_orders' => Order::whereDate('created_at', today())->count(),
            'today_revenue' => Order::whereDate('created_at', today())->sum('total'),
            'monthly_revenue' => Order::whereMonth('created_at', now()->month)->sum('total'),
            'low_stock_count' => $lowStockProducts->count(),
            'sales_by_day' => $dailySales->toArray(),
            'sales_by_month' => $monthlySales->toArray(),
            'category_sales' => $categorySales->map(function ($item) {
                return [
                    'name' => $item->category_name,
                    'total' => (float) $item->total_revenue,
                ];
            })->values()->all(),
            'low_stock_products' => $lowStockProducts->map(function ($product) {
                return [
                    'id' => $product->id,
                    'name' => $product->name,
                    'stock' => (int) $product->stock,
                    'category' => $product->category?->name,
                ];
            })->all(),
        ];

        return Inertia::render('Dashboard', [
            'products' => $products,
            'categories' => $categories,
            'members' => $members,
            'stats' => $stats,
        ]);
    }

    public function products()
    {
        return response()->json(
            Product::with('category')->where('is_active', true)->orderBy('name')->get()
        );
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'customer_name' => ['nullable', 'string', 'max:255'],
            'member_id' => ['nullable', 'exists:members,id'],
            'payment_method' => ['required', 'in:cash,transfer,ewallet,midtrans,xendit'],
            'paid_amount' => ['required', 'numeric', 'min:0'],
            'discount_amount' => ['nullable', 'numeric', 'min:0'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.id' => ['required', 'exists:products,id'],
            'items.*.quantity' => ['required', 'integer', 'min:1'],
        ]);

        $items = collect($validated['items']);
        $discountAmount = (float) ($validated['discount_amount'] ?? 0);
        $member = isset($validated['member_id']) ? Member::find($validated['member_id']) : null;

        $subtotal = 0;
        $orderItems = [];

        foreach ($items as $item) {
            $product = Product::findOrFail($item['id']);

            if ($product->stock < $item['quantity']) {
                return response()->json([
                    'message' => 'Stok produk '.$product->name.' tidak cukup.',
                ], 422);
            }

            $amount = (float) $product->price * (int) $item['quantity'];
            $subtotal += $amount;

            $orderItems[] = [
                'product_id' => $product->id,
                'product_name' => $product->name,
                'quantity' => (int) $item['quantity'],
                'unit_price' => (float) $product->price,
                'total_price' => $amount,
            ];
        }

        $memberDiscount = 0;
        if ($member) {
            $memberDiscount = round($subtotal * ($member->discount_rate / 100), 2);
        }

        $effectiveDiscount = min($discountAmount + $memberDiscount, $subtotal);
        $tax = round(max($subtotal - $effectiveDiscount, 0) * 0.1, 2);
        $total = round(max($subtotal - $effectiveDiscount, 0) + $tax, 2);
        $paidAmount = (float) $validated['paid_amount'];
        $changeAmount = max($paidAmount - $total, 0);

        $order = Order::create([
            'order_number' => 'POS-'.now()->format('YmdHis').'-'.Str::upper(Str::random(4)),
            'user_id' => Auth::id(),
            'member_id' => $validated['member_id'] ?? null,
            'customer_name' => $validated['customer_name'] ?? 'Umum',
            'payment_method' => $validated['payment_method'],
            'subtotal' => $subtotal,
            'discount' => $effectiveDiscount,
            'tax' => $tax,
            'total' => $total,
            'paid_amount' => $paidAmount,
            'change_amount' => $changeAmount,
            'status' => 'completed',
        ]);

        foreach ($orderItems as $orderItem) {
            $product = Product::findOrFail($orderItem['product_id']);
            $product->decrement('stock', $orderItem['quantity']);

            $order->items()->create($orderItem);
        }

        $paymentGateway = app(PaymentGatewayService::class);
        $paymentResult = $paymentGateway->createPayment($order, $validated['payment_method']);

        return response()->json([
            'message' => 'Transaksi berhasil disimpan.',
            'order' => $order->load('items.product'),
            'invoice_url' => route('pos.invoice', $order),
            'payment_redirect_url' => $paymentResult['payment_url'] ?? null,
            'payment_provider' => $paymentResult['provider'] ?? null,
        ]);
    }

    public function invoice(Order $order)
    {
        $order->load('items.product', 'member');

        return view('receipt', [
            'order' => $order,
        ]);
    }
}
