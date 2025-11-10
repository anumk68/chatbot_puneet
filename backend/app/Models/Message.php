<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Message extends Model
{
    protected $fillable = ['conversation_id', 'sender_id', 'message','temp_user_id','chatbot_id'];

    // The conversation this message belongs to
    public function conversation(): BelongsTo
    {
        return $this->belongsTo(Conversation::class);
    }

    // The sender (user) of the message
    public function sender(): BelongsTo
    {
        return $this->belongsTo(User::class, 'sender_id');
    }
}

