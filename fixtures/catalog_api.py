import json
import sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit

base = urlsplit(sys.argv[1])
if base.hostname != "127.0.0.1" or base.scheme != "http" or base.port is None:
    raise SystemExit("Fixture must bind to HTTP loopback")
TOKEN = "fixture-token-not-a-real-secret"


class Handler(BaseHTTPRequestHandler):
    def send_json(self, status, data):
        body = json.dumps(data).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, *args):
        pass

    def do_GET(self):
        self.send_json(200 if self.path == "/health" else 404, {})

    def do_POST(self):
        try:
            size = int(self.headers.get("Content-Length", "0"))
            if not 0 < size <= 4096:
                return self.send_json(400, {})
            data = json.loads(self.rfile.read(size))
            if not isinstance(data, dict):
                return self.send_json(400, {})
        except (ValueError, UnicodeError):
            return self.send_json(400, {})
        path = self.path.removeprefix("/reject")
        if path == "/auth/login":
            if (data.get("username"), data.get("password")) != ("fixture-user", "fixture-password"):
                return self.send_json(401, {})
            return self.send_json(200, {"accessToken": TOKEN})
        if path == "/products/add":
            if self.headers.get("Authorization") != "Bearer " + TOKEN:
                return self.send_json(401, {})
            if not isinstance(data.get("title"), str) or not isinstance(data.get("price"), (int, float)):
                return self.send_json(400, {})
            if self.path.startswith("/reject/"):
                return self.send_json(429, {"message": "Synthetic rate limit"})
            return self.send_json(201, {"id": 1, "title": data["title"], "price": data["price"]})
        self.send_json(404, {})


with ThreadingHTTPServer((base.hostname, base.port), Handler) as server:
    server.serve_forever()
