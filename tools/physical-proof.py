"""Loopback test origin. TERMLEAF_PROOF_RECORD=1 also captures the fixture tab's UI."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
import json, os
from tempfile import gettempdir

recording = os.getenv("TERMLEAF_PROOF_RECORD") == "1"
port = 4179 if recording else 4177
frames = Path(gettempdir()) / "termleaf-session-frames.ndjson"
if recording:
    frames.write_text("")
class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs):
        super().__init__(*args,directory="dist",**kwargs)
    def do_GET(self):
        if self.path=="/offline-proof":
            data=Path("tools/offline-proof.html").read_bytes()
            self.send_response(200);self.send_header("Content-Type","text/html");self.end_headers();self.wfile.write(data)
        else: super().do_GET()
    def do_POST(self):
        if self.path not in ["/proof-events","/frame"] or self.headers.get("Origin")!=f"http://127.0.0.1:{port}" or self.headers.get("X-Termleaf-Test")!="mac-offline":
            self.send_error(403);return
        size=int(self.headers.get("Content-Length","0"))
        if not 0<size<180000: self.send_error(413);return
        data=json.loads(self.rfile.read(size))
        if self.path=="/frame" and recording and isinstance(data.get("html"),str):
            with frames.open("a") as f: f.write(json.dumps(data)+"\n")
        elif self.path=="/proof-events" and isinstance(data.get("events"),list):
            path=Path("evidence/mac-network-cut-recorded.json" if recording else "evidence/mac-network-cut.json")
            temp=path.with_suffix(".tmp");temp.write_text(json.dumps(data,indent=2));temp.replace(path)
        else:self.send_error(400);return
        self.send_response(204);self.end_headers()
ThreadingHTTPServer(("127.0.0.1",port),Handler).serve_forever()

