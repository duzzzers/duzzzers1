import contextlib
import http.server
import os
import socket
import socketserver
import sys
import threading
import webbrowser

ACCESS_HOST = "127.0.0.1"
DEFAULT_PORT = 8765


def app_root() -> str:
    if getattr(sys, "frozen", False) and hasattr(sys, "_MEIPASS"):
        return sys._MEIPASS
    return os.path.dirname(os.path.abspath(__file__))


def choose_port(start_port: int = DEFAULT_PORT) -> int:
    for port in range(start_port, start_port + 100):
        with contextlib.closing(socket.socket(socket.AF_INET, socket.SOCK_STREAM)) as sock:
            sock.settimeout(0.2)
            if sock.connect_ex((ACCESS_HOST, port)) != 0:
                return port
    raise RuntimeError("No free port found in range")


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        return


class ThreadingTCPServer(socketserver.ThreadingMixIn, socketserver.TCPServer):
    allow_reuse_address = True


def run() -> None:
    root = app_root()
    os.chdir(root)

    port = choose_port()
    handler = lambda *args, **kwargs: QuietHandler(*args, directory=root, **kwargs)

    with ThreadingTCPServer((ACCESS_HOST, port), handler) as httpd:
        url = f"http://{ACCESS_HOST}:{port}/index.html"
        threading.Timer(0.6, lambda: webbrowser.open(url)).start()
        print(f"VGX Console is running at {url}")
        print("Close this window to stop the app.")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    run()
