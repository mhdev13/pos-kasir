import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router } from '@inertiajs/react';
import { useState } from 'react';

export default function StoreProfilePage({ store = {} }) {
    const [form, setForm] = useState({
        name: store.name || 'POS Kasir',
        tagline: store.tagline || 'Modern Point of Sale',
        phone: store.phone || '',
        email: store.email || '',
        address: store.address || '',
        footer_text: store.footer_text || 'Terima kasih atas kunjungan Anda.',
    });
    const [logoPreview, setLogoPreview] = useState(store.logo_path || '');
    const [logoFile, setLogoFile] = useState(null);

    const handleChange = (event) => {
        const { name, value } = event.target;
        setForm((current) => ({ ...current, [name]: value }));
    };

    const handleLogoChange = (event) => {
        const file = event.target.files?.[0];
        if (!file) {
            return;
        }

        setLogoFile(file);
        setLogoPreview(URL.createObjectURL(file));
    };

    const handleSubmit = (event) => {
        event.preventDefault();

        const formData = new FormData();
        Object.entries(form).forEach(([key, value]) => {
            formData.append(key, value ?? '');
        });

        if (logoFile) {
            formData.append('logo', logoFile);
        }

        router.post(route('store-profile.update'), formData, {
            preserveScroll: true,
            forceFormData: true,
        });
    };

    return (
        <AuthenticatedLayout
            header={
                <div>
                    <h2 className="text-2xl font-bold text-slate-900">Branding Toko</h2>
                    <p className="text-sm text-slate-500">Atur nama toko, kontak, dan footer faktur yang akan dicetak.</p>
                </div>
            }
        >
            <Head title="Branding Toko" />

            <div className="mx-auto max-w-4xl p-4 md:p-6">
                <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid gap-4 md:grid-cols-2">
                            <div>
                                <label className="mb-1 block text-sm font-medium text-slate-700">Nama Toko</label>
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
                                <label className="mb-1 block text-sm font-medium text-slate-700">Tagline</label>
                                <input
                                    type="text"
                                    name="tagline"
                                    value={form.tagline}
                                    onChange={handleChange}
                                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm focus:border-cyan-500 focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-sm font-medium text-slate-700">Telepon</label>
                                <input
                                    type="text"
                                    name="phone"
                                    value={form.phone}
                                    onChange={handleChange}
                                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm focus:border-cyan-500 focus:outline-none"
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
                                />
                            </div>
                        </div>

                        <div>
                            <label className="mb-1 block text-sm font-medium text-slate-700">Alamat</label>
                            <textarea
                                name="address"
                                rows="3"
                                value={form.address}
                                onChange={handleChange}
                                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm focus:border-cyan-500 focus:outline-none"
                            />
                        </div>

                        <div>
                            <label className="mb-1 block text-sm font-medium text-slate-700">Footer Faktur</label>
                            <textarea
                                name="footer_text"
                                rows="2"
                                value={form.footer_text}
                                onChange={handleChange}
                                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm focus:border-cyan-500 focus:outline-none"
                            />
                        </div>

                        <div>
                            <label className="mb-1 block text-sm font-medium text-slate-700">Logo Toko</label>
                            <input
                                type="file"
                                accept="image/*"
                                onChange={handleLogoChange}
                                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-slate-900 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-white"
                            />
                            {logoPreview && (
                                <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                                    <img src={logoPreview} alt="Store logo preview" className="h-20 w-auto object-contain" />
                                </div>
                            )}
                        </div>

                        <button
                            type="submit"
                            className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
                        >
                            Simpan Branding
                        </button>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
