<?php
    $store = \App\Models\StoreProfile::first() ?? new \App\Models\StoreProfile([
        'name' => 'POS Kasir',
        'tagline' => 'Modern Point of Sale',
        'phone' => '',
        'email' => '',
        'address' => '',
        'footer_text' => 'Terima kasih atas kunjungan Anda.',
    ]);
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Invoice {{ $order->order_number }}</title>
    <style>
        :root {
            --primary: #111827;
            --muted: #6b7280;
            --line: #e5e7eb;
            --bg: #f9fafb;
        }

        * { box-sizing: border-box; }

        body {
            margin: 0;
            padding: 24px;
            background: #fff;
            color: var(--primary);
            font-family: Arial, sans-serif;
        }

        .receipt {
            max-width: 420px;
            margin: 0 auto;
            background: #fff;
            border: 1px solid var(--line);
            border-radius: 18px;
            box-shadow: 0 10px 30px rgba(17, 24, 39, 0.06);
            padding: 22px;
        }

        .brand {
            text-align: center;
            border-bottom: 1px solid var(--line);
            padding-bottom: 12px;
            margin-bottom: 14px;
        }

        .brand h1 {
            margin: 0;
            font-size: 26px;
            letter-spacing: 0.08em;
            text-transform: uppercase;
        }

        .brand p {
            margin: 6px 0 0;
            color: var(--muted);
            font-size: 12px;
            letter-spacing: 0.06em;
        }

        .meta {
            font-size: 12px;
            line-height: 1.7;
            margin-bottom: 14px;
        }

        .meta-row {
            display: flex;
            justify-content: space-between;
            gap: 12px;
        }

        .meta-row span:first-child {
            color: var(--muted);
        }

        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 10px;
            font-size: 12px;
        }

        th, td {
            padding: 8px 0;
            border-bottom: 1px dashed var(--line);
            text-align: left;
            vertical-align: top;
        }

        th.right, td.right {
            text-align: right;
        }

        .totals {
            margin-top: 16px;
            font-size: 13px;
        }

        .totals-row {
            display: flex;
            justify-content: space-between;
            padding: 6px 0;
            color: var(--primary);
        }

        .totals-row.grand {
            margin-top: 8px;
            padding-top: 10px;
            border-top: 1px solid var(--primary);
            font-weight: 700;
            font-size: 16px;
        }

        .footer {
            margin-top: 18px;
            text-align: center;
            font-size: 11px;
            color: var(--muted);
            border-top: 1px solid var(--line);
            padding-top: 12px;
        }

        @media print {
            body {
                margin: 0;
                background: #fff;
            }

            .receipt {
                border: none;
                box-shadow: none;
                border-radius: 0;
                max-width: 100%;
            }
        }
    </style>
</head>
<body>
    <div class="receipt">
        <div class="brand">
            @if ($store->logo_path)
                <img src="{{ asset('storage/' . $store->logo_path) }}" alt="{{ $store->name }}" style="max-height: 60px; max-width: 160px; object-fit: contain; margin: 0 auto 12px; display: block;" />
            @endif
            <h1>{{ $store->name }}</h1>
            <p>{{ $store->tagline ?: 'Modern Point of Sale' }}</p>
        </div>

        <div class="meta">
            <div class="meta-row"><span>No. Order</span><strong>{{ $order->order_number }}</strong></div>
            <div class="meta-row"><span>Kasir</span><span>{{ $order->user?->name ?? 'Admin' }}</span></div>
            <div class="meta-row"><span>Pelanggan</span><span>{{ $order->customer_name ?? 'Umum' }}</span></div>
            <div class="meta-row"><span>Member</span><span>{{ $order->member?->name ?? '-' }}</span></div>
            <div class="meta-row"><span>Tanggal</span><span>{{ $order->created_at->translatedFormat('d M Y H:i') }}</span></div>
            <div class="meta-row"><span>Metode</span><span>{{ strtoupper($order->payment_method) }}</span></div>
            @if ($store->phone)
                <div class="meta-row"><span>Phone</span><span>{{ $store->phone }}</span></div>
            @endif
            @if ($store->address)
                <div class="meta-row"><span>Alamat</span><span>{{ $store->address }}</span></div>
            @endif
        </div>

        <table>
            <thead>
                <tr>
                    <th>Item</th>
                    <th class="right">Qty</th>
                    <th class="right">Total</th>
                </tr>
            </thead>
            <tbody>
                @foreach ($order->items as $item)
                    <tr>
                        <td>{{ $item->product_name }}</td>
                        <td class="right">{{ $item->quantity }}</td>
                        <td class="right">{{ number_format($item->total_price, 0, ',', '.') }}</td>
                    </tr>
                @endforeach
            </tbody>
        </table>

        <div class="totals">
            <div class="totals-row"><span>Subtotal</span><span>Rp {{ number_format($order->subtotal, 0, ',', '.') }}</span></div>
            <div class="totals-row"><span>Diskon</span><span>- Rp {{ number_format($order->discount, 0, ',', '.') }}</span></div>
            <div class="totals-row"><span>Pajak</span><span>Rp {{ number_format($order->tax, 0, ',', '.') }}</span></div>
            <div class="totals-row grand"><span>Total</span><span>Rp {{ number_format($order->total, 0, ',', '.') }}</span></div>
            <div class="totals-row"><span>Bayar</span><span>Rp {{ number_format($order->paid_amount, 0, ',', '.') }}</span></div>
            <div class="totals-row"><span>Kembali</span><span>Rp {{ number_format($order->change_amount, 0, ',', '.') }}</span></div>
        </div>

        <div class="footer">
            {{ $store->footer_text ?: 'Terima kasih atas kunjungan Anda.' }}<br>
            {{ $store->email ?: '' }}
        </div>
    </div>

    <script>
        window.print();
    </script>
</body>
</html>
