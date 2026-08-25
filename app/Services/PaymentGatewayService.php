<?php

namespace App\Services;

use App\Models\Order;
use Illuminate\Support\Facades\Http;

class PaymentGatewayService
{
    public function createPayment(Order $order, string $provider): array
    {
        if ($provider === 'midtrans') {
            return $this->createMidtrans($order);
        }

        if ($provider === 'xendit') {
            return $this->createXendit($order);
        }

        return [
            'provider' => null,
            'payment_url' => null,
        ];
    }

    protected function createMidtrans(Order $order): array
    {
        $serverKey = config('services.midtrans.server_key');
        if (empty($serverKey)) {
            return ['provider' => 'midtrans', 'payment_url' => null];
        }

        $baseUrl = config('services.midtrans.is_production')
            ? 'https://app.midtrans.com'
            : 'https://app.sandbox.midtrans.com';

        $response = Http::withBasicAuth($serverKey, '')
            ->acceptJson()
            ->post($baseUrl.'/snap/v1/transactions', [
                'transaction_details' => [
                    'order_id' => $order->order_number,
                    'gross_amount' => (int) round($order->total),
                ],
                'customer_details' => [
                    'first_name' => $order->customer_name ?? 'Customer',
                    'email' => 'customer@example.com',
                ],
                'item_details' => $order->items->map(function ($item) {
                    return [
                        'id' => (string) $item->product_id,
                        'price' => (int) round($item->unit_price),
                        'quantity' => (int) $item->quantity,
                        'name' => $item->product_name,
                    ];
                })->values()->all(),
            ]);

        if (! $response->successful()) {
            return ['provider' => 'midtrans', 'payment_url' => null, 'error' => $response->body()];
        }

        $payload = $response->json();

        return [
            'provider' => 'midtrans',
            'payment_url' => $payload['redirect_url'] ?? $payload['payment_url'] ?? null,
            'transaction_id' => $payload['token'] ?? $payload['transaction_id'] ?? null,
        ];
    }

    protected function createXendit(Order $order): array
    {
        $secretKey = config('services.xendit.secret_key');
        if (empty($secretKey)) {
            return ['provider' => 'xendit', 'payment_url' => null];
        }

        $response = Http::withBasicAuth($secretKey, '')
            ->acceptJson()
            ->post('https://api.xendit.co/v2/invoices', [
                'external_id' => $order->order_number,
                'amount' => (float) $order->total,
                'payer_email' => 'customer@example.com',
                'description' => 'Pembayaran '.$order->order_number,
                'currency' => 'IDR',
            ]);

        if (! $response->successful()) {
            return ['provider' => 'xendit', 'payment_url' => null, 'error' => $response->body()];
        }

        $payload = $response->json();

        return [
            'provider' => 'xendit',
            'payment_url' => $payload['invoice_url'] ?? null,
            'transaction_id' => $payload['id'] ?? null,
        ];
    }
}
