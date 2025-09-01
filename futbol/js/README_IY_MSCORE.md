IY_MSCORE - Quick dev notes

Bu belge IY_MSCORE zenginleştirme optimizasyonları için adımlar ve nasıl test edileceğini açıklar.

Kısa test örneği:
1) Kısa JSON giriş oluşturun:
```
{
  "state": {"minute":10, "score":{"home":0,"away":0}, "reds": {"home":0,"away":0}},
  "MS": [2.4,3.1,2.9],
  "FT_OU": { "over":1.95, "under":1.85, "line":2.5 }
}
```
2) Node REPL veya küçük script ile `calculateHTFT(inputs)` çağırıp çıktıyı doğrulayın.

Flags:
- paramsOverride.kMax: kombinasyon üst sınırı
- paramsOverride.pThreshold: early-exit eşiği
- paramsOverride.progressCb: progress callback fonksiyonu

Örnek çalışma:
```
const { calculateHTFT } = require('./ilkYari_Mac_Skoru.js');
const res = calculateHTFT(sampleInputs);
console.log(res);
```
