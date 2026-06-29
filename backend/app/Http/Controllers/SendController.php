<?php

namespace App\Http\Controllers;

use App\Models\Send;
use App\Models\Template;
use App\Models\Destinatiare;
use Illuminate\Http\Request;
use App\Services\EmailService;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;
use Laravel\Sanctum\PersonalAccessToken;
use Carbon\Carbon;

class SendController extends Controller
{
    public function send(Request $request)
    {
        try {
            $validatedData = $request->validate([
                'destinataire_ids' => 'required|array',
                'destinataire_ids.*' => 'exists:destinatiares,id',
                'template_id' => 'required|exists:templates,id'
            ]);

            $token = PersonalAccessToken::findToken($request->bearerToken());
            $user = $token->tokenable;
            //$sentToday = Send::whereBetween('created_at', [now()->subHours(24), now()])->count();

            $sentToday = $user->dailysends;
            $dailyLimit = env('DAILY_LIMIT');
            
            if ($user->last_update == null) {
                $user->last_update = Carbon::now();
                $user->saveQuietly();
            }
            if (((Carbon::now()->diffInHours($user->last_update)) * -1) >= 24) {
                $user->dailysends = 0;
                $user->last_update = Carbon::now();
                $user->saveQuietly();
            }

            if ($sentToday + count($validatedData['destinataire_ids']) > $dailyLimit) {
                return response()->json([
                    'message' => 'Daily API limit exceeded. You can send ' . ($dailyLimit - $sentToday) . ' more emails today.'
                ], 429);
            }

            $template = Template::findOrFail($validatedData['template_id']);
            $destinataires = Destinatiare::whereIn('id', $validatedData['destinataire_ids'])->get();
            $emailService = new EmailService();
            $successCount = 0;
            
            $batchSize = min(env('MINUTE_LIMIT'), count($destinataires));
            foreach ($destinataires->chunk($batchSize) as $index => $chunk) {
                

                foreach ($chunk as $destinataire) {
                    try {
                        $emailService->sendEmailFromTemplate(
                            $validatedData['template_id'],
                            $destinataire->email,
                            ['name' => $destinataire->name, 'date' => now()->format('d/m/Y')]
                        );
                        Send::create([
                            'destinatiare_id' => $destinataire->id,
                            'template_id' => $validatedData['template_id']
                        ]);
                        
                        $user->increment('dailysends');
                        $user->increment('totalsends');
                        
                        $successCount++;
                    } catch (\Exception $e) {
                        return response()->json(['erreur'=>$e->getMessage()], 401);
                    }
                }
            }

            if ($successCount === 0) {
                return response()->json([
                    'message' => 'Error: No emails were sent successfully',
                ], 200);
            }

            return response()->json([
                'message' => "Emails sent successfully to {$successCount}/".count($destinataires)." recipients"
            ], 200);

        } catch (ValidationException $e) {
            return response()->json([
                'errors' => $e->errors(),
                'message' => 'Validation error. Please check your input.'
            ], 422);
        } catch (\Exception $e) {
            Log::error("SendController error: " . $e->getMessage());
            return response()->json([
                'message' => 'An error occurred on the server. Please try again later.'
            ], 500);
        }
    }
    public function activities()
    {
        $activities = Send::with(['template', 'destinatiare'])
                        ->orderBy('created_at', 'desc')
                        ->get();
        
        $lastActivity = Send::with(['template', 'destinatiare'])
                        ->latest()
                        ->first();
        
        return response()->json([
            'all_activities' => $activities,
            'last_activity' => $lastActivity
        ], 200);
    }
}