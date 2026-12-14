"""Serve the owner-only demo behind the Cloud HTTPS preview."""
import argparse
import base64
import hmac
import mimetypes
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
HOME_MARKER = b'  <h2 id="practice-modes-title"'
DEMO_ENTRY = (
    b'  <nav aria-label="Demo Modules"><a href="syntax-lab/" '
    b'style="display:inline-flex;align-items:center;min-height:44px;color:#203047">'
    b'Syntax Lab <span aria-hidden="true">&rsaquo;</span></a></nav>\n'
)
ROUTES = {
    "/": "index.html",
    "/index.html": "index.html",
    "/greek-keyboard.css": "greek-keyboard.css",
    "/greek-keyboard.js": "greek-keyboard.js",
    "/guidance.js": "guidance.js",
    "/quick-greek/": "quick-greek/index.html",
    "/syntax-lab/": "syntax-lab/index.html",
    "/vocab-vortex/": "vocab-vortex/index.html",
    "/standards/": "standards/index.html",
    **{"/vocab-vortex/" + name: "vocab-vortex/" + name for name in (
        "index.html", "style.css", "app.mjs", "content.mjs", "grading.mjs",
        "practice.mjs", "storage.mjs"
    )},
    **{"/standards/" + name: "standards/" + name for name in (
        "index.html", "handbook.css", "handbook.js"
    )},
    **{"/quick-greek/" + name: "quick-greek/" + name for name in (
        "index.html", "style.css", "app.mjs", "content.mjs", "grading.mjs",
        "guidance.mjs", "preferences.mjs", "questions.mjs", "session.mjs"
    )},
    **{"/syntax-lab/" + name: "syntax-lab/" + name for name in (
        "index.html", "style.css", "app.mjs", "grading.mjs", "passage.mjs", "session.mjs"
    )},
}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--exercise", type=Path, required=True)
    parser.add_argument("--password-file", type=Path, required=True)
    parser.add_argument("--bind", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=3000)
    args = parser.parse_args()
    for private_file in (args.exercise, args.password_file):
        if private_file.resolve().is_relative_to(ROOT):
            parser.error("Private files must be outside the repository")
    password = args.password_file.read_text().strip()
    if len(password) < 24 or not password.isascii():
        parser.error("Use a generated ASCII password of at least 24 characters")
    token = b"Basic " + base64.b64encode(("demo:" + password).encode())
    exercise = args.exercise.read_bytes()
    if (ROOT / "index.html").read_bytes().count(HOME_MARKER) != 1:
        parser.error("The private home entry expects one Practice Modes heading")

    class Preview(BaseHTTPRequestHandler):
        def do_GET(self):
            self.respond()

        def do_HEAD(self):
            self.respond()

        def respond(self):
            path = urlsplit(self.path).path
            if not hmac.compare_digest(self.headers.get("Authorization", "").encode(), token):
                self.send_response(401)
                self.send_header("WWW-Authenticate", 'Basic realm="Syntax Lab Private Demo"')
                self.send_header("Cache-Control", "no-store")
                self.end_headers()
                return
            if path in ("/syntax-lab", "/quick-greek", "/vocab-vortex", "/standards"):
                self.send_response(308)
                self.send_header("Location", path + "/")
                self.end_headers()
                return
            if path == "/syntax-lab/exercise.json":
                body, content_type = exercise, "application/json"
            elif path in ROUTES:
                file = ROOT / ROUTES[path]
                body = file.read_bytes()
                if file == ROOT / "index.html":
                    body = body.replace(HOME_MARKER, DEMO_ENTRY + HOME_MARKER, 1)
                content_type = mimetypes.guess_type(file.name)[0] or "application/octet-stream"
            else:
                self.send_error(404)
                return
            self.send_response(200)
            self.send_header("Content-Type", content_type)
            self.send_header("Content-Length", str(len(body)))
            self.send_header("Cache-Control", "private, no-store")
            self.send_header("X-Content-Type-Options", "nosniff")
            self.send_header("Referrer-Policy", "no-referrer")
            self.end_headers()
            if self.command != "HEAD":
                self.wfile.write(body)

    with ThreadingHTTPServer((args.bind, args.port), Preview) as server:
        server.serve_forever()


if __name__ == "__main__":
    main()
