import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router } from '@inertiajs/react';
import { useState } from 'react';

const defaultForm = {
    name: '',
    phone: '',
    email: '',
    discount_rate: 5,
    is_active: true,
};

export default function MembersIndex({ members = [] }) {
    const [form, setForm] = useState(defaultForm);

    const handleChange = (event) => {
        const { name, value, type, checked } = event.target;
        setForm((current) => ({
            ...current,
            [name]: type === 'checkbox' ? checked : value,
        }));
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        router.post(route('members.store'), form, {
            preserveScroll: true,
            onSuccess: () => setForm(defaultForm),
        });
    };

    const handleDelete = (memberId) => {
        if (!window.confirm('Hapus member ini?')) {
            return;
        }

        router.delete(route('members.destroy', memberId));
    };

    return (
        <AuthenticatedLayout
            header={
                <div>
                    <h2 className="text-2xl font-bold text-slate-900">Member</h2>
                    <p className="text-sm text-slate-500">Kelola pelanggan member dan diskon khusus.</p>
                </div>
            }
        >
            <Head title="Member" />

            <div className="mx-auto max-w-5xl p-4 md:p-6">
                <div className="grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
                    <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
                        <h3 className="text-lg font-bold text-slate-900">Tambah Member</h3>
                        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                            <div>
                                <label className="mb-1 block text-sm font-medium text-slate-700">Nama</label>
                                <input
                                    type="text"
                                    name="name"
                                    value={form.name}
                                    onChange={handleChange}
                                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm focus:border-cyan-500 focus:outline-none"
                                    required
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium text-slate-700">Telepon</label>
                                <input
                                    type="text"
                                    name="phone"
                                    value={form.phone}
                                    onChange={handleChange}
                                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm focus:border-cyan-500 focus:outline-none"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium text-slate-700">Email</label>
                                <input
                                    type="email"
                                    name="email"
                                    value={form.email}
                                    onChange={handleChange}
                                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm focus:border-cyan-500 focus:outline-none"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium text-slate-700">Diskon (%)</label>
                                <input
                                    type="number"
                                    name="discount_rate"
                                    min="0"
                                    max="100"
                                    value={form.discount_rate}
                                    onChange={handleChange}
                                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm focus:border-cyan-500 focus:outline-none"
                                />
                            </div>

                            <label className="flex items-center gap-2 text-sm text-slate-700">
                                <input
                                    type="checkbox"
                                    name="is_active"
                                    checked={form.is_active}
                                    onChange={handleChange}
                                    className="h-4 w-4 rounded border-slate-300 text-cyan-600 focus:ring-cyan-500"
                                />
                                Aktif
                            </label>

                            <button
                                type="submit"
                                className="w-full rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
                            >
                                Simpan Member
                            </button>
                        </form>
                    </section>

                    <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
                        <div className="mb-4 flex items-center justify-between">
                            <h3 className="text-lg font-bold text-slate-900">Daftar Member</h3>
                            <span className="rounded-full bg-cyan-100 px-2.5 py-1 text-xs font-semibold text-cyan-700">{members.length}</span>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="min-w-full text-left text-sm">
                                <thead>
                                    <tr className="border-b border-slate-200 text-slate-600">
                                        <th className="py-3 pr-4">Nama</th>
                                        <th className="py-3 pr-4">Kontak</th>
                                        <th className="py-3 pr-4">Diskon</th>
                                        <th className="py-3 pr-4">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {members.map((member) => (
                                        <tr key={member.id} className="border-b border-slate-100">
                                            <td className="py-3 pr-4 font-medium text-slate-800">{member.name}</td>
                                            <td className="py-3 pr-4 text-slate-600">{member.phone || member.email || '-'}</td>
                                            <td className="py-3 pr-4 text-slate-700">{member.discount_rate}%</td>
                                            <td className="py-3 pr-4">
                                                <button
                                                    type="button"
                                                    onClick={() => handleDelete(member.id)}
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
