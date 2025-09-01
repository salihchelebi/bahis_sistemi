from flask import Flask, send_from_directory, jsonify
import os

app = Flask(__name__, static_folder='static')

@app.route('/')
def index():
    return send_from_directory(app.static_folder, 'verify.html')

@app.route('/verify-click')
def verify_click():
    # Basit doğrulama: tıklanınca JSON döner
    return jsonify({'status':'out','message':'Verification click received'})

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5005))
    app.run(host='127.0.0.1', port=port)
