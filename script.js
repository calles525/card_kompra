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

  function captureCard() {
    var node = document.getElementById('share-card');
    if (!node || typeof html2canvas === 'undefined') return Promise.resolve(null);
    return html2canvas(node, {
      backgroundColor: '#121F45',
      scale: 2,
      useCORS: true,
      logging: false
    }).then(function (canvas) {
      return new Promise(function (resolve) {
        canvas.toBlob(function (blob) { resolve(blob); }, 'image/png');
      });
    }).catch(function () {
      return null;
    });
  }

  if (shareBtn) {
    shareBtn.addEventListener('click', function () {
      var data = {
        title: 'Kompra+ | Tarjeta de Presentación',
        text: 'Conoce Kompra+ - Compra hoy, paga en cuotas.',
        url: window.location.href
      };
      showToast('Preparando tarjeta...');
      captureCard().then(function (blob) {
        var file = null;
        if (blob) file = new File([blob], 'kompra-tarjeta.png', { type: 'image/png' });
        if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
          data.files = [file];
        }
        if (navigator.share) {
          return navigator.share(data).catch(function (err) {
            if (err && err.name !== 'AbortError') copyLink();
          });
        }
        if (file) {
          var a = document.createElement('a');
          a.href = URL.createObjectURL(file);
          a.download = 'kompra-tarjeta.png';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(a.href);
          showToast('Tarjeta descargada');
          return;
        }
        copyLink();
      });
    });
  }

  document.querySelectorAll('a[href^="http"]').forEach(function (a) {
    a.addEventListener('click', function () {
      a.style.opacity = '0.7';
      setTimeout(function () { a.style.opacity = ''; }, 300);
    });
  });

  var carousel = document.querySelector('.carousel');
  if (carousel) {
    var track = carousel.querySelector('.carousel-track');
    var slides = carousel.querySelectorAll('.carousel-slide');
    var dots = carousel.querySelectorAll('.carousel-dot');
    var index = 0;
    var timer;
    var startX = 0;
    var deltaX = 0;
    var dragging = false;

    function showSlide(i) {
      index = (i + slides.length) % slides.length;
      slides.forEach(function (s, n) { s.classList.toggle('is-active', n === index); });
      dots.forEach(function (d, n) {
        var active = n === index;
        d.classList.toggle('is-active', active);
        d.setAttribute('aria-current', active ? 'true' : 'false');
      });
    }

    function start() {
      clearInterval(timer);
      timer = setInterval(function () { showSlide(index + 1); }, 10000);
    }

    dots.forEach(function (dot, i) {
      dot.addEventListener('click', function () {
        showSlide(i);
        start();
      });
    });

    function onStart(x) { dragging = true; startX = x; deltaX = 0; clearInterval(timer); }
    function onMove(x) { if (dragging) deltaX = x - startX; }
    function onEnd() {
      if (!dragging) return;
      dragging = false;
      if (Math.abs(deltaX) > 40) showSlide(index + (deltaX < 0 ? 1 : -1));
      start();
    }

    var lightbox = document.getElementById('lightbox');
    var lightboxImg = document.getElementById('lightbox-img');
    var lightboxClose = document.getElementById('lightbox-close');
    var lightboxPrev = document.getElementById('lightbox-prev');
    var lightboxNext = document.getElementById('lightbox-next');
    var wasDragged = false;

    function openLightbox(i) {
      if (!lightbox || !lightboxImg) return;
      showSlide(i);
      var img = slides[index].querySelector('img');
      lightboxImg.src = img.getAttribute('src');
      lightboxImg.alt = img.getAttribute('alt') || '';
      lightbox.classList.add('open');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      clearInterval(timer);
    }
    function closeLightbox() {
      if (!lightbox) return;
      lightbox.classList.remove('open');
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      start();
    }
    function lightboxStep(dir) {
      openLightbox(index + dir);
    }

    if (track) {
      track.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        track.setPointerCapture(e.pointerId);
        wasDragged = false;
        onStart(e.clientX);
      });
      track.addEventListener('pointermove', function (e) {
        onMove(e.clientX);
        if (Math.abs(deltaX) > 8) wasDragged = true;
      });
      track.addEventListener('pointerup', onEnd);
      track.addEventListener('pointercancel', onEnd);
      track.addEventListener('pointerleave', function () { if (dragging) onEnd(); });
      track.addEventListener('dragstart', function (e) { e.preventDefault(); });
      track.addEventListener('click', function (e) {
        if (wasDragged) return;
        var slide = e.target.closest('.carousel-slide');
        if (!slide) return;
        var i = Array.prototype.indexOf.call(slides, slide);
        if (i >= 0) openLightbox(i);
      });
    }

    if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
    if (lightboxPrev) lightboxPrev.addEventListener('click', function () { lightboxStep(-1); });
    if (lightboxNext) lightboxNext.addEventListener('click', function () { lightboxStep(1); });
    if (lightbox) {
      lightbox.addEventListener('click', function (e) {
        if (e.target === lightbox) closeLightbox();
      });
    }
    document.addEventListener('keydown', function (e) {
      if (!lightbox || !lightbox.classList.contains('open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') lightboxStep(-1);
      if (e.key === 'ArrowRight') lightboxStep(1);
    });

    start();
  }
})();
