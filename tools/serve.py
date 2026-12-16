"""The game's little local server (the Play .bat files start it): python tools/serve.py [port]

Python's plain `python -m http.server` sometimes leaves a request hanging when the game asks for ~900 pictures and a
dozen scripts at once (Glen 2026-11-02: the loading stuck 1 or 2 short). This one keeps a long queue of waiting
connections, answers every request on its own thread, and tells the browser not to keep stale copies.
Serves the folder it's started from (the .bat files cd to the repo root first).
"""
import os, sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer


class Handler(SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"   # keep-alive: far fewer new connections than one per picture

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def log_message(self, *a):   # quiet: ~900 lines a load is noise
        pass

    # (12-07, Glen: "when I played the test it had me do the controller again") the controller setups, kept here as well
    #  as in each Chrome profile, so every launcher (each has its own profile) knows the controller once it's set up once
    PADS = os.path.join(os.getcwd(), "padmaps.local.json")

    def do_GET(self):
        if self.path.split("?")[0] == "/padmaps":
            body = open(self.PADS, "rb").read() if os.path.exists(self.PADS) else b"{}"
            self.send_response(200); self.send_header("Content-Type", "application/json"); self.send_header("Content-Length", str(len(body)))
            self.end_headers(); self.wfile.write(body); return
        super().do_GET()

    def do_POST(self):
        if self.path.split("?")[0] != "/padmaps":
            self.send_error(404); return
        n = int(self.headers.get("Content-Length") or 0); body = self.rfile.read(min(n, 65536))
        try:
            import json; json.loads(body)
            open(self.PADS, "wb").write(body); self.send_response(204)
        except Exception:
            self.send_response(400)
        self.send_header("Content-Length", "0"); self.end_headers()


class Server(ThreadingHTTPServer):
    request_queue_size = 512
    daemon_threads = True
    allow_reuse_address = True


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8766
    print(f"David 2 server on http://localhost:{port}  (close this window to stop it)")
    Server(("127.0.0.1", port), Handler).serve_forever()
