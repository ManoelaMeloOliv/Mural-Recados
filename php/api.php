<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once 'Database.php';
require_once 'Recado.php';

function jsonResponse($data, $code = 200) {
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit();
}

function getRequestData() {
    $data = json_decode(file_get_contents('php://input'), true);
    return $data ?? [];
}

try {
    $database = new Database();
    $db = $database->getConnection();
    $recado = new Recado($db);
} catch (Exception $e) {
    jsonResponse(['success' => false, 'message' => 'Erro de conexão'], 500);
}

$action = $_GET['action'] ?? '';

switch ($action) {
    case 'create':
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            jsonResponse(['success' => false, 'message' => 'Método não permitido'], 405);
        }

        $data = getRequestData();
        
        if (!isset($data['titulo']) || !isset($data['mensagem'])) {
            jsonResponse(['success' => false, 'message' => 'Dados incompletos'], 400);
        }

        $result = $recado->create($data['titulo'], $data['mensagem']);
        jsonResponse($result, $result['success'] ? 201 : 400);
        break;

    case 'readAll':
        $messages = $recado->readAll();
        jsonResponse($messages);
        break;

    case 'readOne':
        if (!isset($_GET['id'])) {
            jsonResponse(['success' => false, 'message' => 'ID não fornecido'], 400);
        }

        $msg = $recado->readOne($_GET['id']);
        
        if ($msg) {
            jsonResponse($msg);
        } else {
            jsonResponse(['success' => false, 'message' => 'Não encontrado'], 404);
        }
        break;

    case 'update':
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            jsonResponse(['success' => false, 'message' => 'Método não permitido'], 405);
        }

        $data = getRequestData();
        
        if (!isset($data['id']) || !isset($data['titulo']) || !isset($data['mensagem'])) {
            jsonResponse(['success' => false, 'message' => 'Dados incompletos'], 400);
        }

        $result = $recado->update($data['id'], $data['titulo'], $data['mensagem']);
        jsonResponse($result, $result['success'] ? 200 : 400);
        break;

    case 'delete':
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            jsonResponse(['success' => false, 'message' => 'Método não permitido'], 405);
        }

        $data = getRequestData();
        
        if (!isset($data['id'])) {
            jsonResponse(['success' => false, 'message' => 'ID não fornecido'], 400);
        }

        $result = $recado->delete($data['id']);
        jsonResponse($result, $result['success'] ? 200 : 400);
        break;

    case 'toggleFavorite':
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            jsonResponse(['success' => false, 'message' => 'Método não permitido'], 405);
        }

        $data = getRequestData();
        
        if (!isset($data['id']) || !isset($data['status'])) {
            jsonResponse(['success' => false, 'message' => 'Dados incompletos'], 400);
        }

        $result = $recado->toggleFavorite($data['id'], $data['status']);
        jsonResponse($result, $result['success'] ? 200 : 400);
        break;

    default:
        jsonResponse(['success' => false, 'message' => 'Ação inválida'], 400);
        break;
}
?>