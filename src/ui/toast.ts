let toastEl: HTMLDivElement | null = null;
let hideTimer: number | null = null;

export function showToast(message: string, duration = 1300): void {
  if (!toastEl) {
    toastEl = document.createElement('div');
    toastEl.className = 'toast';
    document.body.appendChild(toastEl);
  }
  toastEl.textContent = message;
  toastEl.classList.add('toast-visible');
  if (hideTimer !== null) window.clearTimeout(hideTimer);
  hideTimer = window.setTimeout(() => {
    toastEl?.classList.remove('toast-visible');
    hideTimer = null;
  }, duration);
}
