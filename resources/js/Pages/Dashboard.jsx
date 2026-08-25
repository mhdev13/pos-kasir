import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import { useMemo, useState } from 'react';

const moneyFormat = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
});

const formatCurrency = (value) => moneyFormat.format(Number(value || 0));

export default function Dashboard({ products = [], categories = [], members = [], stats = {} }) {
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [search, setSearch] = useState('');
    const [customerName, setCustomerName] = useState('Umum');
    const [selectedMemberId, setSelectedMemberId] = useState('');
    const [paymentMethod, setPaymentMethod] = useState('cash');
    const [cart, setCart] = useState([]);
    const [paidAmount, setPaidAmount] = useState(0);
    const [discountAmount, setDiscountAmount] = useState(0);
    const [submitting, setSubmitting] = useState(false);

    const filteredProducts = useMemo(() => {
        return products.filter((product) => {
            const matchesCategory =
                selectedCategory === 'all' || product.category_id === Number(selectedCategory);
            const keyword = search.toLowerCase();
            const matchesQuery =
                !keyword ||
                product.name.toLowerCase().includes(keyword) ||
                product.sku.toLowerCase().includes(keyword);

            return matchesCategory && matchesQuery;
        });
    }, [products, selectedCategory, search]);

    const lowStockProducts = useMemo(
        () => (stats.low_stock_products || []).slice(0, 5),
        [stats.low_stock_products],
    );

    const categorySales = useMemo(
        () => (stats.category_sales || []).slice(0, 6),
        [stats.category_sales],
    );
    const categorySalesMax = Math.max(
        ...categorySales.map((item) => Number(item.total || 0)),
        1,
    );

    const addToCart = (product) => {
        setCart((currentCart) => {
            const existingItem = currentCart.find((item) => item.id === product.id);

            if (existingItem) {
                return currentCart.map((item) =>
                    item.id === product.id
                        ? {
                              ...item,
                              quantity: Math.min(
                                  item.quantity + 1,
                                  Number(product.stock || item.quantity + 1),
                              ),
                          }
                        : item,
                );
            }

            return [
                ...currentCart,
                {
                    id: product.id,
                    name: product.name,
                    price: Number(product.price),
                    quantity: 1,
                    stock: Number(product.stock || 0),
                },
            ];
        });
    };

    const updateQuantity = (productId, delta) => {
        setCart((currentCart) =>
            currentCart
                .map((item) => {
                    if (item.id !== productId) {
                        return item;
                    }

                    const nextQuantity = item.quantity + delta;
                    return nextQuantity > 0 ? { ...item, quantity: nextQuantity } : null;
                })
                .filter(Boolean),
        );
    };

    const removeItem = (productId) => {
        setCart((currentCart) => currentCart.filter((item) => item.id !== productId));
    };

    const subtotal = cart.reduce(
        (sum, item) => sum + Number(item.price) * Number(item.quantity),
        0,
    );
    const selectedMember = members.find(
        (member) => String(member.id) === String(selectedMemberId),
    );
    const memberDiscount = selectedMember
        ? subtotal * (Number(selectedMember.discount_rate || 0) / 100)
        : 0;
    const effectiveDiscount = Math.min(Number(discountAmount || 0) + memberDiscount, subtotal);
    const taxableAmount = Math.max(subtotal - effectiveDiscount, 0);
    const tax = taxableAmount * 0.1;
    const total = taxableAmount + tax;
    const currentPaid = paidAmount > 0 ? Number(paidAmount) : total;
    const change = Math.max(currentPaid - total, 0);

    const salesByDayEntries = Object.entries(stats.sales_by_day || {});
    const salesByMonthEntries = Object.entries(stats.sales_by_month || {});
    const chartMax = Math.max(...salesByDayEntries.map(([, value]) => Number(value || 0)), 1);

    const handleSubmit = async () => {
        if (!cart.length) {
            window.alert('Keranjang masih kosong.');
            return;
        }

        setSubmitting(true);

        try {
            const csrfToken = document.head.querySelector('meta[name="csrf-token"]')?.content;

            const response = await fetch(route('pos.store'), {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-CSRF-TOKEN': csrfToken,
                    'X-Requested-With': 'XMLHttpRequest',
                },
                credentials: 'same-origin',
                body: JSON.stringify({
                    customer_name: customerName,
                    member_id: selectedMemberId || null,
                    payment_method: paymentMethod,
                    paid_amount: currentPaid,
                    discount_amount: effectiveDiscount,
                    items: cart.map((item) => ({
                        id: item.id,
                        quantity: item.quantity,
                    })),
                }),
            });

            const payload = await response.json();

            if (!response.ok) {
                throw new Error(payload.message || 'Gagal menyimpan transaksi.');
            }

            setCart([]);
            setPaidAmount(0);
            setDiscountAmount(0);
            setCustomerName('Umum');
            setPaymentMethod('cash');
            setSelectedMemberId('');

            const paymentUrl = payload.payment_redirect_url || payload.invoice_url;
            if (paymentUrl) {
                window.open(paymentUrl, '_blank', 'noopener,noreferrer');
            }
        } catch (error) {
            window.alert(error.message || 'Terjadi kesalahan.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                    <div>
                        <h2 className="text-2xl font-bold text-slate-900">Point of Sale</h2>
                        <p className="text-sm text-slate-500">
                            Kasir cepat, responsif, dan siap untuk transaksi digital
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => setCart([])}
                        className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                    >
                        Reset keranjang
                    </button>
                </div>
            }
        >
            <Head title="POS Kasir" />

            <div className="min-h-screen bg-slate-100">
                <div className="mx-auto max-w-7xl p-4 md:p-6">
                    <div className="mb-6 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
                        {[
                            { label: 'Produk', value: stats.total_products || products.length, tone: 'from-cyan-500 to-blue-600' },
                            { label: 'Total Order', value: stats.total_orders || 0, tone: 'from-violet-500 to-indigo-600' },
                            { label: 'Revenue Hari Ini', value: formatCurrency(stats.today_revenue || 0), tone: 'from-amber-500 to-orange-500' },
                            { label: 'Revenue Bulan Ini', value: formatCurrency(stats.monthly_revenue || 0), tone: 'from-emerald-500 to-green-600' },
                            { label: 'Stock Alert', value: stats.low_stock_count || lowStockProducts.length, tone: 'from-rose-500 to-red-600' },
                        ].map((item) => (
                            <div
                                key={item.label}
                                className={`rounded-2xl bg-gradient-to-r ${item.tone} p-4 text-white shadow-lg`}
                            >
                                <p className="text-sm text-white/80">{item.label}</p>
                                <p className="mt-3 text-2xl font-bold">{item.value}</p>
                            </div>
                        ))}
                    </div>

                    <div className="mb-6 grid gap-4 lg:grid-cols-2">
                        <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
                            <div className="mb-3 flex items-center justify-between">
                                <h3 className="text-lg font-bold text-slate-900">Penjualan 7 Hari</h3>
                                <span className="text-xs font-medium text-slate-500">IDR</span>
                            </div>
                            <div className="flex h-32 items-end gap-2">
                                {salesByDayEntries.map(([date, value]) => {
                                    const height = Math.max((Number(value || 0) / chartMax) * 100, 6);
                                    return (
                                        <div key={date} className="flex flex-1 flex-col items-center justify-end gap-2">
                                            <span className="text-[10px] text-slate-500">
                                                {new Date(date).toLocaleDateString('id-ID', { day: 'numeric' })}
                                            </span>
                                            <div
                                                className="w-full rounded-t-xl bg-gradient-to-t from-cyan-500 to-blue-500"
                                                style={{ height: `${height}%` }}
                                            />
                                            <span className="text-[10px] text-slate-500">{formatCurrency(value)}</span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
                            <div className="mb-3 flex items-center justify-between">
                                <h3 className="text-lg font-bold text-slate-900">Penjualan 6 Bulan</h3>
                                <span className="text-xs font-medium text-slate-500">IDR</span>
                            </div>
                            <div className="space-y-3">
                                {salesByMonthEntries.map(([month, value]) => {
                                    const monthlyMax = Math.max(
                                        ...salesByMonthEntries.map(([, v]) => Number(v || 0)),
                                        1,
                                    );
                                    return (
                                        <div key={month}>
                                            <div className="mb-1 flex items-center justify-between text-xs text-slate-500">
                                                <span>
                                                    {new Date(`${month}-01T00:00:00`).toLocaleDateString('id-ID', {
                                                        month: 'short',
                                                        year: '2-digit',
                                                    })}
                                                </span>
                                                <span>{formatCurrency(value)}</span>
                                            </div>
                                            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                                                <div
                                                    className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-green-500"
                                                    style={{
                                                        width: `${Math.min((Number(value || 0) / monthlyMax) * 100, 100)}%`,
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    <div className="grid gap-6 xl:grid-cols-[1.5fr_minmax(320px,0.9fr)]">
                        <section className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 md:p-5">
                            <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                                <div className="flex-1">
                                    <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
                                        Cari produk
                                    </label>
                                    <input
                                        value={search}
                                        onChange={(event) => setSearch(event.target.value)}
                                        placeholder="Cari nama atau SKU"
                                        className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-cyan-500 focus:bg-white"
                                    />
                                </div>
                                <div className="md:w-52">
                                    <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
                                        Kategori
                                    </label>
                                    <select
                                        value={selectedCategory}
                                        onChange={(event) => setSelectedCategory(event.target.value)}
                                        className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-cyan-500 focus:bg-white"
                                    >
                                        <option value="all">Semua</option>
                                        {categories.map((category) => (
                                            <option key={category.id} value={category.id}>
                                                {category.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                                {filteredProducts.map((product) => (
                                    <button
                                        key={product.id}
                                        type="button"
                                        onClick={() => addToCart(product)}
                                        className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-left transition hover:border-cyan-500 hover:bg-cyan-50"
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <div>
                                                <p className="text-base font-bold text-slate-800">{product.name}</p>
                                                <p className="mt-1 text-xs text-slate-500">{product.sku}</p>
                                            </div>
                                            <span
                                                className={`rounded-full px-2 py-1 text-[10px] font-semibold ${
                                                    Number(product.stock) <= 10
                                                        ? 'bg-rose-100 text-rose-700'
                                                        : 'bg-emerald-100 text-emerald-700'
                                                }`}
                                            >
                                                {product.stock} stok
                                            </span>
                                        </div>
                                        <div className="mt-4 flex items-center justify-between">
                                            <span className="text-lg font-bold text-slate-900">
                                                {formatCurrency(product.price)}
                                            </span>
                                            <span className="rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-white">
                                                + Tambah
                                            </span>
                                        </div>
                                    </button>
                                ))}
                            </div>

                            {filteredProducts.length === 0 && (
                                <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-10 text-center text-sm text-slate-500">
                                    Produk tidak ditemukan.
                                </div>
                            )}
                        </section>

                        <aside className="rounded-2xl bg-slate-900 p-4 text-white shadow-lg md:p-5">
                            <div className="mb-4">
                                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-300">
                                    Pelanggan
                                </p>
                                <input
                                    value={customerName}
                                    onChange={(event) => setCustomerName(event.target.value)}
                                    placeholder="Nama pelanggan"
                                    className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-800 px-3 py-2.5 text-sm text-white placeholder:text-slate-400 outline-none transition focus:border-cyan-400"
                                />
                            </div>

                            <div className="mb-4 flex items-center justify-between">
                                <p className="text-lg font-semibold">Keranjang</p>
                                <span className="rounded-full bg-slate-800 px-2.5 py-1 text-xs text-slate-200">
                                    {cart.reduce((sum, item) => sum + item.quantity, 0)} item
                                </span>
                            </div>

                            <div className="space-y-3">
                                {cart.length === 0 ? (
                                    <div className="rounded-xl border border-dashed border-slate-700 bg-slate-800/60 px-3 py-8 text-center text-sm text-slate-400">
                                        Belum ada produk dipilih.
                                    </div>
                                ) : (
                                    cart.map((item) => (
                                        <div
                                            key={item.id}
                                            className="rounded-xl border border-slate-700 bg-slate-800 p-3"
                                        >
                                            <div className="flex items-start justify-between gap-3">
                                                <div>
                                                    <p className="text-sm font-medium text-white">{item.name}</p>
                                                    <p className="mt-1 text-xs text-slate-300">
                                                        {formatCurrency(item.price)} / pcs
                                                    </p>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => removeItem(item.id)}
                                                    className="text-xs text-rose-300 hover:text-rose-200"
                                                >
                                                    Hapus
                                                </button>
                                            </div>

                                            <div className="mt-3 flex items-center justify-between">
                                                <div className="flex items-center rounded-lg border border-slate-600 bg-slate-700">
                                                    <button
                                                        type="button"
                                                        onClick={() => updateQuantity(item.id, -1)}
                                                        className="px-2.5 py-1 text-lg text-white"
                                                    >
                                                        −
                                                    </button>
                                                    <span className="min-w-10 px-2 text-center text-sm font-semibold text-white">
                                                        {item.quantity}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() => updateQuantity(item.id, 1)}
                                                        className="px-2.5 py-1 text-lg text-white"
                                                    >
                                                        +
                                                    </button>
                                                </div>
                                                <span className="text-sm font-semibold text-cyan-300">
                                                    {formatCurrency(item.price * item.quantity)}
                                                </span>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>

                            <div className="mt-5 rounded-2xl bg-slate-800 p-3">
                                <div className="space-y-2 text-sm text-slate-200">
                                    <div className="flex items-center justify-between">
                                        <span>Subtotal</span>
                                        <span>{formatCurrency(subtotal)}</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span>Diskon Member</span>
                                        <span>{formatCurrency(memberDiscount)}</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span>Diskon Tambahan</span>
                                        <span>{formatCurrency(Math.min(discountAmount, subtotal))}</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span>Pajak 10%</span>
                                        <span>{formatCurrency(tax)}</span>
                                    </div>
                                    <div className="flex items-center justify-between border-t border-slate-700 pt-2 text-base font-bold text-white">
                                        <span>Total</span>
                                        <span>{formatCurrency(total)}</span>
                                    </div>
                                </div>

                                <div className="mt-4">
                                    <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.2em] text-slate-300">
                                        Member
                                    </label>
                                    <select
                                        value={selectedMemberId}
                                        onChange={(event) => setSelectedMemberId(event.target.value)}
                                        className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-white outline-none focus:border-cyan-400"
                                    >
                                        <option value="">Tanpa member</option>
                                        {members.map((member) => (
                                            <option key={member.id} value={member.id}>
                                                {member.name} ({member.discount_rate}%)
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="mt-4">
                                    <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.2em] text-slate-300">
                                        Diskon tambahan
                                    </label>
                                    <input
                                        type="number"
                                        min="0"
                                        value={discountAmount}
                                        onChange={(event) => setDiscountAmount(Number(event.target.value || 0))}
                                        className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-white outline-none focus:border-cyan-400"
                                    />
                                </div>

                                <div className="mt-4">
                                    <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.2em] text-slate-300">
                                        Metode pembayaran
                                    </label>
                                    <select
                                        value={paymentMethod}
                                        onChange={(event) => setPaymentMethod(event.target.value)}
                                        className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-white outline-none focus:border-cyan-400"
                                    >
                                        <option value="cash">Tunai</option>
                                        <option value="transfer">Transfer</option>
                                        <option value="ewallet">E-Wallet</option>
                                        <option value="midtrans">Midtrans</option>
                                        <option value="xendit">Xendit</option>
                                    </select>
                                </div>

                                <div className="mt-4">
                                    <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.2em] text-slate-300">
                                        Bayar
                                    </label>
                                    <input
                                        type="number"
                                        min="0"
                                        value={currentPaid}
                                        onChange={(event) => setPaidAmount(Number(event.target.value || 0))}
                                        className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-white outline-none focus:border-cyan-400"
                                    />
                                </div>

                                <div className="mt-3 flex items-center justify-between text-sm text-slate-200">
                                    <span>Kembali</span>
                                    <span className="font-semibold text-emerald-300">
                                        {formatCurrency(change)}
                                    </span>
                                </div>

                                <button
                                    type="button"
                                    onClick={handleSubmit}
                                    disabled={submitting || !cart.length}
                                    className="mt-5 w-full rounded-xl bg-cyan-500 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:bg-slate-600 disabled:text-slate-300"
                                >
                                    {submitting
                                        ? 'Memproses...'
                                        : paymentMethod === 'midtrans' || paymentMethod === 'xendit'
                                          ? 'Bayar & Kirim Invoice'
                                          : 'Simpan & Cetak Struk'}
                                </button>
                            </div>
                        </aside>
                    </div>

                    <div className="mt-6 grid gap-6 xl:grid-cols-2">
                        <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
                            <div className="mb-4 flex items-center justify-between">
                                <h3 className="text-lg font-bold text-slate-900">Stock Alert</h3>
                                <span className="rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-600">
                                    {lowStockProducts.length} item
                                </span>
                            </div>
                            <div className="space-y-3">
                                {lowStockProducts.length === 0 ? (
                                    <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4 text-sm text-slate-500">
                                        Semua stok aman.
                                    </div>
                                ) : (
                                    lowStockProducts.map((product) => (
                                        <div key={product.id} className="flex items-center justify-between rounded-xl border border-rose-100 bg-rose-50 p-3">
                                            <div>
                                                <p className="font-semibold text-slate-800">{product.name}</p>
                                                <p className="text-xs text-slate-500">{product.category || 'Tanpa kategori'}</p>
                                            </div>
                                            <span className="rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-rose-600">
                                                {product.stock} tersisa
                                            </span>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>

                        <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
                            <div className="mb-4 flex items-center justify-between">
                                <h3 className="text-lg font-bold text-slate-900">Penjualan per Kategori</h3>
                                <span className="text-xs font-medium text-slate-500">IDR</span>
                            </div>
                            <div className="space-y-4">
                                {categorySales.length === 0 ? (
                                    <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4 text-sm text-slate-500">
                                        Belum ada data kategori.
                                    </div>
                                ) : (
                                    categorySales.map((item) => (
                                        <div key={item.name}>
                                            <div className="mb-1 flex items-center justify-between text-sm text-slate-600">
                                                <span>{item.name}</span>
                                                <span>{formatCurrency(item.total)}</span>
                                            </div>
                                            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                                                <div
                                                    className="h-full rounded-full bg-gradient-to-r from-violet-500 to-indigo-500"
                                                    style={{
                                                        width: `${Math.min((Number(item.total || 0) / categorySalesMax) * 100, 100)}%`,
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
