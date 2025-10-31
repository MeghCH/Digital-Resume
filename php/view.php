<?php
require_once __DIR__ . '/config.php';

$userId = isset($_GET['user_id']) ? (int)$_GET['user_id'] : 0;
if ($userId <= 0) {
  http_response_code(400);
  echo 'Missing or invalid user_id';
  exit;
}

$pdo = get_pdo(); 


$stmt = $pdo->prepare('SELECT id, lastname, firstname, email, phone, picture FROM users WHERE id = :id');
$stmt->execute([':id' => $userId]);
$owner = $stmt->fetch(PDO::FETCH_ASSOC);
if (!$owner) {
  http_response_code(404);
  echo 'Users not found';
  exit;
}


$xp = $pdo->prepare('
  SELECT id, name, description, startdate, enddate
  FROM experiences
  WHERE user_id = :id
  ORDER BY startdate DESC, id DESC
');
$xp->execute([':id' => $userId]);
$experiences = $xp->fetchAll(PDO::FETCH_ASSOC);


$ed = $pdo->prepare('
  SELECT id, name, description, startdate, enddate
  FROM educations
  WHERE user_id = :id
  ORDER BY enddate DESC, startdate DESC, id DESC
');
$ed->execute([':id' => $userId]);
$educations = $ed->fetchAll(PDO::FETCH_ASSOC);


$sk = $pdo->prepare('
  SELECT id, name, level
  FROM skills
  WHERE user_id = :id
  ORDER BY name ASC
');
$sk->execute([':id' => $userId]);
$skills = $sk->fetchAll(PDO::FETCH_ASSOC);

// Helper d’échappement
function e($v){ return htmlspecialchars((string)$v, ENT_QUOTES, 'UTF-8'); }