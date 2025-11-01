<?php
declare(strict_types=1);
require_once __DIR__ . '/config.php';
header('Content-Type: application/json; charset=utf-8');

try {
  $in = json_decode(file_get_contents('php://input'), true);
  if (!is_array($in)) { http_response_code(400); echo json_encode(['error'=>'Invalid JSON']); exit; }

  $id          = (int)($in['id'] ?? 0);
  $user_id     = (int)($in['user_id'] ?? 0);
  $name        = trim((string)($in['name'] ?? ''));
  $description = isset($in['description']) ? trim((string)$in['description']) : null;
  $startdate   = trim((string)($in['startdate'] ?? ''));
  $enddate     = array_key_exists('enddate', $in) ? (($in['enddate'] !== null) ? trim((string)$in['enddate']) : null) : null;

  $re = '/^\d{4}-\d{2}-\d{2}$/';
  if ($id<=0 || $user_id<=0 || $name==='' || !preg_match($re,$startdate)) {
    http_response_code(400); echo json_encode(['error'=>'Missing or invalid fields']); exit;
  }
  if ($enddate !== null && !preg_match($re, $enddate)) {
    http_response_code(400); echo json_encode(['error'=>'Invalid enddate format']); exit;
  }
  if ($enddate !== null && $enddate < $startdate) {
    http_response_code(400); echo json_encode(['error'=>'enddate must be >= startdate']); exit;
  }

  $pdo = get_pdo();
  $stmt = $pdo->prepare('
    UPDATE educations
       SET name=:name, description=:description, startdate=:startdate, enddate=:enddate
     WHERE id=:id AND user_id=:user_id
  ');
  $stmt->execute([
    ':id'          => $id,
    ':user_id'     => $user_id,
    ':name'        => $name,
    ':description' => $description,
    ':startdate'   => $startdate,
    ':enddate'     => $enddate,
  ]);

  if ($stmt->rowCount() === 0) { http_response_code(404); echo json_encode(['error'=>'Education not found']); exit; }

  echo json_encode(['ok'=>true]);
} catch (Throwable $e) {
  http_response_code(500); echo json_encode(['error'=>'Server error']);
}
