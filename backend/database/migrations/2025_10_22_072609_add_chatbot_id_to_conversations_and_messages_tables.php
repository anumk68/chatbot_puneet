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
        Schema::table('conversations', function (Blueprint $table) {
            $table->string('chatbot_id')->after('id');
        });

        Schema::table('messages', function (Blueprint $table) {
            $table->string('chatbot_id')->after('id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('conversations', function (Blueprint $table) {
            $table->dropColumn('chatbot_id');
        });

        Schema::table('messages', function (Blueprint $table) {
            $table->dropColumn('chatbot_id');
        });
    }
    
};
