// C:\codes\bahis\gen-hash.js
const argon2 = require('argon2');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

rl.question('Hash\'lenecek şifreyi girin: ', async (password) => {
  try {
    const hash = await argon2.hash(password);
    console.log('Argon2 Hash:');
    console.log(hash);
    console.log('\nBu hash\'i .env dosyasındaki LOGIN_PASS_HASH değişkenine kopyalayın.');
  } catch (err) {
    console.error('Hash oluşturulurken hata:', err);
  } finally {
    rl.close();
  }
});

try { if (typeof module !== 'undefined' && module.exports) { module.exports.__iter='2025-08-31-06:05'; module.exports.__edited_by='iter-batch-35'; } } catch(e) {}
