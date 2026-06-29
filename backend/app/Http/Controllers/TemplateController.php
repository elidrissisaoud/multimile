<?php

namespace App\Http\Controllers;

use App\Models\Template;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class TemplateController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return Template::all();
    }

    

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        try {
                $champs = $request->validate([
                    'subject'=>'required|max:255',
                    'body'=>'required|string'
                ]);
            $template = Template::create($champs);
            return response()->json([
                'template' => $template
            ],200);

        } catch (ValidationException $e) {
            return response()->json([
                'errors' => $e->errors(),
            ],422);
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(Template $template)
    {
        return response()->json([
            "template"=>$template
        ], 200);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Template $template)
    {
        try {
                $champs = $request->validate([
                    'subject'=>'required|max:255',
                    'body'=>'required|string'
                ]);
            $template->update($champs);
            return response()->json([
                'message' => "change with succes !"
            ],200);

        } catch (ValidationException $e) {
            return response()->json([
                'errors' => $e->errors(),
            ],422);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Template $template)
    {
        try {
            $template->delete();
            return response()->json([
                'message'=>'succes !'
            ], 200);
        } catch (\Throwable $th) {
            return response()->json([
                'error'=>'not exist !'
            ], 401);
        }
    }
}
