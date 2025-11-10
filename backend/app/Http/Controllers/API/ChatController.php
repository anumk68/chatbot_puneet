<?php

namespace App\Http\Controllers\API;

use App\Events\AdminNewMessage;
use App\Events\AgentAssigned;
use App\Events\MessageSent;
use App\Http\Controllers\Controller;
use App\Models\Conversation;
use App\Models\Message;
use App\Models\user;
use Carbon\Carbon;
use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Validator;
use App\Events\CustomerStatusUpdated;


class ChatController extends Controller
{
    /**
     * Create or return an existing conversation for a chatbot.
     */ 

    public function createConversation(Request $request, $chatbotId)
    {
        try {
            $validator = Validator::make($request->all(), [
                'user_id' => 'nullable|exists:users,id',
                'temp_user_id' => 'nullable|string|max:191',
            ]);
            if ($validator->fails()) {
                return response()->json(['success' => false, 'errors' => $validator->errors()], 422);
            }

            $authId = Auth::id(); // nullable
            $tempUser = $request->input('temp_user_id', null);
            $targetId = $request->input('user_id', null);

            if (! $authId && ! $tempUser) {
                return response()->json(['success' => false, 'message' => 'Guest user ID (temp_user_id) required for unauthenticated users.'], 400);
            }

            // Normalize participants — use strings so comparisons are reliable.
            $userOne = $authId ? (string) $authId : $tempUser;
            $userTwo = $targetId ? (string) $targetId : 'admin';

            // Find existing conversation for same chatbot and same participants (either order)
            $existingConversation = Conversation::where('chatbot_id', $chatbotId)
                ->where(function ($q) use ($userOne, $userTwo) {
                    $q->where(function ($q2) use ($userOne, $userTwo) {
                        $q2->where('user_one', $userOne)
                            ->where('user_two', $userTwo);
                    })->orWhere(function ($q3) use ($userOne, $userTwo) {
                        $q3->where('user_one', $userTwo)
                            ->where('user_two', $userOne);
                    });
                })->first();

            if ($existingConversation) {
                return response()->json(['success' => true, 'data' => $existingConversation], 200);
            }

            $conversation = Conversation::create([
                'chatbot_id' => $chatbotId,
                'user_one' => $userOne,
                'user_two' => $userTwo,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Conversation created successfully!',
                'data' => $conversation,
            ], 201);
        } catch (Exception $e) {
            return response()->json(['success' => false, 'message' => 'Error creating conversation.', 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Get all conversations of authenticated user (or guest) for this chatbot.
     */
    public function userConversations(Request $request, $chatbotId)
    {
        try {
            $authId = Auth::id();
            $tempId = $request->input('temp_user_id', null);
            if (! $authId && ! $tempId) {
                return response()->json(['success' => false, 'message' => 'Authentication or temp_user_id required.'], 400);
            }

            $participant = $authId ? (string) $authId : (string) $tempId;

            $conversations = Conversation::where('chatbot_id', $chatbotId)
                ->where(function ($q) use ($participant) {
                    $q->where('user_one', $participant)
                        ->orWhere('user_two', $participant);
                })
                ->with(['userOne', 'userTwo'])
                ->get();

            return response()->json(['success' => true, 'data' => $conversations], 200);
        } catch (Exception $e) {
            return response()->json(['success' => false, 'message' => 'Unable to fetch conversations.', 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Send a message for a specific chatbot conversation.
     */
    public function sendMessage(Request $request, $chatbotId)
    {
        try {
            $validator = Validator::make($request->all(), [
                'conversation_id' => 'nullable|exists:conversations,id',
                'message' => 'required|string',
                'temp_user_id' => 'nullable|string|max:191',
                'user_id' => 'nullable|exists:users,id',
            ]);
            if ($validator->fails()) {
                return response()->json(['success' => false, 'errors' => $validator->errors()], 422);
            }

            $authId = Auth::id();
            $tempId = $request->input('temp_user_id', null);
            $targetId = $request->input('user_id', null);

            if (! $authId && ! $tempId) {
                return response()->json([
                    'success' => false,
                    'message' => 'Authenticated user or temp_user_id required.',
                ], 400);
            }

            $participant = $authId ? (string) $authId : (string) $tempId;

            $defaultAdminId = 37;

            $conversation = null;
            if ($request->filled('conversation_id')) {
                $conversation = Conversation::where('chatbot_id', $chatbotId)
                    ->find($request->input('conversation_id'));
            }

            if (! $conversation) {
                $userOne = $participant;
                $userTwo = $targetId ? (string) $targetId : (string) $defaultAdminId;

                $conversation = Conversation::create([
                    'chatbot_id' => $chatbotId,
                    'user_one' => $userOne,
                    'user_two' => $userTwo,
                ]);
            }

            if (! in_array($participant, [(string) $conversation->user_one, (string) $conversation->user_two], true)) {
                return response()->json(['success' => false, 'message' => 'Unauthorized access.'], 403);
            }

            // Create message
            $messageData = [
                'chatbot_id' => $chatbotId,
                'conversation_id' => $conversation->id,
                'message' => $request->input('message'),
            ];

            if ($authId) {
                $messageData['sender_id'] = $authId;
            } else {
                $messageData['temp_user_id'] = $tempId;
            }

            $message = Message::create($messageData);
            $conversation->update([
    'customer_status' => 'online',
    'last_activity' => now(),
    'still_connected_message_sent' => false,
]);
            // Broadcast for real-time updates
            broadcast(new MessageSent($message))->toOthers();
            broadcast(new AdminNewMessage($message))->toOthers();

            return response()->json([
                'success' => true,
                'message' => 'Message sent successfully!',
                'conversation' => $conversation,
                'data' => $message,
            ], 201);

        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error sending message.',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Get all messages for a conversation (chatbot-scoped)
     */
    public function getMessages(Request $request, $chatbotId, $conversation_id)
    {
        try {
            $authId = Auth::id();
            $tempId = $request->input('temp_user_id', null);
            if (! $authId && ! $tempId) {
                return response()->json(['success' => false, 'message' => 'Authentication or temp_user_id required.'], 400);
            }

            $conversation = Conversation::where('chatbot_id', $chatbotId)->find($conversation_id);
            if (! $conversation) {
                return response()->json(['success' => false, 'message' => 'Conversation not found.'], 404);
            }

            $participant = $authId ? (string) $authId : (string) $tempId;
            if (! in_array($participant, [(string) $conversation->user_one, (string) $conversation->user_two], true)) {
                return response()->json(['success' => false, 'message' => 'Unauthorized.'], 403);
            }

            $messages = Message::where('chatbot_id', $chatbotId)
                ->where('conversation_id', $conversation_id)
                ->with('sender')
                ->orderBy('created_at', 'asc')
                ->get();

            return response()->json(['success' => true, 'data' => $messages], 200);
        } catch (Exception $e) {
            return response()->json(['success' => false, 'message' => 'Unable to fetch messages.', 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * All conversations with messages for participant in chatbot.
     */
   public function allConversationsWithMessages(Request $request, $chatbotId)
{
    try {
        $authId = Auth::id();
        $tempId = $request->input('temp_user_id', null);

        if (!$authId && !$tempId) {
            return response()->json([
                'success' => false,
                'message' => 'Authentication or temp_user_id required.'
            ], 400);
        }

        $participant = $authId ? (string) $authId : (string) $tempId;

        $conversations = Conversation::where('chatbot_id', $chatbotId)
            ->where(function ($q) use ($participant) {
                $q->where('user_one', $participant)
                  ->orWhere('user_two', $participant);
            })
            ->with(['userOne', 'userTwo', 'messages.sender'])
            ->get();

        // Add customer_status only for customer side
        $conversations = $conversations->map(function ($conv) {
            return [
                'id' => $conv->id,
                'chatbot_id' => $conv->chatbot_id,
                'user_one' => $conv->user_one,
                'user_two' => $conv->user_two,
                'customer_status' => $conv->customer_status ?? 'offline', // 👈 Add this field
                'last_activity' => $conv->last_activity,
                'messages' => $conv->messages,
                'user_one_data' => $conv->userOne,
                'user_two_data' => $conv->userTwo,
                'created_at' => $conv->created_at,
                'updated_at' => $conv->updated_at,
            ];
        });

        return response()->json([
            'success' => true,
            'data' => $conversations
        ], 200);

    } catch (Exception $e) {
        return response()->json([
            'success' => false,
            'message' => 'Error fetching conversations.',
            'error' => $e->getMessage()
        ], 500);
    }
}


    /**
     * Daily chat count per chatbot — counts distinct senders (user IDs OR temp_user_id) for the date.
     */
    public function dailyChatCount($chatbotId)
    {
        try {
            $today = Carbon::today()->toDateString();

            // Use DB-level distinct count for performance
            $uniqueCount = Message::where('chatbot_id', $chatbotId)
                ->whereDate('created_at', $today)
                ->selectRaw('COALESCE(CAST(sender_id AS CHAR), temp_user_id) as actor')
                ->distinct('actor')
                ->count();

            return response()->json([
                'success' => true,
                'date' => $today,
                'total_unique_users' => $uniqueCount,
            ], 200);
        } catch (Exception $e) {
            return response()->json(['success' => false, 'message' => 'Error fetching count.', 'error' => $e->getMessage()], 500);
        }
    }

    public function getConversationById($chatbotId, $id)
    {
        $conversation = Conversation::where('chatbot_id', $chatbotId)
            ->with(['userOne', 'userTwo', 'messages'])
            ->find($id);

        if (! $conversation) {
            return response()->json(['success' => false, 'message' => 'Conversation not found.'], 404);
        }

        return response()->json(['success' => true, 'data' => $conversation], 200);
    }

    /**
     * Assign agent to a conversation.
     * Note: Ensure the authenticated user has permission to assign (e.g., admin).
     */
    public function assignAgent(Request $request, $chatbotId)
    {
        $request->validate([
            'conversation_id' => 'required|exists:conversations,id',
            'agent_id' => 'required|exists:users,id',
        ]);

        // Optional: check current user's role is admin
        if (! Auth::user() || ! Auth::user()->hasRole('admin')) {
            return response()->json(['success' => false, 'message' => 'Forbidden. Only admins can assign agents.'], 403);
        }

        $conversation = Conversation::where('chatbot_id', $chatbotId)
            ->find($request->conversation_id);

        if (! $conversation) {
            return response()->json(['success' => false, 'message' => 'Conversation not found.'], 404);
        }

        // Optional: ensure agent belongs to same chatbot (if agents are scoped)
        if (! User::where('id', $request->agent_id)->where('chatbot_id', $chatbotId)->exists()) {
            return response()->json(['success' => false, 'message' => 'Agent does not belong to this chatbot.'], 422);
        }

        $conversation->update(['assigned_agent_id' => $request->agent_id]);

        // Broadcast AgentAssigned event; include conversation and chatbot_id for client-side routing
        broadcast(new AgentAssigned($conversation))->toOthers();

        return response()->json(['success' => true, 'message' => 'Agent assigned successfully!'], 200);
    }


public function customerStatus($chatbotId, $conversationId)
{
    $conversation = Conversation::where('chatbot_id', $chatbotId)
        ->find($conversationId);

    if (!$conversation) {
        return response()->json(['success' => false, 'message' => 'Conversation not found'], 404);
    }

    // Update the last_activity + status
    $conversation->update([
        'customer_status' => 'online',
        'last_activity' => Carbon::now(),
    ]);

    // Fire the event
    broadcast(new CustomerStatusUpdated($conversation))->toOthers();

    return response()->json([
        'success' => true,
        'status' => $conversation->customer_status,
        'last_activity' => $conversation->last_activity,
    ], 200);
}


}