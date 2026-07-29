/**
 * Notification Service - NavigatorUSA
 * Gerencia notificações nativas no Android, vibração e alertas Toast no tablet
 */

class NotificationService {
  constructor() {
    this.hasPermission = false;
    this.requestPermission();
  }

  async requestPermission() {
    if ('Notification' in window) {
      if (Notification.permission === 'granted') {
        this.hasPermission = true;
      } else if (Notification.permission !== 'denied') {
        const perm = await Notification.requestPermission();
        this.hasPermission = perm === 'granted';
      }
    }
  }

  sendPushAlert(title, body, icon = 'favicon.ico') {
    // 1. Notificação Nativa do Android (se concedida)
    if (this.hasPermission && 'Notification' in window) {
      try {
        new Notification(title, {
          body,
          icon,
          badge: icon,
          vibrate: [200, 100, 200] // Padrão de vibração no tablet
        });
      } catch (e) {
        console.warn('Alerta nativo PWA não pôde ser exibido:', e);
      }
    }

    // 2. Notificação In-App (Toast Visual)
    this.showToast(title, body);

    // 3. Feedback Tátil no Tablet Android
    if (navigator.vibrate) {
      navigator.vibrate([150, 75, 150]);
    }
  }

  showToast(title, message) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `
      <i data-lucide="bell" style="color: var(--accent-cyan);"></i>
      <div>
        <strong>${title}</strong>
        <p style="font-size: 0.8rem; color: var(--text-muted); margin-top: 2px;">${message}</p>
      </div>
    `;

    container.appendChild(toast);
    if (window.lucide) lucide.createIcons();

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      setTimeout(() => toast.remove(), 300);
    }, 4000);
  }
}

window.notificationService = new NotificationService();
window.showToast = (title, msg) => window.notificationService.showToast(title, msg);
