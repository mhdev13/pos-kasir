import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router } from '@inertiajs/react';
import { useState } from 'react';

export default function CategoriesIndex({ categories = [] }) {
    const [name, setName] = useState('');

    const handleSubmit = (event) => {
        event.preventDefault();
        router.post(route('categories.store'), { name }, {
            preserveScroll: true,
            onSuccess: () => setName(''),
        });
    };

    const handleDelete = (categoryId) => {
        if (!window.confirm('Hapus kategori ini?')) {
            return;
        }

        router.delete(route('categories.destroy', categoryId));
    };

    return (
        <AuthenticatedLayout
            header={
                <div>
                    <h2 className="text-2xl font-bold text-slate-900">Kategori</h2>
                    <p className="text-sm text-slate-500">Kelola kategori produk agar pos lebih terstruktur.</p>
                </div>
            }
        >
            <Head title="Kategori" />

            <div className="mx-auto max-w-5xl p-4 md:p-6">
                <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
                    <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
                        <h3 className="text-lg font-bold text-slate-900">Tambah Kategori</h3>
                        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                            <div>
                                <label className="mb-1 block text-sm font-medium text-slate-700">Nama kategori</label>
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(event) => setName(event.target.value)}
                                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm focus:border-cyan-500 focus:outline-none"
                                    required
                                />
                            </div>

                            <button
                                type="submit"
                                className="w-full rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
                            >
                                Simpan Kategori
                            </button>
                        </form>
                    </section>

                    <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
                        <div className="mb-4 flex items-center justify-between">
                            <h3 className="text-lg font-bold text-slate-900">Daftar Kategori</h3>
                            <span className="rounded-full bg-cyan-100 px-2.5 py-1 text-xs font-semibold text-cyan-700">{categories.length}</span>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="min-w-full text-left text-sm">
                                <thead>
                                    <tr className="border-b border-slate-200 text-slate-600">
                                        <th className="py-3 pr-4">Nama</th>
                                        <th className="py-3 pr-4">Slug</th>
                                        <th className="py-3 pr-4">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {categories.map((category) => (
                                        <tr key={category.id} className="border-b border-slate-100">
                                            <td className="py-3 pr-4 font-medium text-slate-800">{category.name}</td>
                                            <td className="py-3 pr-4 text-slate-600">{category.slug}</td>
                                            <td className="py-3 pr-4">
                                                <button
                                                    type="button"
                                                    onClick={() => handleDelete(category.id)}
                                                    className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-100"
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
