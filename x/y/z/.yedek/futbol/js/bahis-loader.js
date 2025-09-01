
document.addEventListener('DOMContentLoaded', () => {
  const input = document.getElementById('src-input');
  if (input) {
    fetch('txt/xx-bahis-oranlari.txt')
      .then(response => response.text())
      .then(text => {
        input.value = text;
        // Dispatch input event to trigger updates
        input.dispatchEvent(new Event('input', { bubbles: true }));
      })
      .catch(err => console.error('Bahis oranları yüklenemedi:', err));
  }
});
