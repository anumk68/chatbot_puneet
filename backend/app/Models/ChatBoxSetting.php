<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ChatBoxSetting extends Model
{
    use HasFactory;

    protected $fillable = ['primary_color', 'secondary_color','chatbot_id'];
}

