document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('login-form');
    const errorMessage = document.getElementById('error-message');
    const bypassMessage = document.getElementById('bypass-message');
    let loginAttempts = 0;

    // IP beyaz listede ise formu gizle ve mesaj göster
    // Bu kontrol normalde sunucu taraflı yapılır ve sunucu bir bayrak döner.
    // Bu örnekte, istemci tarafında basit bir simülasyon yapıyoruz.
    // Gerçekte, server.js'den gelen yanıta göre bu bölüm çalışmalıdır.
    fetch('/auth/check-ip') // Böyle bir endpoint olmadığını varsayıyoruz, sadece konsept için
        .then(response => response.json())
        .then(data => {
            if (data.whitelisted) {
                form.style.display = 'none';
                bypassMessage.style.display = 'block';
                setTimeout(() => {
                    window.location.href = '/ui.html';
                }, 2000);
            }
        }).catch(() => {
            // IP kontrolü başarısız olursa normal login akışı devam eder
        });


    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        errorMessage.textContent = '';

        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());

        try {
            const response = await fetch('/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data),
            });

            if (response.ok) {
                window.location.href = '/ui.html';
            } else {
                loginAttempts++;
                const errorText = await response.text();
                errorMessage.textContent = errorText;

                if (loginAttempts >= 3) {
                    // 3 başarısız denemeden sonra güvenlik sorularını göster
                    showSecurityQuestions();
                }
            }
        } catch (error) {
            errorMessage.textContent = 'Sunucuya bağlanırken bir hata oluştu.';
        }
    });

    function showSecurityQuestions() {
        // Formu temizle ve güvenlik sorularını ekle
        form.innerHTML = '<h3>Güvenlik Soruları</h3><p>Devam etmek için lütfen aşağıdaki soruyu yanıtlayın.</p>';
        // Örnek bir güvenlik sorusu
        const question = document.createElement('div');
        question.innerHTML = `
            <label for="security-q">Annenizin kızlık soyadı nedir?</label>
            <input type="text" id="security-q" name="security-q" required>
            <button type="button" onclick="alert('Bu özellik henüz tamamlanmadı.')">Doğrula</button>
        `;
        form.appendChild(question);
    }
});

try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-23:59:59'; module.exports.__edited_by='iter-batch-92'; } }catch(e){}
