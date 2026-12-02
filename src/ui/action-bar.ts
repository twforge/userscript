/** Adds a button to the footer bar of the incomings overview, next to "Anzeige einstellen". Once per id. */
export function addActionButton(id: string, label: string, onClick: () => void): void {
  const container = window.document.getElementById('btn_configure_label')?.parentElement;
  if (!container || window.document.getElementById(id)) return;

  container.classList.add('twf-action-bar');
  const button = window.document.createElement('a');
  button.id = id;
  button.className = 'btn twf-action';
  button.href = '#';
  button.textContent = label;
  button.addEventListener('click', (event) => {
    event.preventDefault();
    onClick();
  });
  container.appendChild(button);
}
