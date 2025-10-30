<?php
ini_set('display_errors', 1);
error_reporting(E_ALL);

require_once __DIR__ . '/config.php';

try {
    $pdo = new PDO('sqlite:' . $db); 
    echo 'Connected to the SQLite database successfully!';
} catch (PDOException $e) {
    echo $e->getMessage();
}
