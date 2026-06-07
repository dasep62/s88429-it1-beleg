<!doctype html>
<html lang="de">
<head>
    <title>MVP</title>
    <link rel="manifest" href="manifest.webmanifest">
    <link rel="icon" sizes="128x128" href="bilder/icon128.png"/>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
    <meta name="mobile-web-app-capable" content="yes"/>
    <meta name="ROBOTS" content="INDEX, FOLLOW"/>

    <link rel="stylesheet" href="mvp.css" type="text/css"/>
    <link rel="stylesheet" href="scripts/katex/katex.css" type="text/css"/>

    <script src="scripts/katex/katex.min.js" type="text/javascript" defer></script>
    <script src="scripts/katex/contrib/auto-render.min.js" type="text/javascript" defer></script>
    <script src="scripts/abcjs/abcjs-basic-min.js" type="text/javascript" defer></script>

    <script src="mvp.js" type="text/javascript" defer></script>
    
    <script>
    document.addEventListener("DOMContentLoaded", function() {
        renderMathInElement(
            document.body,
            {
                delimiters: [
                    {left: "$$", right: "$$", display: true},
                    {left: "\\[", right: "\\]", display: true},
                    {left: "$", right: "$", display: false},
                    {left: "\\(", right: "\\)", display: false}
                ]
            }
        );
    });
    </script>

    <noscript>
        Sie haben JavaScript deaktiviert. Diese Seite benötigt zwingend JavaScript.
    </noscript>
</head>

<body>
    
    <header>Quizzes</header>
    <nav>
        <p>Navigation </p>
        <ul id="navi">
            <li><a href="mvp.php" title="Zurück zur Startseite">Home</a></li> <!--basically reloads page-->
        </ul>
    </nav>
    <main>

    </main>
    <footer>2026</footer>
    <!--
    1. Here was place for php script, but i couldnt even open db file..    
    2. Decided to use web storage... i cant use web storage to get 2 (Aufgabestellung), back to php.
    3. Needed to give guest permissions for folder with db file .-.
    -->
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
        // ‑HeredocSyntax
        $createTableSQL = <<<SQL
        CREATE TABLE IF NOT EXISTS scores (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        qtype TEXT NOT NULL,
        points INTEGER NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );
        SQL;

        $pdo->exec($createTableSQL);
    ?>
</body>
</html>
