<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Website;
use Illuminate\Support\Facades\Validator;
use Exception;

class WebsiteController extends Controller
{
    /**
     * Add website (POST)
     */
    public function store(Request $request)
    {
        try {
            $validator = Validator::make($request->all(), [
                'website_url' => 'required|url',
                'chatbot_id'  => 'required|string|unique:websites,chatbot_id',
                'user_id'     => 'required|exists:users,id',
                'status'      => 'required|in:active,inactive',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'errors'  => $validator->errors()
                ], 422);
            }

            $website = Website::create($request->only([
                'website_url',
                'chatbot_id',
                'user_id',
                'status'
            ]));

            return response()->json([
                'success' => true,
                'message' => 'Website added successfully!',
                'data'    => $website
            ], 201);

        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Something went wrong while adding website.',
                'error'   => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get all websites (GET)
     */
    public function getwebsites()
    {
        try {
            $websites = Website::with('user')->orderBy('id', 'desc')->get();

            return response()->json([
                'success' => true,
                'data'    => $websites
            ], 200);

        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error fetching websites.',
                'error'   => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Delete website by ID (DELETE)
     */
    public function deleteWebsite($id)
    {
        try {
            $website = Website::find($id);

            if (!$website) {
                return response()->json([
                    'success' => false,
                    'message' => 'Website not found.'
                ], 404);
            }

            $website->delete();

            return response()->json([
                'success' => true,
                'message' => 'Website deleted successfully!'
            ], 200);

        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error deleting website.',
                'error'   => $e->getMessage()
            ], 500);
        }
    }
}
