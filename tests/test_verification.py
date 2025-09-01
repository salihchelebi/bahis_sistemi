import requests
import subprocess
import time
import os

BASE = 'http://127.0.0.1:5005'

server_proc = None


def setup_module(module):
    global server_proc
    # Start the flask server in background
    server_proc = subprocess.Popen(['python', 'C:\\codes\\bahis\\scripts\\verification_server.py'], cwd='C:\\codes\\bahis\\scripts')
    time.sleep(1)


def teardown_module(module):
    global server_proc
    if server_proc:
        server_proc.terminate()
        server_proc.wait()


def test_root_page():
    r = requests.get(BASE + '/')
    assert r.status_code == 200
    assert 'Click to verify' in r.text


def test_verify_click():
    r = requests.get(BASE + '/verify-click')
    assert r.status_code == 200
    j = r.json()
    assert j['status'] == 'out'
