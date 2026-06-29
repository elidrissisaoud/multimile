<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Models\Destinatiare;
use App\Models\Template;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Send extends Model
{
    use HasFactory;
    protected $fillable = [
        'template_id',
        'destinatiare_id'
    ];

    public function destinatiare(){
        return $this->belongsTo(Destinatiare::class, 'destinatiare_id');
    }
    public function template(){
        return $this->belongsTo(Template::class,'template_id');
    }
}
