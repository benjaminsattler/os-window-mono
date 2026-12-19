export function initAnchors() {
  const headings = document.querySelectorAll('[data-anchor][id]');
  for (const heading of headings) {
    if (heading.querySelector('.headline-anchor')) {
      continue;
    }
    const anchor = document.createElement('a');
    anchor.setAttribute('href', `#${heading.getAttribute('id')}`);
    anchor.classList.add('headline-anchor');
    anchor.setAttribute('title', 'Direct link to this anchor');
    anchor.textContent = '#';
    heading.insertBefore(anchor, heading.firstChild);
  }
}
