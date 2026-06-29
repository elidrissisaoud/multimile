<?php

namespace App\Services;

use App\Mail\TemplateMail;
use App\Models\Template;
use Illuminate\Support\Facades\Mail;

class EmailService
{
    /**
     * Envoie un email basé sur un template de la base de données
     *
     * @param int $templateId ID du template à utiliser
     * @param string $recipientEmail Adresse email du destinataire
     * @param array $data Données pour remplacer dans le template
     * @return bool
     * @throws \Illuminate\Database\Eloquent\ModelNotFoundException
     */
    public function sendEmailFromTemplate(int $templateId, string $recipientEmail, array $data = []): bool
    {
        // Récupérer le template par son ID
        $template = Template::findOrFail($templateId);
        
        // Remplacer les variables dans le sujet et le corps
        $subject = $this->replaceVariables($template->subject, $data);
        $body = $this->replaceVariables($template->body, $data);
        
        // Envoyer l'email
        Mail::to($recipientEmail)->send(new TemplateMail($subject, $body));
        
        return true;
    }
    
    /**
     * Remplace les variables dans le contenu
     *
     * @param string $content
     * @param array $data
     * @return string
     */
    protected function replaceVariables(string $content, array $data): string
    {
        foreach ($data as $key => $value) {
            // Format des variables: {{nom_variable}}
            $placeholder = "{{" . $key . "}}";
            $content = str_replace($placeholder, $value, $content);
        }
        
        return $content;
    }
}