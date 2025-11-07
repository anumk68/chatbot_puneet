<?php

use Illuminate\Support\Facades\Broadcast;

/*
|--------------------------------------------------------------------------
| Broadcast Channels
|--------------------------------------------------------------------------
|
| Here you can register all event broadcasting channels that your
| application supports. The channel authorization callbacks are
| used to check if an authenticated user can listen to the channel.
|
*/

// Channel for private one-to-one chats (optional)
Broadcast::channel('chat.{receiverId}', function ($user, $receiverId) {
    // Allow access only if the user is the receiver or sender
    return (int) $user->id === (int) $receiverId;
});

// Channel for chatbot (public or shared channel for each chatbot)
Broadcast::channel('chatbot.{chatbotId}', function ($user, $chatbotId) {
    // Allow everyone for now (since your chatbot is public)
    return true;
});
