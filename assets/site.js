// Shared by every page. Lets the waves rest whenever they are off the screen, so phones have less to do.
if ('IntersectionObserver' in window) {
  const look = new IntersectionObserver(all => all.forEach(e => e.target.classList.toggle('rest', !e.isIntersecting)), { rootMargin: '80px' });
  document.querySelectorAll('.sea, .sun').forEach(e => look.observe(e));
}
