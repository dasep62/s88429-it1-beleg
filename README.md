Legen Sie eine Datei README.md an mit relevanten Informationen zum Beleg: erfüllte Aufgaben, eventuelle Probleme, genutzter Browser, …
* Olha Kochui, s88429, 62/041/24
* Link: https://github.com/dasep62/s88429-it1-beleg.git

Hauptseite: https://informatik.htw-dresden.de/~s88429/mvp.php

Erledigt:
* Lokale Textaufgaben mit zufälliger Reihenfolge von Aufgaben und Antworten und mit Progressbar.
* Benutzt zwei Bibliotheken für Mathe (KaTeX) und Musik (absjs) Anzeige.
* Statistik Anzeige am Ende
* Holung von Quizzes von dem externen Server, mit quiz ids aus dem quiz_id.json Datei.
* Speicherung von Score auf dem Server und die Anzeige von HiScore am Ende (Nur für lokale Aufgabe).
* Installierbare PWA mit offline Funktionalität.

Probleme:
* Nach den Änderungen an dem Server hold der Service Worker die neue Datei nicht. Man muss die lokal gespeicherte Datei löschen.
* Wenn der User offline ist und zur External Kategorie geht, wird nicht angezeigt, dass der User offline ist, und es wird versucht, die Quizzes zu holen.

Bemerkungen:
* Erste 3 Kategorien sind lokale Fragen, die letzte - holt aus dem Server.

Browser: Firefox 151.0.2 (PC), Chrome 148.0.7778.167 (Smartphone)
