import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';

const moneyFormat = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
});

const formatCurrency = (value) => moneyFormat.format(Number(value || 0));

export default function OrdersIndex({ orders = [], stats = {} }) {
    return (
        <AuthenticatedLayout
            header={
                <div>
                    <h2 className="text-2xl font-bold text-slate-900">Riwayat Transaksi</h2>
                    <p className="text-sm text-slate-500">Lihat penjualan harian dan ringkasan pembayaran.</p>
                </div>
            }
        >
            <Head title="Riwayat Transaksi" />

            <div className="mx-auto max-w-7xl p-4 md:p-6">
                <div className="mb-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                    {[
                        { label: 'Total Penjualan', value: formatCurrency(stats.total_sales || 0) },
                        { label: 'Penjualan Hari Ini', value: formatCurrency(stats.today_sales || 0) },
                        { label: 'Jumlah Order', value: stats.orders_count || 0 },
                        { label: 'Tunai', value: stats.cash_orders || 0 },
                    ].map((item) => (
                        <div key={item.label} className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
                            <p className="text-sm text-slate-500">{item.label}</p>
                            <p className="mt-3 text-2xl font-bold text-slate-900">{item.value}</p>
                        </div>
                    ))}
                </div>

                <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 md:p-5">
                    <div className="overflow-x-auto">
                        <table className="min-w-full text-left text-sm">
                            <thead>
                                <tr className="border-b border-slate-200 text-slate-600">
                                    <th className="py-3 pr-4">Order</th>
                                    <th className="py-3 pr-4">Pelanggan</th>
                                    <th className="py-3 pr-4">Pembayaran</th>
                                    <th className="py-3 pr-4">Total</th>
                                    <th className="py-3 pr-4">Tanggal</th>
                                </tr>
                            </thead>
                            <tbody>
                                {orders.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="py-8 text-center text-slate-500">
                                            Belum ada transaksi.
                                        </td>
                                    </tr>
                                ) : (
                                    orders.map((order) => (
                                        <tr key={order.id} className="border-b border-slate-100 align-top">
                                            <td className="py-3 pr-4">
                                                <div className="font-semibold text-slate-800">{order.order_number}</div>
                                                <div className="text-xs text-slate-500">{order.status}</div>
                                            </td>
                                            <td className="py-3 pr-4 text-slate-700">{order.customer_name || 'Umum'}</td>
                                            <td className="py-3 pr-4 text-slate-700">{order.payment_method}</td>
                                            <td className="py-3 pr-4 font-semibold text-slate-900">{formatCurrency(order.total)}</td>
                                            <td className="py-3 pr-4 text-slate-600">{order.created_at}</td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
