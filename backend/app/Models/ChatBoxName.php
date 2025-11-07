<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ChatBoxName extends Model
{
    use HasFactory;

    protected $table = 'chat_box_names';
    protected $fillable = ['chatbox_name','chatbot_id'];
}

