<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';
header('Content-Type: application/json; charset=utf-8');

try {
  $userId = isset($_GET['user_id']) ? (int)$_GET['user_id'] : 0;
  if ($userId <= 0) {
    http_response_code(400);
    echo json_encode(['error' => 'Missing or invalid user_id']);
    exit;
  }

  $pdo = get_pdo();

  $stmt = $pdo->prepare('SELECT id, lastname, firstname, email, phone, picture FROM users WHERE id = :id');
  $stmt->execute([':id' => $userId]);
  $owner = $stmt->fetch();
  if (!$owner) {
    http_response_code(404);
    echo json_encode(['error' => 'User not found']);
    exit;
  }

  $xp = $pdo->prepare('SELECT id, name, description, startdate, enddate FROM experiences WHERE user_id = :id ORDER BY startdate DESC, id DESC');
  $xp->execute([':id' => $userId]);
  $experiences = $xp->fetchAll();

  $ed = $pdo->prepare('SELECT id, name, description, startdate, enddate FROM educations WHERE user_id = :id ORDER BY enddate DESC, startdate DESC, id DESC');
  $ed->execute([':id' => $userId]);
  $educations = $ed->fetchAll();

  $sk = $pdo->prepare('SELECT id, name, level FROM skills WHERE user_id = :id ORDER BY name ASC');
  $sk->execute([':id' => $userId]);
  $skills = $sk->fetchAll();

  echo json_encode([
    'owner' => $owner,
    'experiences' => $experiences,
    'educations' => $educations,
    'skills' => $skills,
  ], JSON_UNESCAPED_UNICODE);
} catch (Throwable $e) {
  http_response_code(500);
  echo json_encode(['error' => 'Server error']);
}
