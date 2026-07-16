export default function initScrollReveal() {
  if (typeof window === 'undefined' || !('IntersectionObserver' in window))
    return;

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const el = entry.target;
        if (entry.isIntersecting) {
          el.classList.add('in-view');
          // stop observing once revealed
          io.unobserve(el);
        }
      });
    },
    { threshold: 0.12 },
  );

  const observeElements = (root = document) => {
    root.querySelectorAll('.stagger, .animate-fade-up').forEach((el) => {
      // avoid re-observing
      if (el.__srObserved) return;
      el.__srObserved = true;
      io.observe(el);
    });
  };

  // Initial scan
  observeElements();

  // Watch for new elements added to the DOM (e.g. route changes)
  const mo = new MutationObserver(() => observeElements());
  mo.observe(document.body, { childList: true, subtree: true });
}
