<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use App\Models\Send;

class Template extends Model
{
    use HasFactory;
    protected $fillable = [
        'subject',
        'body'
    ];

    public function sends()
    {
        return $this->hasMany(Send::class);
    }
}
