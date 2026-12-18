export type ToastType = 'success' | 'warning' | 'error' | 'info';

const TOAST_DISMISS_MS = 2600;

function createToastIcon(type: ToastType): SVGSVGElement {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('aria-hidden', 'true');

  const colorClass =
    type === 'success'
      ? 'text-[#7DD3A8]'
      : type === 'warning'
      ? 'text-[#E6C27A]'
      : type === 'error'
      ? 'text-[#F28B82]'
      : 'text-[#D4C3A6]';
  svg.setAttribute('class', `w-4 h-4 shrink-0 ${colorClass}`);

  const path = document.createElementNS(ns, 'path');
  path.setAttribute('stroke-linecap', 'round');
  path.setAttribute('stroke-linejoin', 'round');
  path.setAttribute('stroke-width', '2');

  if (type === 'success') {
    path.setAttribute('d', 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z');
  } else if (type === 'warning') {
    path.setAttribute(
      'd',
      'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z'
    );
  } else if (type === 'error') {
    path.setAttribute(
      'd',
      'M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z'
    );
  } else {
    path.setAttribute(
      'd',
      'M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z'
    );
  }

  svg.appendChild(path);
  return svg;
}

function createCloseIcon(): SVGSVGElement {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('class', 'w-3.5 h-3.5');
  svg.setAttribute('aria-hidden', 'true');

  const path = document.createElementNS(ns, 'path');
  path.setAttribute('stroke-linecap', 'round');
  path.setAttribute('stroke-linejoin', 'round');
  path.setAttribute('stroke-width', '2');
  path.setAttribute('d', 'M6 18L18 6M6 6l12 12');
  svg.appendChild(path);
  return svg;
}

export function showToast(message: string, type: ToastType = 'success') {
  let container = document.getElementById('global-toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'global-toast-container';
    container.setAttribute('role', 'status');
    container.setAttribute('aria-live', 'polite');
    container.className =
      'fixed bottom-5 left-4 right-4 sm:left-5 sm:right-auto sm:max-w-sm z-[9999] flex flex-col gap-2 font-sans pointer-events-none';
    document.body.appendChild(container);
  }

  const borderClass =
    type === 'success'
      ? 'border-[#2F5D46]/80'
      : type === 'warning'
      ? 'border-[#B7A486]/80'
      : type === 'error'
      ? 'border-[#A63A32]'
      : 'border-[#F7F4ED]/20';

  const toast = document.createElement('div');
  toast.className = `flex items-center gap-3 px-4 py-3 rounded-lg border ${borderClass} bg-[#232522] text-[#F7F4ED] shadow-lg translate-y-3 opacity-0 transition-all duration-200 pointer-events-auto`;

  const textSpan = document.createElement('span');
  textSpan.className = 'flex-1 text-xs sm:text-sm font-medium leading-snug text-[#F7F4ED]';
  textSpan.textContent = message;

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.setAttribute('aria-label', 'Dismiss notification');
  closeBtn.className =
    'text-[#F7F4ED]/60 hover:text-[#F7F4ED] transition-colors pointer-events-auto shrink-0 cursor-pointer p-0.5';
  closeBtn.appendChild(createCloseIcon());

  toast.appendChild(createToastIcon(type));
  toast.appendChild(textSpan);
  toast.appendChild(closeBtn);
  container.appendChild(toast);

  requestAnimationFrame(() => {
    toast.classList.remove('translate-y-3', 'opacity-0');
    toast.classList.add('translate-y-0', 'opacity-100');
  });

  let dismissed = false;
  const dismiss = () => {
    if (dismissed) return;
    dismissed = true;
    toast.classList.remove('translate-y-0', 'opacity-100');
    toast.classList.add('translate-y-3', 'opacity-0');
    setTimeout(() => {
      if (container && toast.parentNode === container) {
        container.removeChild(toast);
      }
      if (container && container.children.length === 0 && container.parentNode) {
        document.body.removeChild(container);
      }
    }, 220);
  };

  closeBtn.addEventListener('click', dismiss);
  setTimeout(dismiss, TOAST_DISMISS_MS);
}
