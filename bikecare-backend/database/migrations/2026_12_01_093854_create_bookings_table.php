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
    Schema::create('bookings', function (Blueprint $table) {
        $table->id('booking_id');
        $table->foreignId('user_id')->constrained('users')->onDelete('cascade');
        $table->foreignId('service_id');
        $table->string('bike_model', 100);
        $table->date('booking_date');
        $table->text('complaint');
        $table->string('status', 30)->default('Pending'); // Pending, In Progress, Done
        $table->string('report_img')->nullable();
        $table->timestamps();

        $table->foreign('service_id')->references('service_id')->on('services')->onDelete('cascade');
    });
}

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('bookings');
    }
};
