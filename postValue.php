<?php
    if($_SERVER["REQUEST_METHOD"] == "POST" && isset($_POST["type"]) && isset($_POST["score"])){
        $qtype = $_POST["type"];
        $score = $_POST["score"];
        echo "Received variable: " . $qtype . ", " . $score;
    } else {
        echo "No data received";
    }
    
    $dbFile = __DIR__ . '/db/scores.db';
    try {
        $pdo = new PDO('sqlite:' . $dbFile);
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::
        ERRMODE_EXCEPTION);
    } catch (Exception $e) {
        echo $e->getMessage();
        exit;
    }

    $upsertSQL = <<<SQL
    INSERT INTO scores (qtype, points)
    VALUES (:qtype, :points)
    ;
    SQL;
    $stmt = $pdo->prepare($upsertSQL);
    try {
        $stmt->execute([':qtype' => $qtype, ':points' => $score]);
    } catch (Exception $e) { }
    
?>
