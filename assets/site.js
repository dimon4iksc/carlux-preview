(function () {
  var d = document.getElementById('drw'), b = document.querySelector('.burger');
  function set(open) {
    d.classList.toggle('open', open); d.setAttribute('aria-hidden', open ? 'false' : 'true');
    b && b.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.documentElement.style.overflow = open ? 'hidden' : '';
  }
  b && b.addEventListener('click', function () { set(true); });
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-dclose]')) { e.preventDefault(); set(false); }
    var m = e.target.closest('[data-open-menu]'); if (m) { e.preventDefault(); set(true); }
    if (e.target.closest('.drw [data-book]')) set(false);
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
  window.addEventListener('resize', function () { if (innerWidth > 900 && d.classList.contains('open')) set(false); });

  // calculator on home
  var cs = document.getElementById('cs'), cc = document.getElementById('cc');
  if (cs && window.CarLuxBook) {
    var B = window.CarLuxBook;
    var u = function () { var v = B.PRICES[cs.value]; document.getElementById('cr').textContent = B.fmt(v.p[cc.value], v.unit); document.getElementById('cb').dataset.book = cs.value; };
    cs.onchange = cc.onchange = u; u();
  }
})();
