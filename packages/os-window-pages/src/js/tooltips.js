export function initTooltips() {
  const tooltips = Array.from(document.querySelectorAll('.info-tooltip'));
  if (tooltips.length === 0) {
    return;
  }

  const closeAllTooltips = (except = null) => {
    for (const tooltip of tooltips) {
      if (tooltip === except) {
        continue;
      }
      tooltip.classList.remove('is-open');
      tooltip.setAttribute('aria-expanded', 'false');
    }
  };

  for (const tooltip of tooltips) {
    tooltip.addEventListener('click', (event) => {
      event.stopPropagation();
      const willOpen = !tooltip.classList.contains('is-open');
      closeAllTooltips(willOpen ? tooltip : null);
      tooltip.classList.toggle('is-open', willOpen);
      tooltip.setAttribute('aria-expanded', String(willOpen));
    });
  }

  const handleOutsideInteraction = (event) => {
    const { target } = event;
    if (target instanceof Element && target.closest('.info-tooltip')) {
      return;
    }
    closeAllTooltips();
  };

  document.addEventListener('pointerdown', handleOutsideInteraction);
  document.addEventListener('click', handleOutsideInteraction);

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') {
      return;
    }
    closeAllTooltips();
    if (
      document.activeElement instanceof HTMLElement
      && document.activeElement.classList.contains('info-tooltip')
    ) {
      document.activeElement.blur();
    }
  });
}
