from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
import json
class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs):super().__init__(*args,directory="dist",**kwargs)
    def do_GET(self):
        if self.path!="/first-use":super().do_GET();return
        self.send_response(200);self.send_header("Content-Type","text/html");self.end_headers();self.wfile.write(Path("tools/ready-first-use.html").read_bytes())
    def do_POST(self):
        if self.path!="/result" or self.headers.get("Origin")!="http://127.0.0.1:4180" or self.headers.get("X-Termleaf-Test")!="first-use":self.send_error(403);return
        size=int(self.headers.get("Content-Length","0"))
        if size>8192:self.send_error(413);return
        result=json.loads(self.rfile.read(size));Path("evidence/chrome-model-ready-first-use.json").write_text(json.dumps(result,indent=2));self.send_response(204);self.end_headers()
ThreadingHTTPServer(("127.0.0.1",4180),Handler).serve_forever()

