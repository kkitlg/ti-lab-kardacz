<?php
require 'baza.php';

header('Content-Type: application/json; charset=utf-8');

function odpowiedz(int $kod, array $dane): void {
    http_response_code($kod);
    echo json_encode($dane, JSON_UNESCAPED_UNICODE);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $max = $_GET['max'] ?? '';

    if ($max !== '' && is_numeric($max)) {
        $z = $pdo->prepare(
            'SELECT id, nazwa, cena FROM uslugi
             WHERE cena <= :max
             ORDER BY cena'
        );

        $z->execute(['max' => $max]);
        $uslugi = $z->fetchAll();
    } else {
        $uslugi = $pdo->query(
            'SELECT id, nazwa, cena FROM uslugi ORDER BY cena'
        )->fetchAll();
    }

    odpowiedz(200, $uslugi);
}

odpowiedz(405, ['blad' => 'Metoda niedozwolona.']);