import os
import signal
import subprocess
import sys
import tempfile
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent
PID_FILE = Path(tempfile.gettempdir()) / "td-server.pids"
HOST = "0.0.0.0"


def read_pids():
    if not PID_FILE.exists():
        return []
    return [int(x) for x in PID_FILE.read_text().split() if x.isdigit()]


def is_alive(pid):
    if sys.platform == "win32":
        import ctypes
        h = ctypes.windll.kernel32.OpenProcess(0x1000, False, pid)
        if not h:
            return False
        code = ctypes.c_ulong()
        ctypes.windll.kernel32.GetExitCodeProcess(h, ctypes.byref(code))
        ctypes.windll.kernel32.CloseHandle(h)
        return code.value == 259  # STILL_ACTIVE
    try:
        os.kill(pid, 0)
        return True
    except OSError:
        return False


def kill_pid(pid):
    if sys.platform == "win32":
        import ctypes
        h = ctypes.windll.kernel32.OpenProcess(1, False, pid)  # PROCESS_TERMINATE
        if h:
            ctypes.windll.kernel32.TerminateProcess(h, 0)
            ctypes.windll.kernel32.CloseHandle(h)
    else:
        try:
            os.kill(pid, signal.SIGTERM)
        except OSError:
            pass


def start(port):
    alive = [p for p in read_pids() if is_alive(p)]
    if alive:
        print(f"Server dang chay (PID: {alive[0]}). Hay chay 'stop' truoc.")
        return 1

    cmd = [sys.executable, "-m", "http.server", str(port), "--bind", HOST]
    kwargs = {"cwd": ROOT, "stdout": subprocess.DEVNULL, "stderr": subprocess.DEVNULL}
    if sys.platform == "win32":
        kwargs["creationflags"] = (
            subprocess.DETACHED_PROCESS | subprocess.CREATE_NEW_PROCESS_GROUP
        )
    else:
        kwargs["start_new_session"] = True

    p = subprocess.Popen(cmd, **kwargs)
    time.sleep(0.3)
    if p.poll() is not None:
        print(f"Khong the chay server tren {HOST}:{port}.")
        return 1

    PID_FILE.write_text(str(p.pid))
    print(f"Da chay: http://{HOST}:{port} (PID: {p.pid})")
    return 0


def stop():
    pids = read_pids()
    if not pids:
        print("Khong co server nao dang chay.")
        return 0
    for pid in pids:
        kill_pid(pid)
    PID_FILE.unlink(missing_ok=True)
    print(f"Da dung PID: {', '.join(map(str, pids))}")
    return 0


if __name__ == "__main__":
    action = sys.argv[1] if len(sys.argv) > 1 else ""
    if action == "start":
        port = int(sys.argv[2]) if len(sys.argv) > 2 else 8080
        sys.exit(start(port))
    if action == "stop":
        sys.exit(stop())
    print("Cach dung: python server.py start [port] | stop")
    sys.exit(1)
