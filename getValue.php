<?php
    $dbFile = __DIR__ . '/db/scores.db';
    try {
        $pdo = new PDO('sqlite:' . $dbFile);
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::
        ERRMODE_EXCEPTION);
    } catch (Exception $e) {
        echo $e->getMessage();
        exit;
    }

    // Top1 nach Punkten, absteigend sortiert
    $qtype = $_GET['type'];

    $stmt = $pdo->prepare('SELECT points, created_at FROM scores WHERE qtype = :qtype
    ORDER BY points DESC, created_at ASC LIMIT 1');
    $stmt->bindValue(':qtype', $qtype);
    
    try{
        $stmt->execute();
    } catch (Exception $e) {
        echo $e->getMessage();
    }
    $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode(['hiScore' => $rows]);
?>