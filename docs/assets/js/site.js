// Pankti corporate site. Progressive enhancement only: the page is complete
// without this file. Everything here is optional behaviour.

(() => {
  const masthead = document.querySelector('.masthead');

  if (masthead) {
    const update = () => {
      masthead.classList.toggle('masthead--scrolled', window.scrollY > 8);
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
  }

  const lab = document.querySelector('.lab');

  if (lab) {
    const panel = lab.querySelector('.lab__panel');
    const readout = lab.querySelector('.lab__readout');
    const buttons = Array.from(lab.querySelectorAll('.lab__button'));

    // Pixel gap per millimetre. The panel is a screen preview, so the scale is
    // fixed rather than physical.
    const pixelsPerMillimetre = 3.8;

    const setRuling = (millimetres) => {
      panel.style.setProperty('--rule-gap', `${millimetres * pixelsPerMillimetre}px`);

      for (const button of buttons) {
        button.setAttribute('aria-pressed', String(button.dataset.ruling === String(millimetres)));
      }

      readout.textContent = `${millimetres} millimetre ruling`;
    };

    for (const button of buttons) {
      button.addEventListener('click', () => setRuling(Number(button.dataset.ruling)));
    }
  }
})();
