/** Prints only `element`: print styles hide everything else while `body.is-printing` is set. */
export const printElement = (element: HTMLElement | null): void => {
  if (!element) return;
  element.classList.add('print-target');
  document.body.classList.add('is-printing');
  const cleanUp = () => {
    element.classList.remove('print-target');
    document.body.classList.remove('is-printing');
    window.removeEventListener('afterprint', cleanUp);
  };
  window.addEventListener('afterprint', cleanUp);
  window.print();
};
