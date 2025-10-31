<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';
header('Content-Type: application/json; charset=utf-8');

try {
  $input = json_decode(file_get_contents('php://input'), true);

  if (!is_array($input)) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid JSON body']);
    exit;
  }
 
  $user_id    = isset($input['user_id']) ? (int)$input['user_id'] : 0;
  $name       = isset($input['name']) ? trim((string)$input['name']) : '';
  $description= isset($input['description']) ? trim((string)$input['description']) : null;
  $startdate  = isset($input['startdate']) ? trim((string)$input['startdate']) : '';
  $enddate    = array_key_exists('enddate', $input) ? ( ($input['enddate'] !== null) ? trim((string)$input['enddate']) : null ) : null;

  
  $dateRe = '/^\d{4}-\d{2}-\d{2}$/';
  if ($user_id <= 0 || $name === '' || !preg_match($dateRe, $startdate)) {
    http_response_code(400);
    echo json_encode(['error' => 'Missing or invalid fields']);
    exit;
  }
  if ($enddate !== null && !preg_match($dateRe, $enddate)) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid enddate format']);
    exit;
  }
  if ($enddate !== null && $enddate < $startdate) {
    http_response_code(400);
    echo json_encode(['error' => 'enddate must be >= startdate']);
    exit;
  }

  $pdo = get_pdo();
  $stmt = $pdo->prepare('
    INSERT INTO experiences (user_id, name, description, startdate, enddate)
    VALUES (:user_id, :name, :description, :startdate, :enddate)
  ');
  $stmt->execute([
    ':user_id'     => $user_id,
    ':name'        => $name,
    ':description' => $description,
    ':startdate'   => $startdate,
    ':enddate'     => $enddate,
  ]);

  echo json_encode(['ok' => true, 'id' => (int)$pdo->lastInsertId()], JSON_UNESCAPED_UNICODE);
} catch (Throwable $e) {
  http_response_code(500);
  echo json_encode(['error' => 'Server error']);
}
