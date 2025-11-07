<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
   public function up()
{
    Schema::create('chat_box_settings', function (Blueprint $table) {
        $table->id();
        $table->string('primary_color', 20)->default('#000000');
        $table->string('secondary_color', 20)->default('#ffffff');
        $table->timestamps();
    });
}


    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('chat_box_settings');
    }
};
