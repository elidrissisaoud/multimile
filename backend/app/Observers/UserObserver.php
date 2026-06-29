<?php

namespace App\Observers;

use App\Models\User;
use Carbon\Carbon;

class UserObserver
{
    /*public function retrieved(User $user)
    {
        // Vérifier si nous devons réinitialiser le compteur quotidien
        if ($this->shouldResetDailyCount($user)) {
            $user->dailysends = 0;
            $user->last_update = now();
            $user->saveQuietly(); // Sauvegarde sans déclencher à nouveau l'Observer
        }
    }*/

    /*public function updated(User $user): void
    {
        if ($user->last_update === null) {
            $user->last_update = now();
        }
        if (now()->diffInHours($user->last_update) >= 24) {
            $user->dailysends = 0;
            $user->last_update = now();
        }else{
            null;
        }
    }*/

    /*protected function shouldResetDailyCount(User $user): bool
    {
        // Si last_update n'existe pas ou si plus de 24h se sont écoulées
        return !$user->last_update || now()->diffInHours($user->last_update) >= 24;
    }*/
}