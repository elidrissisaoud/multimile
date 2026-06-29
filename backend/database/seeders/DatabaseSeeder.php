<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {

        User::factory()->create([
            'name' => env('COMPTE_USERNAME'),
            'email' => env('MAIL_FROM_ADDRESS'),
            'password' => env('COMPTE_PASSWORD'),
        ]);
    }
}
