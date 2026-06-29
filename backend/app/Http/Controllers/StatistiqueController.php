<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Send;
use App\Models\Template;
use App\Models\Destinatiare;
use Laravel\Sanctum\PersonalAccessToken;

class StatistiqueController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function count(Request $request)
    {
        $token = PersonalAccessToken::findToken($request->bearerToken());
        $user = $token->tokenable;
        $sends = Send::count();
        $sends = $user->totalsends;
        //$daily = Send::whereBetween('created_at', [now()->subHours(24), now()])->count();
        $daily = $user->dailysends;
        $template = Template::count();
        $destinataires = Destinatiare::count();
        $dailyLimit = env('DAILY_LIMIT');
        $rate = $daily / $dailyLimit;

        return response()->json([
            'sends' => $sends,
            'templates' => $template,
            'destinataires' => $destinataires,
            'daily' => $daily,
            'rate' => $rate,
            'daily_limit' => $dailyLimit
        ], 200);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        //
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(string $id)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        //
    }
}
