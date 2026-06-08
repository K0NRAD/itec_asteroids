# Asteroids

Ein Canvas-basiertes Asteroids-Spiel mit LED-Strip-Integration, entwickelt mit JavaScript und PyWebView.

Developed by Kevin, Maik and Enis.

---

## Inhaltsverzeichnis

- [Funktionsbeschreibung](#funktionsbeschreibung)
- [Projektstruktur](#projektstruktur)
- [Technologien](#technologien)
- [Installation & Entwicklung](#installation--entwicklung)
- [Build-Pipeline](#build-pipeline)
- [Git-Workflow](#git-workflow)
- [Steuerung](#steuerung)
- [Parametrierung](#parametrierung)
- [LED-System](#led-system)
- [Audio / Volume](#audio--volume)

---

## Funktionsbeschreibung

### Spielablauf

Der Spieler steuert ein Raumschiff und muss Asteroiden abschießen. Asteroiden zerfallen beim Treffer in kleinere Bruchstücke. Ziel ist es, möglichst viele Punkte zu sammeln, bevor alle Leben aufgebraucht sind.

### Waffen-System

Es gibt 4 Waffen, die über Power-Ups aufgesammelt werden:

| Waffe    | Beschreibung                                    |
|----------|-------------------------------------------------|
| Laser    | Einzelschuss, schnell, Standard-Waffe           |
| Pumpgun  | 5 Projektile gleichzeitig mit Streuung          |
| Rocket   | Langsam, aber mit Flächenschaden (50px Radius)  |
| MP       | Sehr schnelle Feuerrate, geringer Einzelschaden |

### Asteroiden

| Größe | Radius | Geschwindigkeit | Zerfällt in |
|-------|--------|-----------------|-------------|
| 3     | ~100px | ~36 px/s        | 2× Größe 2  |
| 2     | ~40px  | ~60 px/s        | 3× Größe 1  |
| 1     | ~20px  | ~120 px/s       | Nichts      |

### Wellen-System

- Welle startet mit 5 Asteroiden
- Jede weitere Welle: `5 + (Welle × 2)` Asteroiden
- Zwischen Wellen: 3,5 Sekunden Pause mit LED-Regenbogen-Effekt
- Adaptives Spawning: alle 10 Sekunden wird geprüft, ob neue Asteroiden nachspawnen

### Power-Ups

- Erscheinen mit **10% Wahrscheinlichkeit** beim Zerstören eines Asteroiden
- Vergeben eine zufällige Waffe (nicht die aktuell ausgerüstete)
- Verschwinden nach **10 Sekunden**

### Scoring & Leben

- **100 Punkte** pro zerstörtem Asteroiden
- **Extra Leben** alle 10.000 Punkte
- **3 Leben** zu Spielbeginn
- **2 Sekunden Unverwundbarkeit** nach einem Treffer (gelbe Schiffsfarbe)
- **Top 10 Highscores** werden lokal gespeichert

### Szenen

```
Menü → Spielfeld → Game Over → Highscore → Menü
```

---

## Projektstruktur

```
asteroids/
├── src/
│   ├── index.html
│   ├── js/
│   │   ├── core/
│   │   │   ├── game.js              # Hauptspiel-Loop, Szenen-Verwaltung
│   │   │   ├── scene.js             # Basis-Klasse für alle Szenen
│   │   │   ├── gameObject.js        # Basis-Klasse für alle Spielobjekte
│   │   │   ├── gameObjectList.js    # Verwaltung aktiver Spielobjekte
│   │   │   ├── inputHandler.js      # Tastatur-Eingaben
│   │   │   ├── soundManager.js      # Audio-Verwaltung
│   │   │   └── ledManager.js        # LED-Strip-Steuerung via WebSocket
│   │   ├── config/
│   │   │   └── weaponConfig.js      # Waffen-Konfigurationen
│   │   ├── scenes/
│   │   │   ├── menuScene.js         # Hauptmenü mit Sonnensystem-Animation
│   │   │   ├── playScene.js         # Spielszene
│   │   │   ├── gameOverScene.js     # Game-Over mit virtueller Tastatur
│   │   │   └── highscoreScene.js    # Highscore-Anzeige
│   │   ├── GameObjects/
│   │   │   ├── ship.js              # Spieler-Raumschiff
│   │   │   ├── asteroid.js          # Asteroiden
│   │   │   ├── laser.js             # Projektile
│   │   │   └── powerUp.js           # Waffen-Pickups
│   │   ├── manager/
│   │   │   ├── ui.js                # HUD (Score, Leben, Waffe, Zeit)
│   │   │   ├── bulletManager.js     # Projektil-Verwaltung & Feuer-Rate
│   │   │   ├── asteroidsManager.js  # Asteroiden-Spawning & Wellen-Logik
│   │   │   └── background.js        # Sternenhintergrund
│   │   ├── systems/
│   │   │   └── collision.js         # Kollisionserkennung & Auflösung
│   │   └── utils/
│   │       └── math.js              # Mathematik-Hilfsfunktionen
│   └── assets/
│       ├── sounds/                  # MP3-Audiodateien
│       └── *.png                    # Planeten-Bilder (Menü)
├── game_wrapper.py                  # Python-Einstiegspunkt für PyWebView
├── requirements.txt                 # Python-Abhängigkeiten (versioniert)
└── .github/workflows/
    └── build.yml                    # CI/CD Build-Pipeline
```

---

## Technologien

| Technologie    | Verwendung                                |
|----------------|-------------------------------------------|
| JavaScript     | Spiellogik (ES6+ Module, kein Framework)  |
| Canvas 2D      | Rendering                                 |
| PyWebView      | Desktop-Wrapper (Python)                  |
| Python 3.10    | Backend für Highscore-Persistierung       |
| PyInstaller    | Paketierung zur nativen Applikation       |
| WebSocket      | Verbindung zum LED-Server                 |
| Docker         | Optionaler LED-Server                     |
| GitHub Actions | Cross-Platform Build & Release            |

---

## Installation & Entwicklung

### Voraussetzungen

- Python 3.10+
- pip

### Abhängigkeiten installieren

```bash
pip install -r requirements.txt
```

### Entwicklungs-Modus (Browser)

```bash
# index.html direkt im Browser öffnen
# Empfohlen: Live Server Extension in VS Code
open src/index.html
```

> **Hinweis:** Einige Funktionen (Highscore-Speicherung, App-Beenden) erfordern PyWebView und sind im reinen Browser-Modus nicht verfügbar.

### Entwicklungs-Modus (PyWebView)

```bash
python game_wrapper.py
```

Das Spiel öffnet sich in einem nativen Vollbild-Fenster mit vollständiger Python-Integration.

### LED-Server (optional)

```bash
docker-compose up
```

---

## Build-Pipeline

Das Spiel besteht aus einer reinen Web-App (`src/`) und einem Python-Wrapper (`game_wrapper.py`). PyInstaller bündelt beides zu einer nativen Executable, die ohne installiertes Python ausgeführt werden kann.

### Wie aus der Web-App eine Executable wird

```
src/ (HTML + JS + Assets)
        │
        ▼
game_wrapper.py          ← Startet PyWebView-Fenster, lädt src/index.html
        │                   Stellt Python-API bereit (Highscores, Quit)
        ▼
PyInstaller              ← Bündelt Python-Interpreter + PyWebView + src/
        │                   in einen einzelnen Ordner
        ▼
dist/game/               ← Fertige Executable inkl. aller Abhängigkeiten
    ├── game(.exe)        ← Startet direkt, kein Python nötig
    └── src/              ← Web-Dateien mitgepackt via --add-data
```

**PyWebView** übernimmt dabei drei Aufgaben:
1. Öffnet ein natives Vollbild-Fenster mit einer eingebetteten Browser-Engine (WKWebView auf macOS, WebView2 auf Windows, WebKitGTK auf Linux)
2. Serviert `src/index.html` über einen lokalen HTTP-Server (`http_server=True`) — so funktionieren ES6-Module korrekt
3. Exponiert die `GameAPI`-Klasse als `window.pywebview.api` im JavaScript — damit kann JS Python-Funktionen aufrufen

**Highscores** werden als `asteroids_highscores.json` neben der Executable gespeichert (nicht im App-Bundle), damit sie zwischen Updates erhalten bleiben.

### Lokal bauen

```bash
# Abhängigkeiten installieren
pip install -r requirements.txt

# Build ausführen
pyinstaller --noconsole --name game --add-data "src:src" game_wrapper.py

# Executable starten
./dist/game/game          # macOS / Linux
dist\game\game.exe        # Windows
```

### Automatischer CI/CD-Build

Der Build läuft automatisch über GitHub Actions bei jedem Push auf `main` oder kann manuell ausgelöst werden (`workflow_dispatch`). Ein Release wird automatisch erstellt, wenn ein Tag nach dem Muster `v*` gepusht wird.

**Unterstützte Plattformen:**

| Plattform    | Runner              | Browser-Engine | Artifact              |
|--------------|---------------------|----------------|-----------------------|
| Windows      | `windows-latest`    | WebView2       | `Asteroids-Windows.zip` |
| macOS Silicon| `macos-latest`      | WKWebView      | `Asteroids-Mac_Silicon.zip` |
| macOS Intel  | `macos-latest`      | WKWebView      | `Asteroids-Mac_Intel.zip` |
| Linux        | `ubuntu-latest`     | WebKitGTK      | `Asteroids-Linux.zip` |

---

## Git-Workflow

### Branches

| Branch | Zweck |
|--------|-------|
| `main` | Produktions-Branch — jeder Push löst einen Build aus |

### Commit-Konventionen

Dieses Projekt folgt [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <beschreibung>
```

**Typen:**

| Typ        | Wann verwenden                                      |
|------------|-----------------------------------------------------|
| `feat`     | Neue Funktionalität                                 |
| `fix`      | Fehlerbehebung                                      |
| `refactor` | Code-Umbau ohne Verhaltensänderung                  |
| `ci`       | Änderungen an Build-Pipeline oder Workflow          |
| `docs`     | Nur Dokumentation                                   |
| `chore`    | Wartung (Dependencies, Konfiguration)               |

**Beispiele:**

```bash
git commit -m "feat(weapons): add plasma cannon power-up"
git commit -m "fix(collision): wave transition no longer silently skipped"
git commit -m "refactor(playScene): extract private methods from update()"
git commit -m "ci: fix ubuntu:26.04 → ubuntu:24.04"
git commit -m "chore: pin pywebview and pyinstaller versions in requirements.txt"
```

### Release erstellen

Ein Release wird automatisch gebaut und auf GitHub veröffentlicht, sobald ein versionierter Tag gepusht wird:

```bash
git tag v1.2.0
git push origin v1.2.0
```

GitHub Actions baut dann alle vier Plattformen und hängt die ZIPs automatisch an den Release an.

---

## Steuerung

| Taste       | Aktion           |
|-------------|------------------|
| `W`         | Schub (vorwärts) |
| `A`         | Links drehen     |
| `D`         | Rechts drehen    |
| `Space`     | Schießen         |
| `Q` / `Esc` | Spiel beenden    |

Gamepad wird ebenfalls unterstützt (Buttons und Achsen).

---

## Parametrierung

### Waffen (`src/js/config/weaponConfig.js`)

```js
export const WEAPON_CONFIG = {
    'Laser': {
        interval:     250,   // Feuer-Intervall in ms
        projectiles:  1,     // Anzahl Projektile pro Schuss
        speed:        660,   // Projektilgeschwindigkeit in px/s
        lifespan:     0.83,  // Lebensdauer in Sekunden
        damage:       1,
        color:        '#ff0000',
        lengthFactor: 0.04,
        areaRadius:   0      // Flächenschaden-Radius (0 = kein)
    },
    // Pumpgun, Rocket, MP analog ...
};
```

### Raumschiff (`src/js/GameObjects/ship.js`)

```js
this.health        = 3;    // Startleben
this.rotationSpeed = 4.0;  // Rotationsgeschwindigkeit in rad/s
this.acceleration  = 300;  // Beschleunigung in px/s²
this.friction      = 0.5;  // Reibung (0 = keine, 1 = sofort stop)
```

### Wellen & Scoring (`src/js/scenes/playScene.js`)

```js
const LEVEL_TRANSITION_SECONDS  = 3.5;    // Pause zwischen Wellen
const EXTRA_LIFE_SCORE_INTERVAL = 10_000; // Punkte pro Extra-Leben
const INITIAL_WAVE_SIZE         = 5;      // Asteroiden in Welle 1

// Asteroiden pro Welle:
INITIAL_WAVE_SIZE + currentWave * 2
```

### Asteroiden-Spawning (`src/js/manager/asteroidsManager.js`)

```js
this.spawnInterval = 10;   // Spawn-Prüfung alle N Sekunden

// Maximale Asteroiden in Abhängigkeit von Spielzeit:
Math.min(0.5 * elapsedSeconds + 5, 40)
```

### Power-Up-Wahrscheinlichkeit (`src/js/systems/collision.js`)

```js
const POWERUP_DROP_CHANCE = 0.10; // 10% Chance pro zerstörtem Asteroiden
```

### AFK-Timeout (`src/js/core/game.js`)

```js
const AFK_TIMEOUT_MS = 180_000; // 3 Minuten Inaktivität → Spiel beendet
```

---

## LED-System

Das LED-System verbindet sich via WebSocket mit einem LED-Server auf `ws://localhost:8765`. Die Verbindung ist optional – das Spiel läuft auch ohne LED-Server.

### Events

| Event           | Auslöser                   | Effekt           |
|-----------------|----------------------------|------------------|
| `sys_start_ast` | Spielstart / Menü laden    | Cyan Wipe        |
| `ast_small`     | Kleiner Asteroid zerstört  | Weiße Sparkle    |
| `ast_large`     | Großer Asteroid zerstört   | Weiße Sparkle 4× |
| `ast_life`      | Extra Leben erhalten       | Gold Chase       |
| `ast_level`     | Welle abgeschlossen        | Regenbogen       |
| `ast_death`     | Schiff getroffen           | Rotes Blinken    |
| `ast_gameover`  | Game Over                  | Rote Wipe        |
| `sys_end`       | Spiel beendet              | Reset            |
| `sys_highscore` | Highscore-Anzeige          | Regenbogen 3×    |

### WebSocket-Protokoll

```json
{
    "cmd":      "effect",
    "chain":    "A",
    "type":     "wipe",
    "segment":  99,
    "color":    { "r": 0, "g": 255, "b": 255 },
    "speed":    50,
    "repeat":   1,
    "priority": 3
}
```

Verfügbare Effekt-Typen: `wipe`, `chase`, `sparkle`, `pulse`, `rainbow`, `blink`, `fill`, `scanner`

Alle LED-Events sind in `src/js/core/ledManager.js` unter `LedManager.EVENTS` konfiguriert.

---

## Audio / Volume

Die Lautstärke wird in `src/js/core/soundManager.js` im Constructor geregelt.

### Anpassen

```js
this.setVolume('thrust',     0.3);  // Schub-Sound
this.setVolume('fire',       0.5);  // Schuss-Sound
this.setVolume('bangSmall',  0.3);  // Kleine Explosion
this.setVolume('bangMedium', 0.3);  // Mittlere Explosion
this.setVolume('bangLarge',  0.3);  // Große Explosion
this.setVolume('damage',     0.5);  // Schaden-Sound
this.setVolume('gameover',   1.0);  // Game-Over-Sound
this.setVolume('menuMusic',  0.4);  // Menü-Hintergrundmusik
this.setVolume('gameMusic',  0.4);  // Spiel-Hintergrundmusik
```

Werte zwischen `0.0` (stumm) und `1.0` (maximale Lautstärke).

> **Hinweis:** Audio-Autoplay ist durch Browser-Richtlinien eingeschränkt. Die Musik startet automatisch bei der ersten Nutzerinteraktion (Tastendruck oder Mausklick). Im PyWebView-Modus wird Audio zusätzlich direkt nach dem Laden via `evaluate_js` entsperrt.
