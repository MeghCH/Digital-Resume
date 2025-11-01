<?php
declare(strict_types=1);
require_once __DIR__ . '/config.php';
header('Content-Type: application/json; charset=utf-8');

try {
  $in = json_decode(file_get_contents('php://input'), true);
  if (!is_array($in)) { http_response_code(400); echo json_encode(['error'=>'Invalid JSON']); exit; }

  $id      = (int)($in['id'] ?? 0);
  $user_id = (int)($in['user_id'] ?? 0);
  $name    = trim((string)($in['name'] ?? ''));
  $level   = isset($in['level']) ? trim((string)$in['level']) : null;

  if ($id<=0 || $user_id<=0 || $name==='') {
    http_response_code(400); echo json_encode(['error'=>'Missing or invalid fields']); exit;
  }

  $pdo = get_pdo();
  $stmt = $pdo->prepare('UPDATE skills SET name=:name, level=:level WHERE id=:id AND user_id=:user_id');
  $stmt->execute([':id'=>$id, ':user_id'=>$user_id, ':name'=>$name, ':level'=>$level]);

  if ($stmt->rowCount() === 0) { http_response_code(404); echo json_encode(['error'=>'Skill not found']); exit; }

  echo json_encode(['ok'=>true]);
} catch (Throwable $e) {
  http_response_code(500); echo json_encode(['error'=>'Server error']);
}
