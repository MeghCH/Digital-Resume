<?php
declare(strict_types=1);
require_once __DIR__ . '/config.php';
header('Content-Type: application/json; charset=utf-8');

try {
  $in = json_decode(file_get_contents('php://input'), true);
  if (!is_array($in)) { http_response_code(400); echo json_encode(['error'=>'Invalid JSON']); exit; }

  $id = (int)($in['id'] ?? 0);
  $user_id = (int)($in['user_id'] ?? 0);
  if ($id<=0 || $user_id<=0) { http_response_code(400); echo json_encode(['error'=>'Missing or invalid id/user_id']); exit; }

  $pdo = get_pdo();
  $stmt = $pdo->prepare('DELETE FROM experiences WHERE id=:id AND user_id=:user_id');
  $stmt->execute([':id'=>$id, ':user_id'=>$user_id]);

  if ($stmt->rowCount() === 0) { http_response_code(404); echo json_encode(['error'=>'Experience not found']); exit; }

  echo json_encode(['ok'=>true]);
} catch (Throwable $e) {
  http_response_code(500); echo json_encode(['error'=>'Server error']);
}
