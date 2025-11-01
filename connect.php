<?php
require_once __DIR__ . '/config.php';

try {
  $pdo = get_pdo();
  echo 'Sqlite connection successful !';
} catch (PDOException $e) {
  echo 'Error : ' . $e->getMessage();
}
