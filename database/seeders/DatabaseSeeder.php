<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Member;
use App\Models\Product;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        $admin = User::firstOrCreate(
            ['email' => 'admin@poskasir.test'],
            [
                'name' => 'Admin POS',
                'email' => 'admin@poskasir.test',
                'password' => bcrypt('password123'),
                'role' => 'admin',
            ]
        );
        $admin->update(['role' => 'admin', 'name' => 'Admin POS']);

        $cashier = User::firstOrCreate(
            ['email' => 'kasir@poskasir.test'],
            [
                'name' => 'Kasir POS',
                'email' => 'kasir@poskasir.test',
                'password' => bcrypt('password123'),
                'role' => 'cashier',
            ]
        );
        $cashier->update(['role' => 'cashier', 'name' => 'Kasir POS']);

        Member::firstOrCreate(
            ['email' => 'member1@demo.test'],
            ['name' => 'Ayu Member', 'phone' => '081234567890', 'discount_rate' => 5, 'is_active' => true]
        );

        Member::firstOrCreate(
            ['email' => 'member2@demo.test'],
            ['name' => 'Budi Member', 'phone' => '082345678901', 'discount_rate' => 10, 'is_active' => true]
        );

        $categories = [
            'Minuman',
            'Makanan Ringan',
            'Kebutuhan Harian',
            'Perawatan',
        ];

        foreach ($categories as $categoryName) {
            $category = Category::firstOrCreate(
                ['slug' => str($categoryName)->slug()->toString()],
                ['name' => $categoryName]
            );

            $products = match ($categoryName) {
                'Minuman' => [
                    ['name' => 'Es Teh Manis', 'sku' => 'MIN-001', 'price' => 5000, 'stock' => 40],
                    ['name' => 'Kopi Susu', 'sku' => 'MIN-002', 'price' => 12000, 'stock' => 30],
                    ['name' => 'Jus Jeruk', 'sku' => 'MIN-003', 'price' => 15000, 'stock' => 25],
                ],
                'Makanan Ringan' => [
                    ['name' => 'Kentang Goreng', 'sku' => 'MR-001', 'price' => 13000, 'stock' => 20],
                    ['name' => 'Bakso Tusuk', 'sku' => 'MR-002', 'price' => 16000, 'stock' => 18],
                    ['name' => 'Roti Bakar', 'sku' => 'MR-003', 'price' => 14000, 'stock' => 22],
                ],
                'Kebutuhan Harian' => [
                    ['name' => 'Sabun Cuci', 'sku' => 'KD-001', 'price' => 18000, 'stock' => 15],
                    ['name' => 'Detergen', 'sku' => 'KD-002', 'price' => 22000, 'stock' => 12],
                    ['name' => 'Kertas Tisu', 'sku' => 'KD-003', 'price' => 9000, 'stock' => 35],
                ],
                'Perawatan' => [
                    ['name' => 'Shampoo', 'sku' => 'PR-001', 'price' => 17000, 'stock' => 17],
                    ['name' => 'Pasta Gigi', 'sku' => 'PR-002', 'price' => 12000, 'stock' => 24],
                    ['name' => 'Sabun Mandi', 'sku' => 'PR-003', 'price' => 15000, 'stock' => 21],
                ],
                default => [],
            };

            foreach ($products as $product) {
                Product::firstOrCreate(
                    ['sku' => $product['sku']],
                    [
                        'category_id' => $category->id,
                        'name' => $product['name'],
                        'barcode' => strtoupper(substr($product['sku'], 0, 4)).rand(1000, 9999),
                        'price' => $product['price'],
                        'cost' => $product['price'] * 0.7,
                        'stock' => $product['stock'],
                        'description' => 'Produk default untuk demo POS.',
                        'is_active' => true,
                    ],
                );
            }
        }
    }
}
