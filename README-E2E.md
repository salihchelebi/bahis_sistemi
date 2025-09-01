Playwright E2E test

Bu repository için hızlı e2e testi:

Ön koşullar:
- Node.js yüklü (16+ önerilir)

Yerel çalıştırma:

1. Bağımlılıkları kur:

```powershell
npm install
npx playwright install --with-deps chromium
```

2. E2E testi çalıştır:

```powershell
npm run test:e2e
```

Ne test ediyor:
- `futbol/ui.html` sayfasını küçük bir local sunucu üzerinden açar
- `js/analyze_local_bind.js` scriptini enjekte eder
- örnek `inx` verisini doldurur, analiz butonunu tetikler
- tabloya satır eklenmesini ve `#anax-heartbeat` gösterimini doğrular

CI entegrasyonu için `.github/workflows/e2e.yml` dosyası eklenmiştir.
