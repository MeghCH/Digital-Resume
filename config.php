<?php

declare(strict_types=1);

define('DB_PATH', '/home/seyf/Bureau/B-WEB-100-STG-1-1-firstwebsite-4/database/resume.db');

function get_pdo(): PDO {
  $path = getenv('SQLITE_PATH') ?: DB_PATH;
  $pdo = new PDO('sqlite:' . $path, null, null, [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,

  ]);

  $pdo->exec('PRAGMA foreign_keys = ON');
  $pdo->exec('PRAGMA journal_mode = WAL');
  $pdo->exec('PRAGMA synchronous = NORMAL');
  $pdo->exec('PRAGMA busy_timeout = 5000'); // 5s
  return $pdo;
}
