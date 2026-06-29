<?php

namespace App\Http\Controllers;

use App\Models\Destinatiare;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Maatwebsite\Excel\Facades\Excel;
use Carbon\Carbon;

class DestinatiareController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $destinatiare = Destinatiare::all();
        return response()->json([
            'destinatiares' => $destinatiare
        ], 200);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        try {
            $validatedData = $request->validate([
                'name' => 'required|max:255',
                'email' => 'required|email:rfc,dns|unique:destinatiares,email|max:255'
            ], [
                'email.email' => 'The email address is not valid.',
                'email.unique' => 'This email address is already in use.'
            ]);

            $destinatiare = Destinatiare::create($validatedData);
            
            return response()->json([
                'destinataire' => $destinatiare,
                'message' => 'Recipient created successfully.'
            ], 200);

        } catch (ValidationException $e) {
            return response()->json([
                'errors' => $e->errors(),
                'message' => 'Validation error.'
            ], 422);
        }
    }
    public function importFromExcel(Request $request)
    {
        try {
            $request->validate([
                'excel_file' => 'required|file|mimes:csv,txt,xlsx,xls'
            ], [
                'excel_file.required' => 'A file is required.',
                'excel_file.mimes' => 'The file must be of type csv, txt, xlsx or xls.'
            ]);

            $file = $request->file('excel_file');
            $extension = $file->getClientOriginalExtension();
            
            $imported = 0;
            $errors = [];
            $destinatiares = [];

            // Traitement pour les fichiers CSV
            if (in_array($extension, ['csv', 'txt'])) {
                $handle = fopen($file->getPathname(), 'r');
                
                // Lire la première ligne pour vérifier si c'est un en-tête
                $firstLine = fgetcsv($handle);
                $hasHeaders = false;
                
                // Vérifier si la première ligne contient des en-têtes
                if (is_array($firstLine)) {
                    foreach ($firstLine as $cell) {
                        if (is_string($cell) && preg_match('/name|nom|email|mail/i', $cell)) {
                            $hasHeaders = true;
                            break;
                        }
                    }
                    
                    // Si pas d'en-têtes, remettre le pointeur au début
                    if (!$hasHeaders) {
                        rewind($handle);
                    }
                }
                
                $line = 0;

                while (($data = fgetcsv($handle)) !== false) {
                    $line++;
                    
                    // Skip les lignes vides
                    if (empty(array_filter($data))) {
                        continue;
                    }

                    try {
                        // Nettoyer les données
                        $name = trim($data[0] ?? '');
                        $email = trim($data[1] ?? '');
                        
                        // Validation des données
                        $validatedData = validator([
                            'name' => $name,
                            'email' => $email
                        ], [
                            'name' => 'required|max:255',
                            'email' => 'required|email:rfc,dns|unique:destinatiares,email|max:255'
                        ], [
                            'name.required' => 'The name field is required at line '.$line.'.',
                            'email.required' => 'The email field is required at line '.$line.'.',
                            'email.email' => 'The email address is not valid at line '.$line.'.',
                            'email.unique' => 'This email address is already in use at line '.$line.'.'
                        ])->validate();
                        
                        $destinataire = Destinatiare::create($validatedData);
                        $destinatiares[] = $destinataire;
                        $imported++;

                    } catch (\Exception $e) {
                        $errors[] = [
                            'line' => $line,
                            'error' => $e->getMessage(),
                            'data' => $data
                        ];
                    }
                }

                fclose($handle);

            } else {
                // Traitement pour les fichiers Excel (xlsx, xls)
                $data = Excel::toArray([], $file)[0];
                
                // Détection des en-têtes
                if (isset($data[0])) {
                    $firstRow = $data[0];
                    $hasHeaders = false;
                    
                    foreach ($firstRow as $cell) {
                        if (is_string($cell) && preg_match('/name|nom|email|mail/i', $cell)) {
                            $hasHeaders = true;
                            break;
                        }
                    }
                    
                    if ($hasHeaders) {
                        array_shift($data);
                    }
                }

                $line = 0;

                foreach ($data as $row) {
                    $line++;
                    
                    try {
                        $name = trim($row[0] ?? '');
                        $email = trim($row[1] ?? '');
                        
                        $validatedData = validator([
                            'name' => $name,
                            'email' => $email
                        ], [
                            'name' => 'required|max:255',
                            'email' => 'required|email:rfc,dns|unique:destinatiares,email|max:255'
                        ], [
                            'email.email' => 'The email address is not valid at line '.$line.'.',
                            'email.unique' => 'This email address is already in use at line '.$line.'.'
                        ])->validate();
                        
                        $destinataire = Destinatiare::create($validatedData);
                        $destinatiares[] = $destinataire;
                        $imported++;

                    } catch (\Exception $e) {
                        $errors[] = [
                            'line' => $line,
                            'error' => $e->getMessage(),
                            'data' => $row
                        ];
                    }
                }
            }

            return response()->json([
                'success' => $imported,
                'failed' => count($errors),
                'destinatiares' => $destinatiares,
                'errors' => $errors,
                'message' => sprintf(
                    'Import completed. %d successful, %d errors.', 
                    $imported, 
                    count($errors)
                )
            ], 200);

        } catch(\Exception $e) {
            return response()->json([
                'error' => $e->getMessage(),
                'message' => 'An error occurred during import.'
            ], 500);
        }
    }

    /**
     * Display the specified resource.
     */
    public function show($destinatiare)
    {
        
        $find = Destinatiare::find($destinatiare);
        if ($find) {
            return response()->json([
                'destinataire' => $find
            ], 200);
        }
        return response()->json([
            'erreur'=>'not found !'
        ], 401);
    
        
    }
    
    public function update(Request $request, $destinatiare)
    {
        try {
            $validationRules = [
                'name' => 'required|max:255',
                'email' => 'required|email:rfc,dns|max:255'
            ];
            $find = Destinatiare::find($destinatiare);
            // Add unique rule only if email is different from original
            if ($request->email !== $find->email) {
                $validationRules['email'] .= '|unique:destinatiares,email';
            }

            $validatedData = $request->validate($validationRules, [
                'email.email' => 'The email address is not valid.',
                'email.unique' => 'This email address is already in use by another recipient.',
            ]);

            $find->update($validatedData);
            
            return response()->json([
                'destinataire' => $find,
                'message' => 'Recipient updated successfully.'
            ], 200);

        } catch (ValidationException $e) {
            return response()->json([
                'errors' => $e->errors(),
                'message' => 'Validation error.'
            ], 422);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy($destinatiare)
    {
        $find = Destinatiare::find($destinatiare);
        if ($find) {
            $find->delete();
            return response()->json([
                'message' => 'Recipient deleted successfully.'
            ], 200);
        }
        return response()->json([
            'erreur'=>'not found !'
        ], 401);
    
    }
}