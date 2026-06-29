<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules;
use Illuminate\Validation\ValidationException;
use Laravel\Sanctum\PersonalAccessToken;
use Carbon\Carbon;

class Connection extends Controller
{
    public function login(Request $request){
        try {
            $request->validate([
                 "email"=>"required|email",
                 "password"=>"required"
            ]);
            $user = User::where('email', $request->email)->first();

            if (!$user || !Hash::check($request->password, $user->password)) {
                return response()->json(['error' => 'Unauthorized'], 401);
            }
        
            $token = $user->createToken($user->name)->plainTextToken;
            return response()->json([
                'token' => $token
            ],200);
        } catch (ValidationException $e) {
            return response()->json([
                'errors' => $e->errors(),
            ], 422);
        }
    }

    public function logout(Request $request){
        
        $request->user()->tokens()->delete();
        return response()->json([
            'message'=> 'you are logged out'
        ]);
    }

    public function profile(Request $request){
        $token = $request->bearerToken();

        if (!$token) {
            return response()->json(['errors' => 'Token non fourni'], 401);
        }

        $accessToken = PersonalAccessToken::findToken($token);

        if (!$accessToken) {
            return response()->json(['errors' => 'Token invalide ou expiré'], 401);
        }

        $user = $accessToken->tokenable;

        if (((Carbon::now()->diffInHours($user->last_update)) * -1) >= 24) {
            $user->dailysends = 0;
            $user->last_update = now();
            $user->saveQuietly();
        }

        return response()->json([
            'information'=>$user
        ], 200);
    }
}