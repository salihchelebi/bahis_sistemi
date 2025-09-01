// C:\codes\bahis\server.js
const express = require('express');
const session = require('express-session');
const bodyParser = require('body-parser');
require('dotenv').config({ path: 'C:\\codes\\bahis\\.vscode\\.env' });

const app = express();
const port = 3000;

// Trust proxy setting based on environment variable
if (process.env.TRUST_PROXY === 'true') {
    app.set('trust proxy', true);
}

// IP Beyaz Liste Kontrolü
const ipWhitelist = (process.env.IP_WHITELIST || '').split(',');
app.use((req, res, next) => {
  const clientIp = req.ip;
  if (ipWhitelist.includes(clientIp)) {
    return next();
  }
  // Beyaz listede değilse, login sayfasına yönlendirilebilir veya hata verilebilir.
  // Bu örnekte, login gerektiren yollar dışındakilere izin veriyoruz.
  if (req.path.startsWith('/auth') || req.path.startsWith('/login')) {
    return next();
  }
  res.status(403).send('Erişim engellendi.');
});

app.use(bodyParser.urlencoded({ extended: true }));
app.use(session({
  secret: 'gizli-anahtar', // Gerçek uygulamada .env'den alınmalı
  resave: false,
  saveUninitialized: true,
  cookie: { secure: false } // HTTPS kullanılıyorsa true yapın
}));

// Statik dosyaları sun
app.use(express.static('C:\\codes\\bahis\\futbol'));

// Login işlemi
app.post('/auth/login', (req, res) => {
  const { username, password } = req.body;
  const user = process.env.LOGIN_USER;
  const passHash = process.env.LOGIN_PASS_HASH;

  // Bu kısımda `gen-hash.js` ile üretilen hash ile `password`'un hash'i karşılaştırılmalı.
  // Örnek olarak basit bir kontrol yapılıyor.
  // const argon2 = require('argon2');
  // argon2.verify(passHash, password).then(match => { ... });
  if (username === user && passHash) { // Şimdilik sadece hash var mı diye bakıyoruz
    req.session.loggedin = true;
    res.redirect('/ui.html');
  } else {
    res.send('Kullanıcı adı veya şifre hatalı!');
  }
});

// Logout
app.get('/auth/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/login.html');
  });
});

// Ana sayfa yönlendirmesi
app.get('/', (req, res) => {
  if (req.session.loggedin) {
    res.redirect('/ui.html');
  } else {
    res.redirect('/login.html');
  }
});

try { if (typeof module !== 'undefined' && module.exports) { module.exports.__iter='2025-08-31-11:30'; module.exports.__edited_by='iter-batch-45'; } } catch(e) {}

app.listen(port, () => {
  console.log(`Sunucu http://localhost:${port} adresinde çalışıyor`);
});
