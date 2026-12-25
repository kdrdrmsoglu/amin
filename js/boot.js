// İlk çizimden önce temayı uygular; dosya çift tıklanarak açıldıysa ne yapılacağını söyler.
(function () {
  var d = document.documentElement, k = {};
  try { k = JSON.parse(localStorage.getItem('amin:v1')) || {}; } catch (e) { /* kayıt yok */ }
  d.dataset.theme = k.tema === 'koyu' || (k.tema !== 'acik' && matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
  d.dataset.text = k.yazi || 'normal';
  if (location.protocol === 'file:') document.addEventListener('DOMContentLoaded', function () {
    document.getElementById('acilis').textContent = 'Âmin, dosyaya çift tıklayarak çalışmaz. GitHub Pages adresinden açın.';
  });
})();
