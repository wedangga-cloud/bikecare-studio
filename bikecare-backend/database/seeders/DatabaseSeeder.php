<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents; // <-- Tambahkan baris ini
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;
    
    /**
     * Seed the application's database.
     */
   public function run(): void {
    \App\Models\User::create([
        'name' => 'Admin Mekanik',
        'email' => 'admin@bikecare.id',
        'role' => 'admin',
        'password' => bcrypt('admin123'),
    ]);

    DB::table('categories')->insert([
        ['category_id' => 1, 'category' => 'Servis & Tune-Up', 'created_at' => now(), 'updated_at' => now()],
        ['category_id' => 2, 'category' => 'Drivetrain & Rantai', 'created_at' => now(), 'updated_at' => now()],
        ['category_id' => 3, 'category' => 'Sistem Pengereman', 'created_at' => now(), 'updated_at' => now()],
    ]);

    DB::table('services')->insert([
        [
            'name' => 'Full Bike Spa & Precision Tune-Up',
            'slug' => 'full-bike-spa-precision-tune-up',
            'bike_type' => 'All Bikes',
            'description' => 'Cuci menyeluruh, degreasing rantai, pelumasan ulang, serta kalibrasi RD/FD dan rem.',
            'category_id' => 1,
            'price' => 150000,
            'stock' => 20,
            'created_at' => now(),
            'updated_at' => now(),
        ],
        [
            'name' => 'Rantai Shimano 11-Speed HG601 + Pasang',
            'slug' => 'rantai-shimano-11-speed-hg601',
            'bike_type' => 'Roadbike & MTB',
            'description' => 'Penggantian rantai original Shimano 11-speed beserta penyetelan shifting.',
            'category_id' => 2,
            'price' => 340000,
            'stock' => 12,
            'created_at' => now(),
            'updated_at' => now(),
        ],
    ]);
}
}
