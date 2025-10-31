<?php
require_once __DIR__ . '/config.php';

try {
    $pdo = get_pdo();
    echo "Connexion SQLite réussie !";
} catch (PDOException $e) {
    echo "Erreur : " . $e->getMessage();
}