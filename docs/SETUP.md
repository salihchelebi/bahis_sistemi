# bahis_sistemi — Kurulum ve Yayına Alma

## 1) Yerel kurulum
- Bu klasörde `git init` ve ilk commit hazırdır.
- Varsayılan branch: main; ayrıca dev, test, ui branch'leri oluşturulmuştur.

## 2) GitHub repo oluşturma
- GitHub'da public repo açın: bahis_sistemi (MIT lisansı, README ile)
- Remote ekleyip tüm branch'leri push etmek için (gh CLI olmadan):
  - URL: https://github.com/<user>/bahis_sistemi.git
  - `pwsh -File ./ps1/create_and_push_repo.ps1 -RemoteUrl "https://github.com/<user>/bahis_sistemi.git"`

## 3) (Opsiyonel) Eski depoları silme
- gh CLI ile: `pwsh -File ./ps1/delete_repos.ps1 -Owner <user>`
- Dikkat: Geri alınamaz işlemdir.

## 4) Test
- `npm test` → smoke test

