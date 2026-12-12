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

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    session_start();

    if (empty($_SESSION['uzytkownik'])) {
        odpowiedz(401, ['blad' => 'Brak autoryzacji.']);
    }

    if (!str_starts_with($_SERVER['CONTENT_TYPE'] ?? '', 'application/json')) {
        odpowiedz(415, ['blad' => 'Wymagany format JSON.']);
    }

    $dane = json_decode(file_get_contents('php://input'), true);

    if (!is_array($dane)) {
        odpowiedz(400, ['blad' => 'Nieprawidłowe dane.']);
    }

    $nazwa = trim($dane['nazwa'] ?? '');
    $cena = filter_var($dane['cena'] ?? '', FILTER_VALIDATE_INT);

    if ($nazwa === '' || strlen($nazwa) > 100 || $cena === false || $cena < 1) {
        odpowiedz(400, ['blad' => 'Podaj poprawną nazwę i cenę usługi.']);
    }

    $z = $pdo->prepare(
        'INSERT INTO uslugi (nazwa, cena) VALUES (:nazwa, :cena)'
    );

    $z->execute([
        'nazwa' => $nazwa,
        'cena' => $cena
    ]);

    odpowiedz(201, [
        'id' => (int) $pdo->lastInsertId(),
        'nazwa' => $nazwa,
        'cena' => $cena
    ]);
}

if ($_SERVER['REQUEST_METHOD'] === 'DELETE') {
    session_start();

    if (empty($_SESSION['uzytkownik'])) {
        odpowiedz(401, ['blad' => 'Brak autoryzacji.']);
    }

    $id = filter_var($_GET['id'] ?? '', FILTER_VALIDATE_INT);

    if ($id === false || $id < 1) {
        odpowiedz(400, ['blad' => 'Nieprawidłowe ID usługi.']);
    }

    $z = $pdo->prepare('DELETE FROM uslugi WHERE id = :id');
    $z->execute(['id' => $id]);

    http_response_code(204);
    exit;
}

odpowiedz(405, ['blad' => 'Metoda niedozwolona.']);