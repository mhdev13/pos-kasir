import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router } from '@inertiajs/react';
import { useState } from 'react';

const moneyFormat = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
});

const formatCurrency = (value) => moneyFormat.format(Number(value || 0));

export default function ProductsIndex({ products = [], categories = [] }) {
    const [form, setForm] = useState({
        category_id: '',
        name: '',
        sku: '',
        barcode: '',
        price: '',
        cost: '',
        stock: '',
        description: '',
        is_active: true,
    });

    const handleChange = (event) => {
        const { name, value, type, checked } = event.target;
        setForm((current) => ({
            ...current,
            [name]: type === 'checkbox' ? checked : value,
        }));
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        router.post(route('products.store'), form, {
            preserveScroll: true,
            onSuccess: () => setForm({
                category_id: '',
                name: '',
                sku: '',
                barcode: '',
                price: '',
                cost: '',
                stock: '',
                description: '',
                is_active: true,
            }),
        });
    };

    const handleDelete = (productId) => {
        if (!window.confirm('Hapus produk ini?')) {
            return;
        }

        router.delete(route('products.destroy', productId));
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between gap-3">
                    <div>
                        <h2 className="text-2xl font-bold text-slate-900">Produk</h2>
                        <p className="text-sm text-slate-500">Kelola stok, harga, dan kategori produk.</p>
                    </div>
                </div>
            }
        >
            <Head title="Produk" />

            <div className="mx-auto max-w-7xl p-4 md:p-6">
                <div className="grid gap-6 xl:grid-cols-[420px_minmax(0,1fr)]">
                    <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
                        <h3 className="text-lg font-bold text-slate-900">Tambah Produk</h3>
                        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="sm:col-span-2">
                                    <label className="mb-1 block text-sm font-medium text-slate-700">Nama produk</label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={form.name}
                                        onChange={handleChange}
                                        className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-cyan-500"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="mb-1 block text-sm font-medium text-slate-700">SKU</label>
                                    <input
                                        type="text"
                                        name="sku"
                                        value={form.sku}
                                        onChange={handleChange}
                                        className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-cyan-500"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="mb-1 block text-sm font-medium text-slate-700">Barcode</label>
                                    <input
                                        type="text"
                                        name="barcode"
                                        value={form.barcode}
                                        onChange={handleChange}
                                        className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-cyan-500"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1 block text-sm font-medium text-slate-700">Kategori</label>
                                    <select
                                        name="category_id"
                                        value={form.category_id}
                                        onChange={handleChange}
                                        className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-cyan-500"
                                    >
                                        <option value="">Pilih kategori</option>
                                        {categories.map((category) => (
                                            <option key={category.id} value={category.id}>{category.name}</option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="mb-1 block text-sm font-medium text-slate-700">Stok</label>
                                    <input
                                        type="number"
                                        name="stock"
                                        min="0"
                                        value={form.stock}
                                        onChange={handleChange}
                                        className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-cyan-500"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="mb-1 block text-sm font-medium text-slate-700">Harga jual</label>
                                    <input
                                        type="number"
                                        name="price"
                                        min="0"
                                        value={form.price}
                                        onChange={handleChange}
                                        className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-cyan-500"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="mb-1 block text-sm font-medium text-slate-700">Harga modal</label>
                                    <input
                                        type="number"
                                        name="cost"
                                        min="0"
                                        value={form.cost}
                                        onChange={handleChange}
                                        className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-cyan-500"
                                    />
                                </div>

                                <div className="sm:col-span-2">
                                    <label className="mb-1 block text-sm font-medium text-slate-700">Deskripsi</label>
                                    <textarea
                                        name="description"
                                        value={form.description}
                                        onChange={handleChange}
                                        rows="3"
                                        className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-cyan-500"
                                    />
                                </div>

                                <label className="flex items-center gap-2 text-sm text-slate-700 sm:col-span-2">
                                    <input
                                        type="checkbox"
                                        name="is_active"
                                        checked={form.is_active}
                                        onChange={handleChange}
                                        className="h-4 w-4 rounded border-slate-300 text-cyan-600 focus:ring-cyan-500"
                                    />
                                    Aktif dipajang di POS
                                </label>
                            </div>

                            <button
                                type="submit"
                                className="w-full rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
                            >
                                Simpan Produk
                            </button>
                        </form>
                    </section>

                    <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
                        <div className="mb-4 flex items-center justify-between">
                            <h3 className="text-lg font-bold text-slate-900">Daftar Produk</h3>
                            <span className="rounded-full bg-cyan-100 px-2.5 py-1 text-xs font-semibold text-cyan-700">
                                {products.length} item
                            </span>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="min-w-full text-left text-sm">
                                <thead>
                                    <tr className="border-b border-slate-200 text-slate-600">
                                        <th className="py-3 pr-4">Produk</th>
                                        <th className="py-3 pr-4">Kategori</th>
                                        <th className="py-3 pr-4">Harga</th>
                                        <th className="py-3 pr-4">Stok</th>
                                        <th className="py-3 pr-4">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {products.map((product) => (
                                        <tr key={product.id} className="border-b border-slate-100 align-top">
                                            <td className="py-3 pr-4">
                                                <div className="font-semibold text-slate-800">{product.name}</div>
                                                <div className="text-xs text-slate-500">{product.sku}</div>
                                            </td>
                                            <td className="py-3 pr-4 text-slate-600">
                                                {product.category?.name || '-'}
                                            </td>
                                            <td className="py-3 pr-4 text-slate-700">{formatCurrency(product.price)}</td>
                                            <td className="py-3 pr-4">
                                                <span className={product.stock > 0 ? 'text-emerald-600' : 'text-rose-500'}>
                                                    {product.stock}
                                                </span>
                                            </td>
                                            <td className="py-3">
                                                <button
                                                    type="button"
                                                    onClick={() => handleDelete(product.id)}
                                                    className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-100"
                                                >
                                                    Hapus
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
