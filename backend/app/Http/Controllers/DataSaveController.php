<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\UserData;
use App\Models\FormStatus;
use App\Models\ChatBoxSetting;
use App\Models\ChatBoxName;
use Exception;

class DataSaveController extends Controller
{
    /**
     * Save prechat form data (with chatbot_id)
     */
    public function store(Request $request)
    {
        try {
            // Validation
            $validated = $request->validate([
                'chatbot_id' => 'required|string|max:255',
                'name'       => 'required|string|min:3|max:100',
                'email'      => 'required|email|unique:user_data,email',
                'status'     => 'nullable|in:active,inactive',
            ]);

            // Default status
            $validated['status'] = $validated['status'] ?? 'active';

            // Save user
            $prechatUser = UserData::create($validated);

            return response()->json([
                'success' => true,
                'message' => 'Prechat user saved successfully!',
                'data'    => $prechatUser
            ], 201);

        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Something went wrong.',
                'error'   => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Fetch all prechat users (optionally filtered by chatbot_id)
     */
    public function index(Request $request)
    {
        try {
            $chatbotId = $request->query('chatbot_id');

            $query = UserData::query();
            if ($chatbotId) {
                $query->where('chatbot_id', $chatbotId);
            }

            $users = $query->get();

            return response()->json([
                'success' => true,
                'data'    => $users
            ], 200);

        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Unable to fetch prechat users.',
                'error'   => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get single user by ID
     */
    public function formgetbyid($id)
    {
        try {
            $user = UserData::find($id);

            return response()->json([
                'success' => true,
                'data'    => $user
            ], 200);

        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Unable to fetch prechat user.',
                'error'   => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Update form enable/disable status (per chatbot)
     */
    public function updateFormStatus(Request $request,$chatbotId)
    {
        try {
            $validated = $request->validate([
                'chatbot_id' => 'nullable|string|max:255',
                'status'     => 'required|in:enabled,disabled',
            ]);

            $formStatus = FormStatus::updateOrCreate(
                ['chatbot_id' => $validated['chatbot_id']],
                ['status' => $validated['status']]
            );

            return response()->json([
                'success' => true,
                'message' => 'Form status updated successfully!',
                'data'    => $formStatus
            ], 200);

        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Unable to update form status.',
                'error'   => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get current form status (per chatbot)
     */
    public function getFormStatus(Request $request)
    {  
        try {
         

            $formStatus = FormStatus::get();

            if (!$formStatus) {
                $formStatus = FormStatus::create([
                    'chatbot_id' => $chatbotId,
                    'status'     => 'enabled'
                ]);
            }
  
            return response()->json([
                'success' => true,
                'data'    => $formStatus
            ], 200);

        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Unable to fetch form status.',
                'error'   => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Update chat box color settings (per chatbot)
     */
    public function updateChatBoxColor(Request $request)
    {
        try {
            $validated = $request->validate([
                'chatbot_id'       => 'required|string|max:255',
                'primary_color'    => ['required', 'regex:/^#([A-Fa-f0-9]{6})$/'],
                'secondary_color'  => ['required', 'regex:/^#([A-Fa-f0-9]{6})$/'],
            ]);

            $chatSetting = ChatBoxSetting::updateOrCreate(
                ['chatbot_id' => $validated['chatbot_id']],
                [
                    'primary_color'   => $validated['primary_color'],
                    'secondary_color' => $validated['secondary_color']
                ]
            );

            return response()->json([
                'success' => true,
                'message' => 'Chat box colors updated successfully!',
                'data'    => $chatSetting
            ], 200);

        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Unable to update chat box colors.',
                'error'   => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get chat box color settings (per chatbot)
     */
    public function getChatBoxColor(Request $request)
    {
        try {
           

            $chatSetting = ChatBoxSetting::get();

            if (!$chatSetting) {
                $chatSetting = ChatBoxSetting::create([
                    'chatbot_id'      => 'CHAT_ZRJ324',
                    'primary_color'   => '#000000',
                    'secondary_color' => '#ffffff'
                ]);
            }

            return response()->json([
                'success' => true,
                'data'    => $chatSetting
            ], 200);

        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Unable to fetch chat box colors.',
                'error'   => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Update chat box name (per chatbot)
     */
    public function updateChatBoxName(Request $request)
    {
        try {
            $validated = $request->validate([
                'chatbot_id'   => 'required|string|max:255',
                'chatbox_name' => 'required|string|min:2|max:100',
            ]);

            $chatName = ChatBoxName::updateOrCreate(
                ['chatbot_id' => $validated['chatbot_id']],
                ['chatbox_name' => $validated['chatbox_name']]
            );

            return response()->json([
                'success' => true,
                'message' => 'Chat box name updated successfully!',
                'data'    => $chatName
            ], 200);

        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Unable to update chat box name.',
                'error'   => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get chat box name (per chatbot)
     */
    public function getChatBoxName(Request $request)
    {
        try {
            

            $chatName = ChatBoxName::get();

            if (!$chatName) {
                $chatName = ChatBoxName::create([
                    'chatbot_id'   => 'CHAT_ZRJ324',
                    'chatbox_name' => 'Chat with Us'
                ]);
            }

            return response()->json([
                'success' => true,
                'data'    => $chatName
            ], 200);

        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Unable to fetch chat box name.',
                'error'   => $e->getMessage()
            ], 500);
        }
    }
}
