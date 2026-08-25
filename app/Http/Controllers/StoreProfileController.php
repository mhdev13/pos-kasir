<?php

namespace App\Http\Controllers;

use App\Models\StoreProfile;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Storage;

class StoreProfileController extends Controller
{
    public function index()
    {
        $profile = StoreProfile::first();

        return Inertia::render('Settings/StoreProfile', [
            'store' => $profile ? [
                'id' => $profile->id,
                'name' => $profile->name,
                'tagline' => $profile->tagline,
                'phone' => $profile->phone,
                'email' => $profile->email,
                'address' => $profile->address,
                'footer_text' => $profile->footer_text,
                'logo_path' => $profile->logo_path ? Storage::url($profile->logo_path) : null,
            ] : [
                'name' => 'POS Kasir',
                'tagline' => 'Modern Point of Sale',
                'phone' => '',
                'email' => '',
                'address' => '',
                'footer_text' => 'Terima kasih atas kunjungan Anda.',
                'logo_path' => null,
            ],
        ]);
    }

    public function update(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'tagline' => ['nullable', 'string', 'max:255'],
            'phone' => ['nullable', 'string', 'max:255'],
            'email' => ['nullable', 'email', 'max:255'],
            'address' => ['nullable', 'string'],
            'footer_text' => ['nullable', 'string'],
            'logo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ]);

        $profile = StoreProfile::firstOrCreate(['id' => 1]);

        if ($request->hasFile('logo')) {
            if ($profile->logo_path && Storage::disk('public')->exists($profile->logo_path)) {
                Storage::disk('public')->delete($profile->logo_path);
            }

            $storedPath = $request->file('logo')->store('store', 'public');
            $profile->logo_path = $storedPath;
        }

        $profile->fill([
            'name' => $validated['name'],
            'tagline' => $validated['tagline'] ?? null,
            'phone' => $validated['phone'] ?? null,
            'email' => $validated['email'] ?? null,
            'address' => $validated['address'] ?? null,
            'footer_text' => $validated['footer_text'] ?? null,
        ]);
        $profile->save();

        return redirect()->route('store-profile.index')->with('success', 'Profil toko berhasil disimpan.');
    }
}
