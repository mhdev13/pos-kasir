<?php

namespace App\Http\Controllers;

use App\Models\Order;
use Illuminate\Http\Request;

class PaymentWebhookController extends Controller
{
    public function midtrans(Request $request)
    {
        $payload = $request->all();

        $status = $payload['transaction_status'] ?? null;
        $orderId = $payload['order_id'] ?? null;

        if (! $orderId) {
            return response()->json(['message' => 'Missing order id'], 400);
        }

        $order = Order::where('order_number', $orderId)->first();
        if (! $order) {
            return response()->json(['message' => 'Order not found'], 404);
        }

        $order->update([
            'payment_provider' => 'midtrans',
            'payment_status' => $this->mapMidtransStatus($status),
        ]);

        return response()->json(['message' => 'OK']);
    }

    public function xendit(Request $request)
    {
        $payload = $request->all();
        $externalId = $payload['external_id'] ?? $payload['id'] ?? null;
        $status = $payload['status'] ?? null;

        if (! $externalId) {
            return response()->json(['message' => 'Missing external id'], 400);
        }

        $order = Order::where('order_number', $externalId)->first();
        if (! $order) {
            return response()->json(['message' => 'Order not found'], 404);
        }

        $order->update([
            'payment_provider' => 'xendit',
            'payment_status' => $this->mapXenditStatus($status),
        ]);

        return response()->json(['message' => 'OK']);
    }

    protected function mapMidtransStatus(?string $status): string
    {
        return match ($status) {
            'capture', 'settlement' => 'paid',
            'pending' => 'pending',
            'deny', 'cancel', 'expire' => 'failed',
            default => 'pending',
        };
    }

    protected function mapXenditStatus(?string $status): string
    {
        return match ($status) {
            'PAID' => 'paid',
            'PENDING' => 'pending',
            'EXPIRED', 'FAILED', 'VOIDED' => 'failed',
            default => 'pending',
        };
    }
}
