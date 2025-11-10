<?php

namespace App\Http\Controllers;

use App\Models\FormField;
use Illuminate\Http\Request;
use Validator;

class FormFieldController extends Controller
{
    // Get all fields (optionally for a chatbot)
    public function index(Request $request, $chatbotId = null)
    {
        $fields = FormField::when($chatbotId, fn ($q) => $q->where('chatbot_id', $chatbotId))
            ->orderBy('order')
            ->get();

        return response()->json(['success' => true, 'data' => $fields]);
    }

    // srtore all fields (optionally for a chatbot)
    public function store(Request $request, $chatbotId = null)
    {
        $validator = Validator::make($request->all(), [
            'fields' => 'required|array|min:1',
            'fields.*.type' => 'required|string|max:50',
            'fields.*.label' => 'required|string|max:255',
            'fields.*.placeholder' => 'nullable|string|max:255',
            'fields.*.required' => 'boolean',
            'fields.*.order' => 'nullable|integer',
        ]);

        if ($validator->fails()) {
            return response()->json(['success' => false, 'errors' => $validator->errors()], 422);
        }

        $savedFields = [];
        foreach ($request->fields as $field) {
            $field['chatbot_id'] = $chatbotId;
            $savedFields[] = FormField::create($field);
        }

        return response()->json([
            'success' => true,
            'message' => 'Fields saved successfully!',
            'data' => $savedFields,
        ]);
    }

    // Delete a field for a specific chatbot
    public function destroy($chatbotId, $id)
    {
        $field = FormField::where('chatbot_id', $chatbotId)->where('id', $id)->first();

        if (! $field) {
            return response()->json([
                'success' => false,
                'message' => 'Field not found for this chatbot',
            ], 404);
        }

        $field->delete();

        return response()->json([
            'success' => true,
            'message' => 'Field deleted successfully',
        ]);
    }
<<<<<<< HEAD
}
=======
}
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93
