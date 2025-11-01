<?php
declare(strict_types=1);
require_once __DIR__ . '/config.php';
ini_set('display_errors', '1');
error_reporting(E_ALL);

function e($v) { return htmlspecialchars((string)$v, ENT_QUOTES, 'UTF-8'); }

$userId = isset($_GET['user_id']) ? (int)$_GET['user_id'] : 0;
if ($userId <= 0) {
  http_response_code(400);
  echo "<h1>Error: user_id missing or invalid.</h1>";
  exit;
}

$pdo = get_pdo();
$stmt = $pdo->prepare('SELECT id, firstname, lastname, email, phone, picture FROM users WHERE id = :id');
$stmt->execute([':id' => $userId]);
$owner = $stmt->fetch(PDO::FETCH_ASSOC);

if (!$owner) {
  http_response_code(404);
  echo "<h1>User not found.</h1>";
  exit;
}


echo '<script>window.__EDIT_MODE__ = true;</script>';

include __DIR__ . '/main.html';




