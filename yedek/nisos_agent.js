// Telif Hakkı © 2025 Salih Çelebi
// Ticari kullanım yasaktır.
// Dosya: nisos_agent.js
// Konum: C:\codes\bahis\yedek\nisos_agent.js
#!/usr/bin/env node
// Basit ajan stub: Plan dosyasını okur gibi yapar ve başarılı çıkar (CommonJS sürüm).
const fs = require('fs');

const args = process.argv.slice(2);
const planIdx = args.indexOf('--plan');
const plan = planIdx >= 0 ? args[planIdx + 1] : undefined;
console.log('🤖 nisos_agent çalıştı. Plan:', plan || '(yok)');
if (plan && fs.existsSync(plan)) {
  const size = fs.statSync(plan).size;
  console.log('📦 Plan bulundu, boyut:', size, 'bayt');
} else if (plan) {
  console.log('⚠️ Plan yolu bulunamadı, devam ediliyor.');
}
console.log('✅ Ajan görevleri başarıyla tamamladı (stub).');
process.exit(0);
