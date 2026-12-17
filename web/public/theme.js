// Sets light/dark before first paint (external file so the CSP can stay strict).
(function () {
  var t = 'system';
  try { t = localStorage.getItem('eu-integration:theme') || 'system'; } catch (e) {}
  var dark = t === 'dark' || (t === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.classList.toggle('dark', dark);
})();
