<?php

namespace App\Events;

use App\Models\Conversation;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PresenceChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast; // Added
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class CustomerStatusUpdated implements ShouldBroadcast // Implemented broadcasting interface
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public $conversation;

    public function __construct(Conversation $conversation)
    {
        $this->conversation = $conversation;
    }

    // 👇 tells Laravel which broadcast channel to use
    public function broadcastOn()
    {
        // broadcasting on Redis channel, e.g. chatbot.CHAT_ZRJ324
        return new Channel('chatbot.' . $this->conversation->chatbot_id);
    }

    // 👇 event name that frontend (React) will listen to
    public function broadcastAs()
    {
        return 'customer.status.updated';
    }

    // 👇 data payload sent to frontend
    public function broadcastWith()
    {
        return [
            'conversation_id' => $this->conversation->id,
            'chatbot_id'      => $this->conversation->chatbot_id,
            'customer_status' => $this->conversation->customer_status,
            'last_activity'   => $this->conversation->last_activity,
        ];
    }
}
