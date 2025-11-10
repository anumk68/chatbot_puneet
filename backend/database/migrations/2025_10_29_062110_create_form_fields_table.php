<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
     Schema::create('form_fields', function (Blueprint $table) {
    $table->id();
    $table->string('chatbot_id')->nullable(); // if fields are per chatbot
    $table->string('type', 50)->default('text'); // e.g. text, email, select
    $table->string('label')->nullable();
    $table->string('placeholder')->nullable();
    $table->boolean('required')->default(false);
    $table->integer('order')->default(0); // optional: to sort fields
    $table->timestamps();
});

    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('form_fields');
    }
};
