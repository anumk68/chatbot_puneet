<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use App\Models\Conversation;
use App\Models\Message;

class MessageController extends Controller
{
    public function store(Request $request, $chatbotId)
    {
        //  1. Validate input
        $validated = $request->validate([
            'message' => 'required|string',
            'temp_user_id' => 'nullable|string',
        ]);

        //  2. Get or create conversation
        $conversation = Conversation::firstOrCreate([
            'chatbot_id' => $chatbotId,
            'user_one' => $validated['temp_user_id'],
        ]);

        //  3. Save message
        $message = Message::create([
            'conversation_id' => $conversation->id,
            'message' => $validated['message'],
            'temp_user_id' => $validated['temp_user_id'] ?? null,
            'sender_type' => 'customer',
        ]);

        //  4. Notify Node.js server (for real-time socket)
        $payload = [
            'conversation_id' => $conversation->id,
            'chatbot_id' => $chatbotId,
            'message' => $message->message,
            'temp_user_id' => $message->temp_user_id,
            'sender_type' => $message->sender_type,
            'created_at' => $message->created_at->toIso8601String(),
        ];

        try {
            Http::withHeaders([
                'X-Socket-Notify-Secret' => env('SOCKET_NOTIFY_SECRET'),
                'Accept' => 'application/json',
            ])->post(env('SOCKET_NOTIFY_URL'), $payload);

            \Log::info(' Real-time notify sent to Node server', $payload);
        } catch (\Exception $e) {
            \Log::error(' Socket notify failed: '.$e->getMessage());
        }

        //  5. Return success response
        return response()->json([
            'success' => true,
            'message' => 'Message sent successfully!',
            'conversation' => $conversation,
            'data' => $message,
        ]);
    }
}
