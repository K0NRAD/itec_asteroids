import os
import sys
import json
from datetime import datetime

if sys.platform.startswith('linux'):
    os.environ['GDK_BACKEND'] = 'x11'
    os.environ['WEBKIT_DISABLE_DMABUF_RENDERER'] = '1'

try:
    import webview
except Exception as e:
    print(f"\n[FEHLER] pywebview konnte nicht geladen werden: {e}")
    if 'webkit' in str(e).lower() or 'gtk' in str(e).lower():
        print("\nAuf Linux fehlt eine System-Bibliothek. Bitte installieren:")
        print("  sudo apt update && sudo apt install libwebkit2gtk-4.1-0")
        print("  oder: sudo apt install libwebkit2gtk-4.0-0")
    import sys; sys.exit(1)


def get_scores_path():
    if getattr(sys, 'frozen', False):
        if sys.platform == 'darwin':
            base = os.path.abspath(os.path.join(os.path.dirname(sys.executable), '../../..'))
        else:
            base = os.path.dirname(sys.executable)
    else:
        base = os.path.abspath('.')
    return os.path.join(base, 'asteroids_highscores.json')


class GameAPI:
    def quit_game(self):
        os._exit(0)

    def get_highscores(self):
        path = get_scores_path()
        if not os.path.exists(path):
            return []
        try:
            with open(path, 'r') as f:
                return json.load(f)
        except Exception:
            return []

    def save_highscore(self, name, score, time_str):
        path   = get_scores_path()
        scores = self.get_highscores()
        scores.append({
            'name':  name,
            'score': score,
            'time':  time_str,
            'date':  datetime.now().strftime('%d.%m.%Y'),
        })
        scores = sorted(scores, key=lambda x: int(x.get('score', 0)), reverse=True)[:10]
        try:
            with open(path, 'w') as f:
                json.dump(scores, f)
        except Exception as e:
            print('Fehler beim Speichern:', e)


def on_loaded():
    window.evaluate_js('''
        setTimeout(function() {
            if (window._unlockAudio) window._unlockAudio();
        }, 200);
        window.addEventListener("error", function(e) {
            var div = document.createElement("div");
            div.style.cssText = "position:absolute;top:20px;left:20px;color:red;background:white;padding:15px;font-size:24px;z-index:9999;border:3px solid red;";
            div.innerHTML = "JS FEHLER: " + e.message + "<br>Datei: " + e.filename + ":" + e.lineno;
            document.body.appendChild(div);
        });
        setInterval(function() {
            var cvs = document.getElementById("gameCanvas");
            if (cvs && (cvs.width === 0 || window.innerWidth !== cvs.width)) {
                window.dispatchEvent(new Event("resize"));
            }
        }, 500);
    ''')


base_path = getattr(sys, '_MEIPASS', os.path.abspath('.'))
html_file = os.path.join(base_path, 'src', 'index.html')

api    = GameAPI()
window = webview.create_window('Asteroids', html_file, fullscreen=True, js_api=api)
window.events.loaded += on_loaded

webview.start(http_server=True)
