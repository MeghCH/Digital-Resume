<?php
require_once __DIR__ . '/../config.php';
header('Content-Type: application/json; charset=utf-8');

try {
    $input = json_decode(file_get_contents('php://input'), true);

    if (!is_array($input)
        || !isset($input['user_id'], $input['name'], $input['description'], $input['startdate'], $input['enddate'])) {
        http_response_code(400);
        echo json_encode(['error' => 'Missing fields']);
        exit;
    }

    $pdo = get_pdo();
    $stmt = $pdo->prepare('
        INSERT INTO experiences (user_id, name, description, startdate, enddate)
        VALUES (:user_id, :name, :description, :startdate, :enddate)
    ');

    $stmt->execute([
        'user_id'   => (int)$input['user_id'],
        'name'       => $input['name'],
        'description'=> $input['description'] ?? null,
        'startdate'  => $input['startdate'],
        'enddate'    => $input['enddate'] ?? null,
    ]);

    echo json_encode(['ok' => true, 'id' => $pdo->lastInsertId()], JSON_UNESCAPED_UNICODE);

} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Server error']);
}