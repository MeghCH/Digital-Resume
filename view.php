<?php
declare(strict_types=1);
ini_set('display_errors','1'); error_reporting(E_ALL);

require_once __DIR__ . '/config.php';

if (!function_exists('e')) {
  function e($v){ return htmlspecialchars((string)$v, ENT_QUOTES, 'UTF-8'); }
}

$userId = isset($_GET['user_id']) ? (int)$_GET['user_id'] : 0;
if ($userId <= 0) {
  if (($_GET['format'] ?? '') === 'json') {
    http_response_code(400);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['error'=>'Missing or invalid user_id']);
  } else {
    http_response_code(400);
    echo "<h1>Error: user_id missing or invalid.</h1>";
  }
  exit;
}

$pdo = get_pdo();

$stmt = $pdo->prepare('SELECT id, firstname, lastname, email, phone, picture FROM users WHERE id = :id');
$stmt->execute([':id'=>$userId]);
$owner = $stmt->fetch(PDO::FETCH_ASSOC);
if (!$owner) {
  if (($_GET['format'] ?? '') === 'json') {
    http_response_code(404);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['error'=>'User not found']);
  } else {
    http_response_code(404);
    echo "<h1>User not found.</h1>";
  }
  exit;
}

$xp = $pdo->prepare('SELECT id, name, description, startdate, enddate FROM experiences WHERE user_id = :id ORDER BY startdate DESC, id DESC');
$xp->execute([':id'=>$userId]);
$experiences = $xp->fetchAll(PDO::FETCH_ASSOC);

$ed = $pdo->prepare('SELECT id, name, description, startdate, enddate FROM educations WHERE user_id = :id ORDER BY enddate DESC, startdate DESC, id DESC');
$ed->execute([':id'=>$userId]);
$educations = $ed->fetchAll(PDO::FETCH_ASSOC);

$sk = $pdo->prepare('SELECT id, name, level FROM skills WHERE user_id = :id ORDER BY name ASC');
$sk->execute([':id'=>$userId]);
$skills = $sk->fetchAll(PDO::FETCH_ASSOC);

if (($_GET['format'] ?? '') === 'json') {
  header('Content-Type: application/json; charset=utf-8');
  header('Cache-Control: no-store, no-cache, must-revalidate');
  echo json_encode([
    'owner'       => $owner,
    'experiences' => $experiences,
    'educations'  => $educations,
    'skills'      => $skills,
  ], JSON_UNESCAPED_UNICODE);
  exit;
}

include __DIR__ . '/main.html';




