"""Loopback-only portfolio preview. Excluded from the GitHub Pages artifact."""

from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from io import BytesIO
from pathlib import Path
import re
from urllib.parse import parse_qs, urlsplit


LOCAL = Path(__file__).resolve().parent
SITE = LOCAL.parent.parent
PORT = 8766
MODULE_URL = "/__local-inspector.js"
LOADER = b'<script type="module" src="/__local-inspector.js"></script>\n'
HEAD_END = re.compile(rb"</head\s*>", re.IGNORECASE)


class Preview(SimpleHTTPRequestHandler):
    def local_response(self, data, content_type):
        self.send_response(200)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        return BytesIO(data)

    def send_head(self):
        if self.headers.get("Host") not in {f"127.0.0.1:{PORT}", f"localhost:{PORT}"}:
            self.send_error(403, "Local preview only")
            return None

        url = urlsplit(self.path)
        if url.path == MODULE_URL:
            return self.local_response(
                (LOCAL / "inspector.js").read_bytes(), "text/javascript; charset=utf-8"
            )
        target = Path(self.translate_path(self.path)).resolve()
        if target.is_dir() and url.path.endswith("/"):
            target = (target / "index.html").resolve()
        if not target.is_relative_to(SITE) or any(p.startswith(".") for p in target.relative_to(SITE).parts):
            self.send_error(404)
            return None

        if parse_qs(url.query).get("inspect") == ["1"]:
            if target == SITE / "ir-reports" / "index.html":
                # The published legacy redirect doesn't carry preview parameters.
                self.send_response(302)
                self.send_header("Location", "/reports/?kind=ir&inspect=1")
                self.send_header("Content-Length", "0")
                self.end_headers()
                return None
            if target.suffix.lower() in {".html", ".htm"} and target.is_file():
                html = target.read_bytes()
                return self.local_response(
                    HEAD_END.sub(lambda match: LOADER + match[0], html, count=1),
                    "text/html; charset=utf-8",
                )
        return super().send_head()

    def list_directory(self, path):
        self.send_error(404)
        return None


if __name__ == "__main__":
    handler = partial(Preview, directory=SITE)
    with ThreadingHTTPServer(("127.0.0.1", PORT), handler) as server:
        print(f"Inspect preview: http://127.0.0.1:{PORT}/?inspect=1", flush=True)
        server.serve_forever()
