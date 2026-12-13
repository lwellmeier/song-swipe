# Playlist Cleaner

Persönliches Tool zum Aufräumen deiner Spotify-Playlists. Es besteht aus einer einzigen Datei (`index.html`), braucht keinen Server, kein npm und keinen Build.

## Funktionen

- **Swipe**: rechts = behalten, links = weg, hoch = später. Am Rechner geht das auch mit den Pfeiltasten, Leertaste zum Reinhören und Z für Rückgängig.
- **Reinhören**: Am Rechner spielt die Musik direkt im Browser (Web Playback SDK), am Handy über die Spotify-App. Nachdem du einmal ▶ gedrückt hast, startet jeder neue Song automatisch, standardmäßig ab Sekunde 30.
- **Ein Papierkorb für alle**: Was du aussortierst, wird zuerst in die private Playlist „🗑 Papierkorb“ kopiert und erst danach aus dem Original entfernt. Dort kannst du jeden Song wiederherstellen (an seiner alten Position) oder endgültig löschen.
- **Duplikate** in drei Stufen:
  - Exakte Kopie
  - Gleiche Aufnahme (gleicher ISRC-Code, z. B. Single vs. Album)
  - Wahrscheinlich gleich (Titel, Artist und Dauer passen). Diese Stufe ist standardmäßig nicht ausgewählt.
- **Lieblingssongs**: stehen ganz oben in jeder Liste und funktionieren überall: Swipen, Duplikate, Mergen und Papierkorb.
- **Mergen**: Eine oder mehrere Quellen werden ans Ende einer bestehenden oder einer neuen Playlist kopiert. Songs, die schon im Ziel sind, werden auf Wunsch übersprungen. Optional werden die Quell-Playlists danach geleert. Geleert werden nur deine eigenen Playlists. Als Quellen gehen:
  - deine eigenen Playlists und die Lieblingssongs
  - **gespeicherte Alben**
  - **gefolgte Playlists anderer Leute**, soweit Spotify deren Inhalt freigibt (siehe unten)
  
  Ein Suchfeld hilft bei langen Listen.
- **Entdecken**: Vorgeschlagene Songs durchswipen. Rechts = in eine Playlist deiner Wahl (oder Lieblingssongs) speichern, links = nie wieder vorschlagen, hoch = weiter. Vier Quellen:
  - **Discover-Inbox**: deine eigene Kopie von Discover Weekly, Release Radar, Daily Mix & Co. (siehe unten). Geswipte Songs werden auf Wunsch aus der Inbox entfernt.
  - **Deep Cuts**: zufällige Album-Songs deiner meistgehörten Artists, als Ersatz für Artist-Radios
  - **Neuheiten**: neue Releases der Artists, denen du folgst (30 Tage, 3 Monate oder 1 Jahr)
  - **Filter**: Spotify-Suche nach Genre, Jahr und Suchbegriff, auf Wunsch zufällig gemischt
  
  Songs, die schon in deinen Lieblingssongs oder in der Ziel-Playlist sind, blendet die App aus.
- **Backups**: Vor jeder Änderung speichert die App die Song-Reihenfolge der Playlist, die letzten 3 pro Playlist. Du kannst sie unter Einstellungen als JSON exportieren.
- **Fortschritt**: Angefangene Swipe-Runden werden gespeichert, du kannst später weitermachen.

## Einrichtung am Rechner (ca. 5 Minuten)

1. Öffne im Terminal den Ordner mit `index.html` und starte dort einen Webserver:
   ```
   python3 -m http.server 8000 --bind 127.0.0.1
   ```
2. Erstelle im [Spotify Developer Dashboard](https://developer.spotify.com/dashboard) eine App:
   - Redirect URI: `http://127.0.0.1:8000/`
   - **Web API** und **Web Playback SDK** anhaken
3. Öffne **http://127.0.0.1:8000/**. Wichtig: nicht `localhost`, das lehnt Spotify ab.
4. Trag unter Einstellungen die Client ID ein und klick auf „Mit Spotify verbinden“.

Voraussetzung: Dein Account braucht Spotify Premium, das ist für Apps im Development Mode Pflicht.

## Am Handy nutzen

Am Handy brauchst du eine HTTPS-Adresse. Am einfachsten geht das mit GitHub Pages:

1. Lege ein Repository an, lade `index.html` hoch und aktiviere unter Settings → Pages die Veröffentlichung.
2. Trag die Pages-Adresse, z. B. `https://deinname.github.io/playlist-cleaner/`, als **zusätzliche** Redirect URI im Dashboard ein.
3. Öffne die Adresse am Handy, wähle „Zum Home-Bildschirm hinzufügen“ und trag die Client ID dort noch einmal ein.

**Reinhören am Handy:** Unter Einstellungen → Wiedergabe gibt es drei Modi:
- **Automatisch** (Standard): Ist die Spotify-App kürzlich gelaufen, spielt der ganze Song dort. Schläft sie, weckt die App sie über eine Wiedergabe-Übertragung. Klappt auch das nicht, öffnet sich unten ein eingebetteter Spotify-Player mit einer 30-Sekunden-Vorschau. Ein Mal auf ▶ im Player tippen schaltet den Ton frei, danach läuft es automatisch weiter.
- **Nur Spotify-App / Browser**: kein Vorschau-Player
- **Immer Vorschau-Player**: ohne Spotify-App, am schnellsten beim Swipen

## Bekannte Einschränkungen

- Bearbeiten kannst du nur Playlists, die dir gehören. Andere Playlists liefert die API ohne Inhalt.
- Spotify entfernt beim Löschen immer **alle** Vorkommen eines Songs. Bei exakten Duplikaten löscht die App deshalb alle Kopien und setzt danach eine an ihrer alten Position wieder ein. Dadurch ändert sich ihr „hinzugefügt am“-Datum.
- Lokale Dateien werden übersprungen.
- Lieblingssongs sortiert Spotify nach Datum. Ein wiederhergestellter oder hineingemergter Song landet dort deshalb ganz oben.
- Fremde Playlists: Im Development Mode liefert Spotify nur bei deinen eigenen Playlists den Inhalt. Klappt eine fremde Playlist nicht, sagt dir das die Vorschau. Der Umweg: in der Spotify-App die Playlist öffnen → ⋯ → „Zu anderer Playlist hinzufügen“ → eine eigene Playlist wählen und diese hier mergen.
- Bei Album-Songs liefert Spotify keinen ISRC-Code. Duplikate erkennt die App dort nur, wenn es exakt derselbe Track ist.
- Discover Weekly, Release Radar, Daily Mixes und Artist-Radios kann die API seit Ende 2024 nicht mehr lesen, Spotifys Empfehlungs-Schnittstelle gibt es auch nicht mehr. Der Umweg: Lege eine eigene Playlist an, z. B. „📥 Discover-Inbox“. Öffne dann jede Woche in der Spotify-App Discover Weekly → ⋯ → „Zu anderer Playlist hinzufügen“ → Inbox wählen.
- Die Spotify-Suche liefert nur 10 Songs pro Anfrage. Die App lädt automatisch nach.
- Ganze Playlists löschen geht über die API im Development Mode nicht mehr. Eine leere Playlist nach dem Mergen löschst du in der Spotify-App.
- Hast du dich mit einer älteren Version verbunden, zeigt die App einen Hinweis „Neu mit Spotify verbinden“. Das ist für die Lieblingssongs nötig.
- Die Papierkorb-Herkunft (aus welcher Playlist ein Song stammt) liegt nur im Browser-Speicher des jeweiligen Geräts. Am besten räumst du den Papierkorb auf dem Gerät auf, auf dem du auch geswiped hast.