"""Serve the installed reader and its local owner test kit on this Mac."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit, parse_qs, unquote

ROOT = Path(__file__).resolve().parents[1]
class LocalFiles(SimpleHTTPRequestHandler):
    def translate_path(self, url):
        path = unquote(urlsplit(url).path)
        if path == "/owner-test" or path.startswith("/owner-test/"):
            base = ROOT / "docs" / "owner-test"
            path = path[len("/owner-test"):]
        else:
            base = ROOT / "dist"
        result = (base / path.lstrip("/")).resolve()
        return str(result) if result == base or base in result.parents else str(base / ".missing")
    def end_headers(self):
        parsed = urlsplit(self.path)
        if parsed.path.startswith("/owner-test/files/") and parse_qs(parsed.query).get("download") == ["1"]:
            self.send_header("Content-Disposition", 'attachment')
        super().end_headers()
    def list_directory(self, path):
        self.send_error(404)
ThreadingHTTPServer(("127.0.0.1",4176),LocalFiles).serve_forever()

