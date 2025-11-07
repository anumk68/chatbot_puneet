<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class FormField extends Model
{
    use HasFactory;

    protected $fillable = [
        'chatbot_id',
        'type',
        'label',
        'placeholder',
        'required',
        'order'
    ];
}

