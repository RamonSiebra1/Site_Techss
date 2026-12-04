<?php
/* ==========================================================
   TECHSS — envio do formulário de contato (Locaweb)
   Ajuste os dois e-mails abaixo se necessário.
   Na Locaweb o remetente (FROM) precisa ser um e-mail
   existente do próprio domínio techss.com.br.
   ========================================================== */
$DESTINO   = 'comercial@techss.com.br';
$REMETENTE = 'comercial@techss.com.br';

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false]);
    exit;
}

/* honeypot anti-spam: robôs preenchem o campo escondido */
if (!empty($_POST['website'])) {
    echo json_encode(['ok' => true]);
    exit;
}

function campo($k, $max = 300) {
    $v = isset($_POST[$k]) ? trim((string) $_POST[$k]) : '';
    $v = str_replace(["\r", "\n", "%0a", "%0d"], ' ', $v);
    return mb_substr(strip_tags($v), 0, $max);
}

$nome     = campo('nome', 120);
$empresa  = campo('empresa', 160);
$email    = campo('email', 160);
$telefone = campo('telefone', 40);
$area     = campo('area', 60);
$lang     = campo('lang', 5);
$mensagem = isset($_POST['mensagem']) ? mb_substr(strip_tags(trim((string) $_POST['mensagem'])), 0, 5000) : '';

if ($nome === '' || $mensagem === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(422);
    echo json_encode(['ok' => false, 'erro' => 'campos']);
    exit;
}

$assunto = '=?UTF-8?B?' . base64_encode('Site TECHSS — Contato: ' . $area . ' — ' . $nome) . '?=';

$corpo  = "Nova mensagem pelo site techss.com.br\n";
$corpo .= "----------------------------------------\n";
$corpo .= "Nome: {$nome}\n";
$corpo .= "Empresa: {$empresa}\n";
$corpo .= "E-mail: {$email}\n";
$corpo .= "Telefone: {$telefone}\n";
$corpo .= "Área de interesse: {$area}\n";
$corpo .= "Idioma do site: " . strtoupper($lang ?: 'pt') . "\n";
$corpo .= "----------------------------------------\n\n";
$corpo .= $mensagem . "\n";

$headers  = "From: Site TECHSS <{$REMETENTE}>\r\n";
$headers .= "Reply-To: {$nome} <{$email}>\r\n";
$headers .= "MIME-Version: 1.0\r\n";
$headers .= "Content-Type: text/plain; charset=UTF-8\r\n";
$headers .= "Content-Transfer-Encoding: 8bit\r\n";

$enviado = @mail($DESTINO, $assunto, $corpo, $headers, '-f' . $REMETENTE);

echo json_encode(['ok' => (bool) $enviado]);
