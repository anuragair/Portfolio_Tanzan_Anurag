"""Run with python3 route_check.py path/to/customloadbalancer (C++ commit e5369c0)."""
import socket
import subprocess
import sys
import tempfile
import threading
import time
from pathlib import Path

HOST = "127.0.0.1"


def listener():
    server = socket.socket()
    server.bind((HOST, 0))
    server.listen()
    return server


def reply(server, name):
    while True:
        try:
            server.settimeout(0.15)
            client, _ = server.accept()
        except TimeoutError:
            continue
        except OSError:
            return
        with client:
            if client.recv(1):
                client.sendall(name.encode())


def visit(port):
    with socket.create_connection((HOST, port), timeout=3) as client:
        client.sendall(b"x")
        try:
            return client.recv(1).decode() or "closed"
        except ConnectionResetError:
            return "closed"


def check(binary):
    servers = [listener() for _ in range(3)]
    for i, server in enumerate(servers):
        threading.Thread(target=reply, args=(server, str(i + 1)), daemon=True).start()
    with tempfile.TemporaryDirectory() as path:
        with listener() as reserve:
            port = reserve.getsockname()[1]
        config = Path(path) / "local.yaml"
        config.write_text(f"listen:\n  host: {HOST}\n  port: {port}\nbackends:\n" +
                          "".join(f"  - host: {HOST}\n    port: {s.getsockname()[1]}\n" for s in servers))
        proc = subprocess.Popen([binary, str(config)], stdout=subprocess.DEVNULL)
        try:
            for attempt in range(100):
                if proc.poll() is not None:
                    raise RuntimeError("Proxy did not start")
                try:
                    first = visit(port)
                    break
                except ConnectionRefusedError:
                    time.sleep(0.1)
            else:
                raise TimeoutError("Proxy did not bind")
            assert [first] + [visit(port) for _ in range(29)] == list("123") * 10
            start = time.perf_counter()
            result = [visit(port) for _ in range(999)]
            elapsed = time.perf_counter() - start
            assert result == list("123") * 333
            print(f"999 connections in {elapsed:.4f}s, {999 / elapsed:.1f} connections/s")
            print("Before:", *result[-6:])
            servers[1].close()
            time.sleep(0.3)
            trace = [visit(port) for _ in range(8)]
            print("Stopping 2:", *trace)
            assert trace == ["1", "closed", "3", "1", "3", "1", "3", "1"]
        finally:
            proc.terminate()
            proc.wait(timeout=5)
            for server in servers:
                server.close()


if __name__ == "__main__":
    check(sys.argv[1])
