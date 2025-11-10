<?php

use App\Http\Controllers\API\AuthController;
use App\Http\Controllers\API\ChatController;
use App\Http\Controllers\API\WebsiteController;
use App\Http\Controllers\DataSaveController;
use App\Http\Controllers\FormFieldController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
| This file contains all API routes for your application.
| Organized by feature groups: Authentication, Users, Prechat, Settings, and Chat.
|--------------------------------------------------------------------------
*/

// ------------------------------
// Authentication Routes
// ------------------------------
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user/{id}', [AuthController::class, 'getUserById']);
    Route::get('/user', [AuthController::class, 'getUser']);
    Route::post('/user/status', [AuthController::class, 'updateStatus']);
});

// ------------------------------
// Website Routes
// ------------------------------
Route::post('/websites', [WebsiteController::class, 'store']); // Add website
Route::get('/get-websites', [WebsiteController::class, 'getwebsites']);  // Get all websites
Route::delete('/websites/{id}', [WebsiteController::class, 'deleteWebsite']);

// ------------------------------
// Prechat + Form Status Routes (Global)
// ------------------------------
Route::get('/prechatdata', [DataSaveController::class, 'index'])->name('prechat.index');
Route::get('/form-status', [DataSaveController::class, 'getFormStatus']);

// ------------------------------
// Chatbot Specific Routes
// ------------------------------
Route::prefix('{chatbotId}')->group(function () {

    // Customer Status API
    Route::get('chat/conversation/{conversationId}/status', [ChatController::class, 'customerStatus']);

    // Prechat Data
    Route::post('/prechat', [DataSaveController::class, 'store'])->name('prechat.store');
    Route::get('/{formId}', [DataSaveController::class, 'formgetbyid']);

    // Form Status
    Route::post('/form-status/update', [DataSaveController::class, 'updateFormStatus']);

    // Chat Box Settings
    Route::post('/chatbox/color/update', [DataSaveController::class, 'updateChatBoxColor']);
    Route::get('/chatbox/color', [DataSaveController::class, 'getChatBoxColor']);
    Route::post('/chatbox/name/update', [DataSaveController::class, 'updateChatBoxName']);
    Route::get('/chatbox/name', [DataSaveController::class, 'getChatBoxName']);

    // Password Management
    Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);
    Route::post('/reset-password', [AuthController::class, 'resetPassword']);

    // Form Fields
    Route::prefix('form-fields')->group(function () {
        Route::get('/', [FormFieldController::class, 'index']);
        Route::post('/', [FormFieldController::class, 'store']);
        Route::delete('/{id}', [FormFieldController::class, 'destroy']);
    });

    // Conversations & Messages
    Route::get('/conversations-with-messages', [ChatController::class, 'allConversationsWithMessages']);
    Route::post('/messages', [ChatController::class, 'sendMessage']);
    Route::get('/messages/{conversation_id}', [ChatController::class, 'getMessages']);

    // Authenticated Chat Routes
    // Route::middleware('auth:sanctum')->group(function () {
        Route::post('/conversations', [ChatController::class, 'createConversation']);
        Route::get('/conversations', [ChatController::class, 'userConversations']);
        Route::get('/conversations/{id}', [ChatController::class, 'getConversationById']);
        Route::post('/assign-agent', [ChatController::class, 'assignAgent']);
        Route::post('/messages', [MessageController::class, 'store']);
    // });
});

Route::post('/customer/online', function (Request $request) {
    $chatbotId = $request->input('chatbot_id');
    $customerId = $request->input('customer_id');

    DB::table('conversations')
        ->where('chatbot_id', $chatbotId)
        ->where('user_one', $customerId)
        ->update([
            'customer_status' => 'online',
            'last_activity' => now(),
        ]);

    return response()->json(['success' => true, 'status' => 'online']);
});

Route::post('/customer/offline', function (Request $request) {
    $chatbotId = $request->input('chatbot_id');
    $customerId = $request->input('customer_id');

    DB::table('conversations')
        ->where('chatbot_id', $chatbotId)
        ->where('user_one', $customerId)
        ->update([
            'customer_status' => 'offline',
            'last_activity' => now(),
        ]);

    return response()->json(['success' => true, 'status' => 'offline']);
});