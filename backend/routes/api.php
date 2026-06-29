<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Connection;
use App\Http\Controllers\TemplateController;
use App\Http\Controllers\DestinatiareController;
use App\Http\Controllers\SendController;
use App\Http\Controllers\StatistiqueController;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Support\Facades\RateLimiter;

RateLimiter::for('api', function (Request $request) {
    return Limit::perMinute(60)->by($request->user()?->id ?: $request->ip());
});

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [Connection::class, 'logout']);
    Route::get('/profile', [Connection::class, 'profile']);
    Route::resource('/destinataires', DestinatiareController::class);
    Route::resource('/templates', TemplateController::class);
    Route::post('/destinatairesbyexcel', [DestinatiareController::class,'importFromExcel']);
    Route::post('/send', [SendController::class,'send']);
    Route::get('/activities', [SendController::class,'activities']);
    Route::get('/count', [StatistiqueController::class,'count']);

});
Route::post('/login', [Connection::class, 'login'])
    ->withoutMiddleware(['throttle:api']);


