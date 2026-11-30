(function () {
  var shareBtn = document.getElementById('share-btn');
  var toast = document.getElementById('toast');
  var toastTimer;

  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 2600);
  }

  function copyLink() {
    var url = window.location.href;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(function () {
        showToast('Enlace copiado al portapapeles');
      }).catch(function () { fallbackCopy(url); });
    } else {
      fallbackCopy(url);
    }
  }

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); showToast('Enlace copiado al portapapeles'); }
    catch (e) { showToast('No se pudo copiar el enlace'); }
    document.body.removeChild(ta);
  }

  if (shareBtn) {
    shareBtn.addEventListener('click', function () {
      var data = {
        title: 'Kompra+ | Tarjeta de Presentación',
        text: 'Conoce Kompra+ - Compra hoy, paga en cuotas.',
        url: window.location.href
      };
      if (navigator.share) {
        navigator.share(data).catch(function (err) {
          if (err.name !== 'AbortError') copyLink();
        });
      } else {
        copyLink();
      }
    });
  }

  document.querySelectorAll('a[href^="http"]').forEach(function (a) {
    a.addEventListener('click', function () {
      a.style.opacity = '0.7';
      setTimeout(function () { a.style.opacity = ''; }, 300);
    });
  });
})();
