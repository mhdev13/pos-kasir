<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Laporan Penjualan</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 24px; color: #111827; }
        h2 { margin-bottom: 8px; }
        .meta { font-size: 12px; margin-bottom: 18px; }
        table { width: 100%; border-collapse: collapse; font-size: 12px; }
        th, td { padding: 8px 6px; border-bottom: 1px solid #e5e7eb; text-align: left; }
        th { background: #f3f4f6; }
        .total { margin-top: 16px; font-weight: bold; }
        @media print { body { margin: 0; } }
    </style>
</head>
<body>
    <h2>Laporan Penjualan</h2>
    <div class="meta">
        <div>Periode: {{ $start }} s.d {{ $end }}</div>
        <div>Total Penjualan: Rp {{ number_format($total, 0, ',', '.') }}</div>
    </div>

    <table>
        <thead>
            <tr>
                <th>Order</th>
                <th>Pelanggan</th>
                <th>Member</th>
                <th>Pembayaran</th>
                <th>Diskon</th>
                <th>Total</th>
                <th>Tanggal</th>
            </tr>
        </thead>
        <tbody>
            @foreach ($orders as $order)
                <tr>
                    <td>{{ $order->order_number }}</td>
                    <td>{{ $order->customer_name ?? 'Umum' }}</td>
                    <td>{{ $order->member ? $order->member->name : '-' }}</td>
                    <td>{{ $order->payment_method }}</td>
                    <td>Rp {{ number_format($order->discount, 0, ',', '.') }}</td>
                    <td>Rp {{ number_format($order->total, 0, ',', '.') }}</td>
                    <td>{{ $order->created_at->format('d M Y H:i') }}</td>
                </tr>
            @endforeach
        </tbody>
    </table>

    <script>
        window.print();
    </script>
</body>
</html>
