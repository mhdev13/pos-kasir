import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router } from '@inertiajs/react';
import { useState } from 'react';

const defaultForm = {
    name: '',
    email: '',
    password: '',
    role: 'cashier',
};

export default function UserManagementPage({ users = [] }) {
    const [form, setForm] = useState(defaultForm);

    const handleChange = (event) => {
        const { name, value } = event.target;
        setForm((current) => ({ ...current, [name]: value }));
    };

    const handleCreate = (event) => {
        event.preventDefault();
        router.post(route('users.store'), form, {
            preserveScroll: true,
            onSuccess: () => setForm(defaultForm),
        });
    };

    const handleRoleChange = (userId, role) => {
        router.put(route('users.update', userId), { role }, {
            preserveScroll: true,
        });
    };

    const handleDelete = (userId) => {
        if (!window.confirm('Hapus akun ini?')) {
            return;
        }

        router.delete(route('users.destroy', userId));
    };

    return (
        <AuthenticatedLayout
            header={
                <div>
                    <h2 className="text-2xl font-bold text-slate-900">User Access</h2>
                    <p className="text-sm text-slate-500">Kelola akun kasir dan admin untuk sistem POS.</p>
                </div>
            }
        >
            <Head title="User Access" />

            <div className="mx-auto max-w-6xl p-4 md:p-6">
                <div className="grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
                    <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
                        <h3 className="text-lg font-bold text-slate-900">Tambah pengguna</h3>
                        <form onSubmit={handleCreate} className="mt-4 space-y-4">
                            <div>
                                <label className="mb-1 block text-sm font-medium text-slate-700">Nama</label>
                                <input
                                    type="text"
                                    name="name"
                                    value={form.name}
                                    onChange={handleChange}
                                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm focus:border-cyan-500 focus:outline-none"
                                    required
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-sm font-medium text-slate-700">Email</label>
                                <input
                                    type="email"
                                    name="email"
                                    value={form.email}
                                    onChange={handleChange}
                                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm focus:border-cyan-500 focus:outline-none"
                                    required
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-sm font-medium text-slate-700">Password</label>
                                <input
                                    type="password"
                                    name="password"
                                    value={form.password}
                                    onChange={handleChange}
                                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm focus:border-cyan-500 focus:outline-none"
                                    required
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-sm font-medium text-slate-700">Role</label>
                                <select
                                    name="role"
                                    value={form.role}
                                    onChange={handleChange}
                                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm focus:border-cyan-500 focus:outline-none"
                                >
                                    <option value="cashier">Cashier</option>
                                    <option value="admin">Admin</option>
                                </select>
                            </div>
                            <button
                                type="submit"
                                className="w-full rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
                            >
                                Simpan akun
                            </button>
                        </form>
                    </section>

                    <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
                        <div className="mb-4 flex items-center justify-between">
                            <h3 className="text-lg font-bold text-slate-900">Daftar pengguna</h3>
                            <span className="rounded-full bg-cyan-100 px-2.5 py-1 text-xs font-semibold text-cyan-700">
                                {users.length}
                            </span>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="min-w-full text-left text-sm">
                                <thead>
                                    <tr className="border-b border-slate-200 text-slate-600">
                                        <th className="py-3 pr-4">Nama</th>
                                        <th className="py-3 pr-4">Email</th>
                                        <th className="py-3 pr-4">Role</th>
                                        <th className="py-3 pr-4">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {users.map((user) => (
                                        <tr key={user.id} className="border-b border-slate-100">
                                            <td className="py-3 pr-4 font-medium text-slate-800">{user.name}</td>
                                            <td className="py-3 pr-4 text-slate-700">{user.email}</td>
                                            <td className="py-3 pr-4">
                                                <select
                                                    value={user.role}
                                                    onChange={(event) => handleRoleChange(user.id, event.target.value)}
                                                    className="rounded-xl border border-slate-300 bg-slate-50 px-2.5 py-2 text-sm focus:border-cyan-500 focus:outline-none"
                                                >
                                                    <option value="cashier">Cashier</option>
                                                    <option value="admin">Admin</option>
                                                </select>
                                            </td>
                                            <td className="py-3 pr-4">
                                                <button
                                                    type="button"
                                                    onClick={() => handleDelete(user.id)}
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
