<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void {
    Schema::create('services', function (Blueprint $table) {
        $table->id('service_id');
        $table->string('name', 150);
        $table->string('slug')->unique();
        $table->string('bike_type', 50)->default('All Bikes'); // Roadbike, MTB, Folding, All Bikes
        $table->text('description')->nullable();
        $table->foreignId('category_id');
        $table->decimal('price', 12, 2);
        $table->string('img')->nullable();
        $table->integer('stock')->default(10);
        $table->timestamps();

        $table->foreign('category_id')->references('category_id')->on('categories')->onDelete('cascade');
    });
}

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('services');
    }
};
