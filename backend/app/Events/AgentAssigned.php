<?php

namespace App\Events;

use App\Models\Conversation;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PresenceChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class AgentAssigned implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public $conversation;

    /**
     * Create a new event instance.
     */
    public function __construct(Conversation $conversation)
    {
        $this->conversation = $conversation;
    }

    /**
     * Get the channels the event should broadcast on.
     */
    public function broadcastOn()
    {
        // Each chatbot will have its own channel
        return new Channel('chatbot.' . $this->conversation->chatbot_id);
    }

    /**
     * Optional: Define event name for frontend socket
     */
    public function broadcastAs()
    {
        return 'agent:assigned';
    }

    /**
     * Optional: Data that will be sent to the frontend listener
     */
    public function broadcastWith()
    {
        return [
            'conversation_id' => $this->conversation->id,
            'agent_id' => $this->conversation->assigned_agent_id,
            'chatbot_id' => $this->conversation->chatbot_id,
            'message' => 'Agent assigned successfully.'
        ];
    }
}
