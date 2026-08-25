import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router } from '@inertiajs/react';
import { useMemo, useState } from 'react';

const moneyFormat = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
});

const formatCurrency = (value) => moneyFormat.format(Number(value || 0));

export default function ReportsIndex({ orders = [], stats = {}, daily_sales = {}, payment_method_totals = [], filters = {} }) {
    const [startDate, setStartDate] = useState(filters.start_date || '');
    const [endDate, setEndDate] = useState(filters.end_date || '');

    const chartValues = useMemo(() => Object.values(daily_sales || {}), [daily_sales]);
    const maxValue = Math.max(...chartValues, 1);

    const paymentMethodTotals = useMemo(() => payment_method_totals || [], [payment_method_totals]);
    const paymentMax = Math.max(...paymentMethodTotals.map((item) => Number(item.total || 0)), 1);

    const applyFilter = () => {
        router.get(route('reports.index'), { start_date: startDate, end_date: endDate }, { preserveState: true, replace: true });
    };

    return (
        <AuthenticatedLayout
            header={
                <div>
                    <h2 className="text-2xl font-bold text-slate-900">Laporan Penjualan</h2>
                    <p className="text-sm text-slate-500">Ringkasan harian, cashflow, dan metode pembayaran.</p>
                </div>
            }
        >
            <Head title="Laporan" />

            <div className="mx-auto max-w-7xl p-4 md:p-6">
                <div className="mb-6 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
                    {[
                        { label: 'Total Penjualan', value: formatCurrency(stats.total_sales || 0) },
                        { label: 'Jumlah Order', value: stats.total_orders || 0 },
                        { label: 'Rata-rata Order', value: formatCurrency(stats.average_order || 0) },
                        { label: 'Cash In', value: formatCurrency(stats.cash_in || 0) },
                        { label: 'Net Cashflow', value: formatCurrency(stats.net_cashflow || 0) },
                    ].map((item) => (
                        <div key={item.label} className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
                            <p className="text-sm text-slate-500">{item.label}</p>
                            <p className="mt-3 text-2xl font-bold text-slate-900">{item.value}</p>
                        </div>
                    ))}
                </div>

                <div className="mb-6 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 md:p-5">
                    <div className="flex flex-col gap-3 md:flex-row md:items-end">
                        <div>
                            <label className="mb-1 block text-sm font-medium text-slate-700">Tanggal mulai</label>
                            <input
                                type="date"
                                value={startDate}
                                onChange={(event) => setStartDate(event.target.value)}
                                className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-cyan-500"
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-sm font-medium text-slate-700">Tanggal akhir</label>
                            <input
                                type="date"
                                value={endDate}
                                onChange={(event) => setEndDate(event.target.value)}
                                className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-cyan-500"
                            />
                        </div>
                        <button
                            type="button"
                            onClick={applyFilter}
                            className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
                        >
                            Filter
                        </button>
                        <a
                            href={route('reports.export.excel', { start_date: startDate, end_date: endDate })}
                            className="rounded-xl border border-cyan-500 bg-cyan-50 px-4 py-2.5 text-sm font-semibold text-cyan-700 hover:bg-cyan-100"
                        >
                            Export Excel
                        </a>
                        <a
                            href={route('reports.export.pdf', { start_date: startDate, end_date: endDate })}
                            target="_blank"
                            rel="noreferrer"
                            className="rounded-xl border border-emerald-500 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-700 hover:bg-emerald-100"
                        >
                            Export PDF
                        </a>
                    </div>
                </div>

                <div className="mb-6 grid gap-6 xl:grid-cols-2">
                    <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 md:p-5">
                        <h3 className="mb-3 text-lg font-bold text-slate-900">Trend Harian</h3>
                        <div className="flex h-36 items-end gap-2">
                            {Object.entries(daily_sales || {}).map(([date, value]) => {
                                const height = Math.max((Number(value || 0) / maxValue) * 100, 8);
                                return (
                                    <div key={date} className="flex flex-1 flex-col items-center justify-end gap-2">
                                        <span className="text-[10px] text-slate-500">{new Date(`${date}T00:00:00`).toLocaleDateString('id-ID', { day: 'numeric' })}</span>
                                        <div
                                            className="w-full rounded-t-xl bg-gradient-to-t from-emerald-500 to-teal-500"
                                            style={{ height: `${height}%` }}
                                        />
                                        <span className="text-[10px] text-slate-500">{formatCurrency(value)}</span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 md:p-5">
                        <h3 className="mb-3 text-lg font-bold text-slate-900">Cashflow per Metode</h3>
                        <div className="space-y-4">
                            {paymentMethodTotals.length === 0 ? (
                                <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4 text-sm text-slate-500">
                                    Belum ada data pembayaran.
                                </div>
                            ) : (
                                paymentMethodTotals.map((item) => (
                                    <div key={item.method}>
                                        <div className="mb-1 flex items-center justify-between text-sm text-slate-600">
                                            <span>{item.method}</span>
                                            <span>{formatCurrency(item.total)}</span>
                                        </div>
                                        <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                                            <div
                                                className="h-full rounded-full bg-gradient-to-r from-violet-500 to-indigo-500"
                                                style={{ width: `${Math.min((Number(item.total || 0) / paymentMax) * 100, 100)}%` }}
                                            />
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>

                <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 md:p-5">
                    <h3 className="mb-4 text-lg font-bold text-slate-900">Detail Transaksi</h3>

                    <div className="overflow-x-auto">
                        <table className="min-w-full text-left text-sm">
                            <thead>
                                <tr className="border-b border-slate-200 text-slate-600">
                                    <th className="py-3 pr-4">Order</th>
                                    <th className="py-3 pr-4">Pelanggan</th>
                                    <th className="py-3 pr-4">Member</th>
                                    <th className="py-3 pr-4">Pembayaran</th>
                                    <th className="py-3 pr-4">Diskon</th>
                                    <th className="py-3 pr-4">Total</th>
                                    <th className="py-3 pr-4">Tanggal</th>
                                </tr>
                            </thead>
                            <tbody>
                                {orders.length === 0 ? (
                                    <tr>
                                        <td colSpan="7" className="py-8 text-center text-slate-500">
                                            Tidak ada data untuk rentang tanggal ini.
                                        </td>
                                    </tr>
                                ) : (
                                    orders.map((order) => (
                                        <tr key={order.id} className="border-b border-slate-100">
                                            <td className="py-3 pr-4 font-medium text-slate-800">{order.order_number}</td>
                                            <td className="py-3 pr-4 text-slate-700">{order.customer_name || 'Umum'}</td>
                                            <td className="py-3 pr-4 text-slate-600">{order.member || '-'}</td>
                                            <td className="py-3 pr-4 text-slate-700">{order.payment_method}</td>
                                            <td className="py-3 pr-4 text-slate-700">{formatCurrency(order.discount)}</td>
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
