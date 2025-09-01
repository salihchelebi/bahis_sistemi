#!/usr/bin/env python3
"""
Simple PKCE OAuth helper for Google OAuth 2.0.
- Reads client_secret JSON at C:\codes\bahis\.gemini\client_secret_*.json
- Starts a local HTTP server on port 8085 to receive the redirect
- Opens browser to Google auth URL with code_challenge (S256)
- Exchanges code for tokens using code_verifier and saves tokens to oauth_token.json
Usage:
    python oauth_pkce_helper.py
"""
import http.server
import socketserver
import webbrowser
import subprocess
import argparse
import urllib.parse as urlparse
import secrets
import hashlib
import base64
import json
import os
import sys
import threading
import requests

CLIENT_SECRET_GLOB = os.path.join('C:\\codes\\bahis\\.gemini', 'client_secret_*.json')
OUTFILE = os.path.join('C:\\codes\\bahis\\.gemini', 'oauth_token.json')
PORT = 8085
REDIRECT_URI = f'http://localhost:{PORT}/'
SCOPES = [
    'email',
    'openid',
    'https://www.googleapis.com/auth/userinfo.email',
    'https://www.googleapis.com/auth/cloud-platform',
    'https://www.googleapis.com/auth/appengine.admin',
    'https://www.googleapis.com/auth/sqlservice.login',
    'https://www.googleapis.com/auth/compute',
    'https://www.googleapis.com/auth/accounts.reauth'
]

# find client_secret file
import glob
files = glob.glob(CLIENT_SECRET_GLOB)
if not files:
    print('client_secret file not found under .gemini; please place client_secret_*.json there')
    sys.exit(1)
csf = files[0]
with open(csf, 'r', encoding='utf-8') as f:
    data = json.load(f)
if 'installed' in data:
    cfg = data['installed']
elif 'web' in data:
    cfg = data['web']
else:
    cfg = data
client_id = cfg.get('client_id')
client_secret = cfg.get('client_secret')
if not client_id:
    print('client_id not found in client_secret file')
    sys.exit(1)

# PKCE helpers
def b64url_encode(b: bytes) -> str:
    return base64.urlsafe_b64encode(b).rstrip(b'=').decode('ascii')

def make_code_verifier() -> str:
    return b64url_encode(secrets.token_bytes(32))

def make_code_challenge(ver: str) -> str:
    h = hashlib.sha256(ver.encode('ascii')).digest()
    return b64url_encode(h)

code_verifier = make_code_verifier()
code_challenge = make_code_challenge(code_verifier)

params = {
    'client_id': client_id,
    'redirect_uri': REDIRECT_URI,
    'response_type': 'code',
    'scope': ' '.join(SCOPES),
    'access_type': 'offline',
    'prompt': 'consent',
    'code_challenge': code_challenge,
    'code_challenge_method': 'S256'
}
url = 'https://accounts.google.com/o/oauth2/v2/auth?' + urlparse.urlencode(params)
print('Opening browser for authorization. If it does not open, visit this URL:')
print(url)

# HTTP server to catch redirect
class Handler(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        parsed = urlparse.urlparse(self.path)
        qs = urlparse.parse_qs(parsed.query)
        if 'code' in qs:
            code = qs['code'][0]
            # exchange token
            token = exchange_code(code)
            # write response
            self.send_response(200)
            self.send_header('Content-type', 'text/html')
            self.end_headers()
            self.wfile.write(b'<html><body><h2>Authorization successful. You may close this tab.</h2></body></html>')
            print('Token response saved to:', OUTFILE)
            # stop server
            threading.Thread(target=httpd.shutdown).start()
        else:
            self.send_response(400)
            self.end_headers()

def exchange_code(code: str):
    token_url = 'https://oauth2.googleapis.com/token'
    data = {
        'code': code,
        'client_id': client_id,
        'client_secret': client_secret,
        'redirect_uri': REDIRECT_URI,
        'grant_type': 'authorization_code',
        'code_verifier': code_verifier
    }
    resp = requests.post(token_url, data=data)
    try:
        resp.raise_for_status()
    except Exception as e:
        print('Token exchange failed:', resp.status_code, resp.text)
        return None
    j = resp.json()
    with open(OUTFILE, 'w', encoding='utf-8') as f:
        json.dump(j, f, indent=2)
    return j

# Start server and open browser
def open_in_chrome(url, chrome_path=None, profile=None):
    if not chrome_path:
        webbrowser.open(url)
        return
    args = [chrome_path, '--new-window']
    if profile:
        args.append(f'--profile-directory={profile}')
    args.append(url)
    try:
        subprocess.Popen(args)
    except Exception as e:
        print('Failed to open Chrome, falling back to default browser:', e)
        webbrowser.open(url)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--chrome-path', help='Path to chrome executable, e.g. C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
    parser.add_argument('--profile', help='Chrome profile directory name (Default, Profile 1, ...)')
    args = parser.parse_args()

    with socketserver.TCPServer(('127.0.0.1', PORT), Handler) as httpd:
        # prefer explicit chrome if provided
        if args.chrome_path:
            print('Opening Chrome for authorization...')
            open_in_chrome(url, chrome_path=args.chrome_path, profile=args.profile)
        else:
            webbrowser.open(url)
        print('Listening on', REDIRECT_URI)
        httpd.serve_forever()
