/**
 * Auth Service - NavigatorUSA CRM
 * USA COMMERCE — Autenticação real via API + JWT + Guard de Rota
 */

class AuthService {
  constructor() {
    this.tokenKey = 'navusa_auth_token';
    this.userKey  = 'navusa_auth_user';
    this._guardRoute();
  }

  // ── Guard: redireciona para login se não autenticado ──────────────────────
  _guardRoute() {
    const isLoginPage = window.location.pathname.includes('login.html');
    if (isLoginPage) {
      // Se já logado e tentou acessar /login.html → manda pro app
      if (this.isAuthenticated()) {
        window.location.replace('/');
      }
      return;
    }
    // Qualquer outra página: exige autenticação
    if (!this.isAuthenticated()) {
      window.location.replace('/login.html');
    }
  }

  // ── Verifica se há sessão válida ──────────────────────────────────────────
  isAuthenticated() {
    const token = this.getToken();
    const user  = this._getRawUser();
    if (!token || !user) return false;

    // Valida a expiração do token JWT (decode simples, sem verificação de assinatura no client)
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      if (payload.exp && Date.now() / 1000 > payload.exp) {
        this._clearSession();
        return false;
      }
    } catch { return false; }

    return true;
  }

  // ── Login real via API ────────────────────────────────────────────────────
  async login(email, password) {
    try {
      const res = await fetch('/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json();
      if (data.success) {
        this._saveSession(data.token, data.user);
        return { success: true, user: data.user };
      }
      return { success: false, message: data.message || 'Credenciais inválidas.' };
    } catch (e) {
      return { success: false, message: 'Servidor indisponível. Tente novamente.' };
    }
  }

  // ── Logout ────────────────────────────────────────────────────────────────
  logout() {
    this._clearSession();
    window.location.replace('/login.html');
  }

  // ── Retorna o usuário atual ───────────────────────────────────────────────
  getCurrentUser() {
    return this._getRawUser();
  }

  // ── Token para headers de API ─────────────────────────────────────────────
  getToken() {
    return localStorage.getItem(this.tokenKey);
  }

  // ── Retorna headers prontos para fetch ───────────────────────────────────
  getAuthHeaders() {
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${this.getToken()}`,
    };
  }

  // ── Fetch autenticado (wrapper conveniente) ──────────────────────────────
  async apiFetch(url, options = {}) {
    const res = await fetch(url, {
      ...options,
      headers: { ...this.getAuthHeaders(), ...(options.headers || {}) },
    });
    if (res.status === 401) {
      this._clearSession();
      window.location.replace('/login.html');
      return null;
    }
    if (res.status === 403) {
      console.warn(`[Access Denied 403] ${url}`);
      return { success: false, status: 403, message: 'Acesso não permitido para o seu perfil.' };
    }
    return res.json();
  }


  // ── Privados ─────────────────────────────────────────────────────────────
  _saveSession(token, user) {
    localStorage.setItem(this.tokenKey, token);
    localStorage.setItem(this.userKey, JSON.stringify(user));
  }

  _clearSession() {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
  }

  _getRawUser() {
    try { return JSON.parse(localStorage.getItem(this.userKey)); }
    catch { return null; }
  }
}

window.authService = new AuthService();
