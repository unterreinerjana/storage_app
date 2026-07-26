# Web-App zur privaten Lager- und Kartonverwaltung

## Ziel der Anwendung

Die Web-App soll dabei helfen, zu Hause eingelagerte Gegenstände schnell wiederzufinden. Sie soll übersichtlich speichern, welche Gegenstände sich aktuell in welchem Karton oder Lagerort befinden.

Jeder Karton erhält eine eindeutige ID und einen QR-Code. Durch das Scannen des QR-Codes soll der Inhalt eines Kartons direkt angezeigt und bearbeitet werden können.

## Lagerorte und Kartons

Für jeden Karton beziehungsweise Lagerort sollen folgende Angaben gespeichert werden können:

* eindeutige ID
* Bezeichnung des Kartons
* Raum, in dem sich der Karton befindet
* optional eine genauere Position, zum Beispiel „Keller, Regal links, Fach 2“
* aktuell enthaltene Gegenstände
* früher enthaltene, inzwischen entnommene Gegenstände

Die eindeutige ID soll sich aus dem Raum und einer fortlaufenden Nummer zusammensetzen, zum Beispiel:

`KELLER-001`

Der QR-Code enthält ausschließlich diese eindeutige ID. Falls ein QR-Code beschädigt wird, kann er anhand der ID erneut erstellt und ausgedruckt werden.

Die Kartons sollen nach Raum gefiltert werden können. Für jeden Raum soll eine Übersicht aller dort gelagerten Kartons angezeigt werden.

## QR-Codes

Die Web-App soll QR-Codes sowohl erstellen als auch über die Kamera eines Smartphones oder Computers lesen können.

Beim Erstellen eines neuen Kartons wird automatisch eine eindeutige ID vergeben und ein passender QR-Code generiert. Der QR-Code soll heruntergeladen und ausgedruckt werden können.

Nach dem Scannen eines QR-Codes wird direkt der zugehörige Karton geöffnet.

## Gegenstände einlagern

Nach dem Scannen eines Kartons kann über eine Plus-Schaltfläche ein Gegenstand hinzugefügt werden.

Dabei sollen mindestens folgende Angaben möglich sein:

* Name des Gegenstands
* Anzahl
* Kategorie
* optional eine kurze Beschreibung oder Notiz

Beispiele für Kategorien sind:

* Camping
* Gleitschirmfliegen
* Werkzeug
* Kleidung
* Küche
* Dokumente

Eigene Kategorien sollen jederzeit angelegt, bearbeitet und gelöscht werden können.

## Gegenstände entnehmen

Über eine Minus-Schaltfläche kann ein Gegenstand vollständig oder teilweise aus einem Karton entnommen werden.

Wird nur ein Teil der vorhandenen Menge entnommen, wird die Menge im Karton entsprechend reduziert.

Wird ein Gegenstand vollständig entnommen, erscheint er anschließend in einer Liste der früher in diesem Karton enthaltenen Gegenstände. Dadurch bleibt nachvollziehbar, was einmal in dem Karton gelagert war.

## Gegenstände umlagern

Beim Einlagern eines neuen Gegenstands soll die App prüfen, ob ein gleich oder ähnlich benannter Gegenstand früher aus einem anderen Karton entnommen wurde.

In diesem Fall wird der bestehende Name vorgeschlagen. Bestätigt der Nutzer, dass es sich um denselben Gegenstand handelt, wird dieser aus der Liste der entnommenen Gegenstände des alten Kartons entfernt und dem neuen Karton hinzugefügt.

Dadurch kann ein Gegenstand zwischen verschiedenen Kartons verschoben werden, ohne dass unnötige doppelte Einträge entstehen.

Alternativ soll es eine direkte Funktion „In anderen Karton verschieben“ geben. Dabei wird zuerst der Gegenstand ausgewählt und anschließend der QR-Code des neuen Kartons gescannt.

## Suche

Über eine zentrale Suche sollen Gegenstände anhand ihres Namens gefunden werden können.

Die Suchergebnisse sollen anzeigen:

* Name des Gegenstands
* vorhandene Anzahl
* Kategorie
* Karton
* Raum
* genauere Position des Kartons

Auch ähnliche Schreibweisen und Teile eines Namens sollen gefunden werden. Bei der Suche nach „Schlaf“ könnte beispielsweise auch „Schlafsack“ angezeigt werden.

Die Suche soll zusätzlich nach Kategorien, Räumen und Kartons gefiltert werden können.

## Unterschied zwischen Entnehmen und Löschen

Es soll zwei unterschiedliche Aktionen geben:

**Entnehmen:**
Der Gegenstand befindet sich nicht mehr im Karton, bleibt aber in dessen Verlauf sichtbar.

**Endgültig löschen:**
Der Gegenstand wird vollständig aus der Anwendung entfernt und erscheint anschließend auch nicht mehr als früher eingelagerter Gegenstand.

Vor dem endgültigen Löschen soll eine Sicherheitsabfrage angezeigt werden.

## Übersicht und Verlauf

Die App soll verschiedene Übersichten anbieten:

* alle Räume
* alle Kartons eines Raums
* Inhalt eines einzelnen Kartons
* alle aktuell eingelagerten Gegenstände
* alle derzeit entnommenen Gegenstände
* Gegenstände einer bestimmten Kategorie
* Verlauf eines Gegenstands
* Verlauf eines Kartons

Für jeden Karton soll nachvollziehbar sein:

* welcher Gegenstand hinzugefügt wurde
* welche Menge hinzugefügt wurde
* was entnommen wurde
* wann die Änderung erfolgt ist
* ob ein Gegenstand in einen anderen Karton verschoben wurde

## Technische Anforderungen

Die Anwendung soll als responsive Web-App umgesetzt werden und sowohl auf dem Smartphone als auch am Computer funktionieren.

Die App soll:

* ohne Installation im Browser nutzbar sein
* QR-Codes erstellen können
* QR-Codes über die Gerätekamera lesen können
* für die private Nutzung kostenlos betrieben werden können
* als Open-Source-Projekt auf GitHub gespeichert werden können
* möglichst über einen kostenlosen Dienst wie GitHub Pages betrieben werden können
* die Daten dauerhaft speichern
* einen Export und Import der Daten ermöglichen, damit keine Informationen verloren gehen

Da GitHub Pages selbst keine Datenbank bereitstellt, sollte die App entweder die Daten lokal im Browser speichern oder einen kostenlosen externen Datenbankdienst nutzen. Bei ausschließlich lokaler Speicherung sollte eine Export- und Backup-Funktion vorhanden sein.

## Wichtigster Anwendungsablauf

1. Raum anlegen.
2. Karton anlegen.
3. Eindeutige Karton-ID und QR-Code erstellen.
4. QR-Code ausdrucken und auf den Karton kleben.
5. QR-Code scannen.
6. Über Plus Gegenstände einlagern.
7. Über Minus Gegenstände entnehmen.
8. Über die Suche jederzeit herausfinden, welcher Gegenstand in welchem Karton und Raum liegt.

Das wichtigste Ziel der Anwendung ist eine möglichst schnelle und unkomplizierte Bedienung. Im Alltag soll es ausreichen, einen QR-Code zu scannen und anschließend über Plus oder Minus den Inhalt des Kartons zu aktualisieren.

Der Inhalt solll im Idealfall so geschützt sein, dass man einmal am Anfang ein Passwort eingeben muss, bevor man die App nutzen kann oder sieht, wo was liegt.
