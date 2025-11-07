<?php

namespace App\Http\Controllers\API;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Exception;
use Illuminate\Support\Facades\Password;
use Illuminate\Auth\Events\PasswordReset;
use Illuminate\Support\Str;
class AuthController extends Controller
{
    public function register(Request $request)
    {
        try {
            $validator = Validator::make($request->all(), [
                'name'     => 'required|string|max:255',
                'email'    => 'required|email|unique:users',
                'password' => 'required|string|min:6',
                'role'     => 'required|string|in:admin,agent', 
                'status'     => 'required|string|in:active,inactive', 
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'errors'  => $validator->errors()
                ], 422);
            }

            $user = User::create([
                'name'     => $request->name,
                'email'    => $request->email,
                'password' => Hash::make($request->password),
                'role'     => $request->role,
                'status'     => $request->status,
            ]);

            $token = $user->createToken('auth_token')->plainTextToken;

            return response()->json([
                'success'      => true,
                'message'      => 'User registered successfully!',
                'access_token' => $token,
                'token_type'   => 'Bearer',
                'role'         => $user->role
            ], 201);

        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Something went wrong during registration.',
                'error'   => $e->getMessage()
            ], 500);
        }
    }

   public function login(Request $request)
{
    try {
        $user = User::where('email', $request->email)->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid credentials'
            ], 401);
        }

        if (!in_array($user->role, ['admin', 'agent'])) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized role'
            ], 403);
        }

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'success'      => true,
            'message'      => 'Login successful',
            'access_token' => $token,
            'token_type'   => 'Bearer',
            'role'         => $user->role,
            'user'         => $user, 
        ], 200);

    } catch (Exception $e) {
        return response()->json([
            'success' => false,
            'message' => 'Something went wrong during login.',
            'error'   => $e->getMessage()
        ], 500);
    }
}

//get all user
    public function getUser(Request $request)
{
    try {
        $user = User::orderBy('id', 'desc')->get();

        return response()->json([
            'success' => true,
            'message' => 'User data fetched successfully',
            'user'    => $user, 
        ], 200);

    } catch (Exception $e) {
        return response()->json([
            'success' => false,
            'message' => 'Something went wrong while fetching user data.',
            'error'   => $e->getMessage()
        ], 500);
    }
}

//get user by id
public function getUserById($id)
{
    try {
        $user = User::find($id);

        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'User not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'User fetched successfully',
            'user'    => $user
        ], 200);

    } catch (Exception $e) {
        return response()->json([
            'success' => false,
            'message' => 'Something went wrong while fetching user.',
            'error'   => $e->getMessage()
        ], 500);
    }
}

public function updateStatus(Request $request)
{
    try {
        $validator = Validator::make($request->all(), [
            'user_id' => 'required|exists:users,id',
            'status'  => 'required|in:active,inactive',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors'  => $validator->errors()
            ], 422);
        }

        $user = \App\Models\User::find($request->user_id);
        $user->status = $request->status;
        $user->save();

      
        if ($request->status === 'inactive') {
            if (method_exists($user, 'tokens')) {
                $user->tokens()->delete(); 
            }
        }

        return response()->json([
            'success' => true,
            'message' => 'User status updated successfully!',
            'data'    => $user
        ], 200);

    } catch (\Exception $e) {
        return response()->json([
            'success' => false,
            'message' => 'Something went wrong while updating status.',
            'error'   => $e->getMessage()
        ], 500);
    }
}
 /**
     * Send reset password link to user's email
     */
  public function forgotPassword(Request $request)
{
    try {
        $request->validate(['email' => 'required|email']);

        $status = Password::sendResetLink($request->only('email'));

        if ($status === Password::RESET_LINK_SENT) {
            return response()->json([
                'success' => true,
                'message' => 'Password reset link sent to your email.'
            ], 200);
        }

        return response()->json([
            'success' => false,
            'message' => 'Unable to send reset link. Please check your email.'
        ], 400);

    } catch (Exception $e) {
        return response()->json([
            'success' => false,
            'message' => 'Something went wrong while sending reset link.',
            'error'   => $e->getMessage()
        ], 500);
    }
}
    /**
     * Reset password using token
     */
    public function resetPassword(Request $request)
    {
        try {
            $request->validate([
                'token'    => 'required',
                'email'    => 'required|email',
                'password' => 'required|string|min:6|confirmed', 
            ]);

            $status = Password::reset(
                $request->only('email', 'password', 'password_confirmation', 'token'),
                function ($user, $password) {
                    $user->forceFill([
                        'password' => Hash::make($password)
                    ])->setRememberToken(Str::random(60));

                    $user->save();

                    event(new PasswordReset($user));
                }
            );

            if ($status == Password::PASSWORD_RESET) {
                return response()->json([
                    'success' => true,
                    'message' => 'Password has been reset successfully!'
                ], 200);
            }

            return response()->json([
                'success' => false,
                'message' => 'Invalid token or email.'
            ], 400);

        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Something went wrong while resetting password.',
                'error'   => $e->getMessage()
            ], 500);
        }
    }
}

