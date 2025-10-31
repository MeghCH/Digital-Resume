<?php
ini_set('display_errors', 1);
error_reporting(E_ALL);

require_once __DIR__ . '/../config.php';
header('Content-Type: application/json; charset=utf-8');


try {
$userId = isset($_GET['user_id']) ? (int)$_GET['user_id'] : 0;
if ($userId <= 0) {
http_response_code(400);
echo json_encode(['error' => 'Missing or invalid user_id']);
exit;
}


$pdo = get_pdo();



$stmt = $pdo->prepare('SELECT id, name, title, email, summary FROM resume WHERE id = :id');
$stmt->execute([':id' => $userId]);
$owner = $stmt->fetch();
if (!$owner) {
http_response_code(404);
echo json_encode(['error' => 'Resume not found']);
exit;
}



$xp = $pdo->prepare('SELECT id, company, role, start_date, end_date, description
FROM experiences WHERE resume_id = :id ORDER BY start_date DESC, id DESC');
$xp->execute([':id' => $userId]);
$experiences = $xp->fetchAll();



$ed = $pdo->prepare('SELECT id, school, degree, start_year, end_year, description
FROM educations WHERE resume_id = :id ORDER BY end_year DESC, start_year DESC, id DESC');
$ed->execute([':id' => $userId]);
$educations = $ed->fetchAll();



$sk = $pdo->prepare('SELECT id, label, level FROM skills WHERE resume_id = :id ORDER BY label ASC');
$sk->execute([':id' => $userId]);
$skills = $sk->fetchAll();


echo json_encode([
'users' => $users,
'experiences' => $experiences,
'educations' => $educations,
'skills' => $skills,
], JSON_UNESCAPED_UNICODE);
} catch (Throwable $e) {
  http_response_code(500);
  echo json_encode(['error' => $e->getMessage()]);
}