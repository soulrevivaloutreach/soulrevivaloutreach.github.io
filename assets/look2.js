// Shared by every page.
// Lets the waves rest whenever they are off the screen, so phones have less to do.
if ('IntersectionObserver' in window) {
  const look = new IntersectionObserver(all => all.forEach(e => e.target.classList.toggle('rest', !e.isIntersecting)), { rootMargin: '80px' });
  document.querySelectorAll('.wv').forEach(e => look.observe(e));
}
// Once someone has signed in on this phone, "Join" in the menu becomes "Me". Only a small mark is kept, no details.
window.sroMember = () => {
  let on = false; try { on = !!localStorage.getItem('sro-in'); } catch {}
  document.documentElement.classList.toggle('member', on);
  const a = document.querySelector('.shell .join'); if (!a) return;
  a.lastChild.data = on ? 'Me' : 'Join';
  a.querySelector('svg').innerHTML = on ? '<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500a7.500 7.500 0 0 1 15 0"/>' : '<circle cx="9" cy="9" r="3.200"/><path d="M3 19a6 6 0 0 1 12 0M15.500 6.200a3 3 0 0 1 0 5.600M17.500 14.200A6 6 0 0 1 21 19"/>';
};
window.sroMember();
// In Firefox on phones the body does the scrolling (see look3.css), so "go to the top" must move the body.
if (getComputedStyle(document.documentElement).overflowY === 'hidden') window.scrollTo = (x, y) => document.body.scroll(x, y);
