# IY_MSCORE - 2-minute incremental TODOs

Bu dosya, `IY_MSCORE` enrich adımını küçük, ~2 dakikalık parçalara bölünmüş görevler olarak listeler.
Her görev bağımsız çalışıp ilerleme sağlamalı; tam optimize edilmiş pipeline daha sonra birleştirilecek.

1) Parse örnekleri topla ve limit uygula (2dk)
- Amaç: Gerçek metinden 50 örnek çek ve kombinasyon sayısını ölç.
- Çıktı: örnek_count.txt

2) Kupalama: kombinasyon üst sınırını belirle (2dk)
- Amaç: kMax parametresini 7'den 5'e düşür ve hız testi yap.
- Çıktı: perf_kmax_5.txt

3) Önbellek: small memoization ekle (2dk)
- Amaç: sık hesaplanan faktöriyeller ve PMF hesaplarını cache'e al.
- Çıktı: memo_patch.diff

4) Early exit: düşük öncelikli kombinasyonları at (2dk)
- Amaç: düşük olasılıklı branch'leri p<1e-6 altında kes.
- Çıktı: earlyexit_patch.diff

5) Paralel küçük bloklar: grup bazlı hesap modülü (2dk)
- Amaç: kombinasyonları grupla ve küçük bloklarda sırayla işle.
- Çıktı: parallel_blocker_patch.diff

6) İzleme/log: ilerleme yüzdesi ekle (2dk)
- Amaç: uzun yürüyüşlerde progress message yazsın.
- Çıktı: progress_logs_patch.diff

7) Test-run: küçük örnekle tam enrich (2dk)
- Amaç: yeni optimizasyon ile enrich tamamlığını doğrula.
- Çıktı: test_result.json

8) İntegrasyon: orchestrator light-mode toggle ile test et (2dk)
- Amaç: flag ile enrich atlama/çalıştırma doğrulansın.
- Çıktı: integration_log.txt

9) Cleanup: TODO entegrasyon kodunu yorumla/geliştir (2dk)
- Amaç: TODO'ları kaldır ve kodu düzenle.
- Çıktı: final_patch.diff

10) Dokümantasyon: küçük kullanım notu yaz (2dk)
- Amaç: nasıl test edileceğini ve hangi flag'ların olduğunu belirt.
- Çıktı: README_IY_MSCORE.md
