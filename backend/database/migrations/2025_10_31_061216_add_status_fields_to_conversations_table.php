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
        Schema::table('conversations', function (Blueprint $table) {
            $table->enum('customer_status', ['online', 'offline'])->default('offline');
            $table->timestamp('last_activity')->nullable();
            $table->boolean('still_connected_message_sent')->default(false);
        });
    }

    public function down()
    {
        Schema::table('conversations', function (Blueprint $table) {
            $table->dropColumn(['customer_status', 'last_activity', 'still_connected_message_sent']);
        });
    }
};
