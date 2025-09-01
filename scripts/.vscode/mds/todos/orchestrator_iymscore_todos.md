# Orchestrator / IY_MSCORE - 2-Dakika Görevleri

Bu dosya, IY_MSCORE ağır hesaplamasını küçük adımlara bölmek için hazırlanmış bir iş listesi. Her görev yaklaşık 2 dakika çalışmada tamamlanabilir olmalıdır.

1. İndeksleme: En çok zaman alan 10 maç tanımını listeden çıkar (örnek 50 -> top 10)
2. Poisson cache: `poisPMF` memoization'u test et (k=0..10)
3. KMAX param: `paramsOverride.kMax` ile küçük değerlerde test et (k=3,5,7)
4. EARLY_THRESHOLD: küçük eşik ile grid döngüsünü kır (örnek 1e-6)
5. Loglama: Her 100 iterasyonda stderr'e progress yaz
6. Collector: ilk 50 örnekten 10 tanesini ayıkla ve `artifacts/iymscore_samples.json` yaz
7. Paralelleştirme: Node worker veya child_process ile 2 paralel iş parçacığı dene
8. Girdi filtresi: Çok uzun inputları önceden reddet (>= 2000 karakter)
9. Test script: Küçük, deterministic input ile entegre test yaz
10. Rapor: Her adım tamamlandığında `mds/tasks/basarili-basarisiz.md`'ye kayıt ekle
