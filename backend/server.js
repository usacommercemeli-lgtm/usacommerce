/**
 * HTTP & REST API Server - NavigatorUSA CRM
 * USA COMMERCE — Backend com autenticação JWT real + Supabase
 */

require('dotenv').config();

const http = require('http');
const fs   = require('fs');
const path = require('path');
const os   = require('os');

const { createClient } = require('@supabase/supabase-js');
const db     = require('./services/databaseService');
const bling  = require('./services/blingService');

const PORT         = process.env.PORT || 3000;
const FRONTEND_DIR = path.join(__dirname, '../frontend');

// Supabase client para verificação de tokens
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY,
  { auth: { persistSession: false, autoRefreshToken: false } }
);

// ─── MIME Types ─────────────────────────────────────────────────────────────
const MIME = {
  '.html': 'text/html; charset=UTF-8',
  '.jsx':  'text/babel; charset=UTF-8',
  '.js':   'application/javascript; charset=UTF-8',
  '.css':  'text/css; charset=UTF-8',
  '.json': 'application/json; charset=UTF-8',
  '.png':  'image/png',
  '.jpg':  'image/jpeg',
  '.svg':  'image/svg+xml',
  '.ico':  'image/x-icon',
};

// ─── Response Helpers ────────────────────────────────────────────────────────
function json(res, statusCode, body) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(body));
}

function ok(res, data = {})   { json(res, 200, { success: true,  ...data }); }
function err(res, code, msg)  { json(res, code, { success: false, message: msg }); }

// ─── Body Reader ─────────────────────────────────────────────────────────────
function readBody(req) {
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', c => raw += c);
    req.on('end', () => {
      try { resolve(JSON.parse(raw || '{}')); }
      catch { resolve({}); }
    });
  });
}

// ─── Auth Guard: verifica token Supabase Auth ─────────────────────────────────
async function requireAuth(req, res) {
  const auth  = req.headers['authorization'];
  const token = auth && auth.startsWith('Bearer ') ? auth.slice(7) : null;
  if (!token) { err(res, 401, 'Token de autenticação ausente.'); return null; }

  // Valida o token diretamente no Supabase Auth
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user) { err(res, 401, 'Token inválido ou expirado.'); return null; }

  // Busca o profile com role e dados da equipe
  const profile = await db.getProfileByAuthId(data.user.id);
  if (!profile || !profile.is_active) { err(res, 403, 'Usuário inativo ou sem perfil.'); return null; }

  return { ...data.user, ...profile };
}

function requireRole(res, user, ...roles) {
  if (!roles.includes(user.role)) {
    err(res, 403, `Acesso negado. Requer perfil: ${roles.join(' ou ')}.`);
    return false;
  }
  return true;
}

// ─── Network IPs ─────────────────────────────────────────────────────────────
function getLocalIPs() {
  const nets = os.networkInterfaces();
  const result = [];
  for (const name of Object.keys(nets)) {
    for (const net of nets[name]) {
      if (net.family === 'IPv4' && !net.internal) result.push({ name, address: net.address });
    }
  }
  return result;
}

// ─── HTTP Server ─────────────────────────────────────────────────────────────
const server = http.createServer(async (req, res) => {

  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }

  const url      = new URL(req.url, `http://${req.headers.host || `localhost:${PORT}`}`);
  const pathname = url.pathname;
  const method   = req.method;

  // ══════════════════════════════════════════════════════════════════════════
  //  API ROUTES
  // ══════════════════════════════════════════════════════════════════════════
  if (pathname.startsWith('/api/v1/')) {

    try {

      // ── AUTH: Login ─────────────────────────────────────────────────────
      if (pathname === '/api/v1/auth/login' && method === 'POST') {
        const { email, password } = await readBody(req);
        if (!email || !password) return err(res, 400, 'E-mail e senha são obrigatórios.');

        const result = await db.authenticateUser(email, password);
        if (!result) return err(res, 401, 'E-mail ou senha incorretos.');

        const { session, profile } = result;
        return ok(res, {
          message: `Bem-vindo(a), ${profile.name}!`,
          token:   session.access_token,
          refresh_token: session.refresh_token,
          expires_at:    session.expires_at,
          user: {
            id:          profile.id,
            name:        profile.name,
            email:       result.authUser.email,
            role:        profile.role,
            equipe_id:   profile.equipe_id,
            equipe_name: profile.equipe_name,
            avatar:      profile.avatar,
            legacy_id:   profile.legacy_id,
          }
        });
      }

      // ── AUTH: Me (quem sou eu) ──────────────────────────────────────────
      if (pathname === '/api/v1/auth/me' && method === 'GET') {
        const authUser = await requireAuth(req, res); if (!authUser) return;
        return ok(res, { user: authUser });
      }

      // ── AUTH: Trocar senha ──────────────────────────────────────────────
      if (pathname === '/api/v1/auth/change-password' && method === 'POST') {
        const authUser = await requireAuth(req, res); if (!authUser) return;
        const { new_password } = await readBody(req);
        if (!new_password || new_password.length < 6) return err(res, 400, 'A nova senha deve ter no mínimo 6 caracteres.');
        await db.changePassword(authUser.id, new_password);
        return ok(res, { message: 'Senha alterada com sucesso!' });
      }

      // ── AUTH: Cadastro ADMIN (só MASTER/GERENTE) ────────────────────────
      if (pathname === '/api/v1/auth/register' && method === 'POST') {
        const authUser = await requireAuth(req, res); if (!authUser) return;
        if (!requireRole(res, authUser, 'MASTER', 'GERENTE')) return;
        const body = await readBody(req);
        if (!body.email || !body.name || !body.password) return err(res, 400, 'Nome, e-mail e senha são obrigatórios.');
        try {
          const newUser = await db.createUser(body);
          return ok(res, { message: 'Usuário / Vendedor cadastrado com sucesso!', user: newUser });
        } catch (error) {
          const rawMsg = error.message || '';
          let userMsg = 'Falha ao cadastrar usuário.';
          if (rawMsg.includes('already been registered') || rawMsg.includes('already registered')) {
            userMsg = 'Este e-mail já está cadastrado no sistema. Utilize outro e-mail.';
          } else if (rawMsg.includes('CPF')) {
            userMsg = rawMsg;
          } else {
            userMsg = rawMsg;
          }
          console.warn('[API REGISTER WARNING]', userMsg);
          return err(res, 400, userMsg);
        }
      }

      // ── AUTH: Cadastro PÚBLICO (auto-cadastro → role VENDEDOR) ───────────
      if (pathname === '/api/v1/auth/register-public' && method === 'POST') {
        const body = await readBody(req);
        if (!body.email || !body.name || !body.password) return err(res, 400, 'Nome, e-mail e senha são obrigatórios.');
        if (body.password.length < 8) return err(res, 400, 'A senha deve ter pelo menos 8 caracteres.');
        const newUser = await db.createUser({ ...body, role: 'VENDEDOR' });
        return ok(res, { message: 'Conta criada com sucesso! Faça login para continuar.', user: newUser });
      }

      // ── AUTH: Esqueci a Senha (envia e-mail via Supabase) ────────────────
      if (pathname === '/api/v1/auth/forgot-password' && method === 'POST') {
        const { email } = await readBody(req);
        if (!email) return err(res, 400, 'Informe o e-mail.');
        const redirectTo = `${req.headers['origin'] || `http://localhost:${PORT}`}/reset-password.html`;
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), { redirectTo });
        // Sempre retorna sucesso (segurança: não revela se e-mail existe ou não)
        return ok(res, { message: 'Se o e-mail estiver cadastrado, você receberá um link em breve.' });
      }

      // ── AUTH: Google OAuth — redireciona para Supabase ───────────────────
      if (pathname === '/api/v1/auth/google' && method === 'GET') {
        const redirectTo = `${req.headers['origin'] || `http://localhost:${PORT}`}/api/v1/auth/callback`;
        const { data, error } = await supabase.auth.signInWithOAuth({
          provider: 'google',
          options: { redirectTo, queryParams: { access_type: 'offline', prompt: 'select_account' } }
        });
        if (error || !data?.url) return err(res, 500, 'Erro ao iniciar OAuth com Google.');
        res.writeHead(302, { Location: data.url });
        return res.end();
      }

      // ── AUTH: OAuth Callback (Supabase redireciona aqui) ─────────────────
      if (pathname === '/api/v1/auth/callback' && method === 'GET') {
        // Supabase retorna fragment (#access_token=...) — precisa ser tratado no frontend
        const callbackHtml = `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Autenticando...</title></head>
<body>
<script>
  // Pega o fragment da URL (hash) com access_token
  const hash = window.location.hash.substring(1);
  const params = new URLSearchParams(hash);
  const token = params.get('access_token');
  const refresh = params.get('refresh_token');
  const type = params.get('type');
  if (token) {
    fetch('/api/v1/auth/oauth-session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ access_token: token, refresh_token: refresh, type })
    }).then(r => r.json()).then(data => {
      if (data.success) {
        localStorage.setItem('navusa_auth_token', token);
        localStorage.setItem('navusa_auth_user', JSON.stringify(data.user));
        window.location.replace('/');
      } else {
        window.location.replace('/login.html?error=oauth_failed');
      }
    });
  } else {
    window.location.replace('/login.html?error=no_token');
  }
<\/script>
</body></html>`;
        res.writeHead(200, { 'Content-Type': 'text/html' });
        return res.end(callbackHtml);
      }

      // ── AUTH: OAuth Session (valida token OAuth e retorna profile) ────────
      if (pathname === '/api/v1/auth/oauth-session' && method === 'POST') {
        const { access_token } = await readBody(req);
        if (!access_token) return err(res, 400, 'Token não informado.');
        const { data, error } = await supabase.auth.getUser(access_token);
        if (error || !data.user) return err(res, 401, 'Token OAuth inválido.');
        // Cria ou busca o profile
        let profile = await db.getProfileByAuthId(data.user.id);
        if (!profile) {
          // Primeiro login Google: cria profile automaticamente
          profile = await db.createUserFromOAuth(data.user);
        }
        return ok(res, { user: { id: profile.id, name: profile.name, email: data.user.email, role: profile.role, equipe_id: profile.equipe_id, equipe_name: profile.equipe_name, avatar: profile.avatar, legacy_id: profile.legacy_id } });
      }

      // ── USERS: Listar todos ─────────────────────────────────────────────
      if (pathname === '/api/v1/users' && method === 'GET') {
        const authUser = await requireAuth(req, res); if (!authUser) return;
        const users = await db.getAllUsers();
        return ok(res, { total: users.length, data: users });
      }


      // ── USERS: Desativar ────────────────────────────────────────────────
      if (pathname.startsWith('/api/v1/users/') && method === 'DELETE') {
        const authUser = await requireAuth(req, res); if (!authUser) return;
        if (!requireRole(res, authUser, 'MASTER', 'GERENTE')) return;
        const userId = pathname.split('/')[4];
        await db.deactivateUser(userId);
        return ok(res, { message: 'Usuário desativado.' });
      }

      // ── SUPERVISORS ─────────────────────────────────────────────────────
      if (pathname === '/api/v1/supervisors') {
        const authUser = await requireAuth(req, res); if (!authUser) return;
        if (method === 'GET') {
          const data = await db.getSupervisors();
          return ok(res, { total: data.length, data });
        }
        if (method === 'POST') {
          if (!requireRole(res, authUser, 'MASTER', 'GERENTE')) return;
          const body = await readBody(req);
          const supervisor = await db.addSupervisor(body);
          return ok(res, { supervisor });
        }
      }

      // ── SELLERS ─────────────────────────────────────────────────────────
      if (pathname === '/api/v1/sellers') {
        const authUser = await requireAuth(req, res); if (!authUser) return;
        if (method === 'GET') {
          const data = await db.getSellers();
          return ok(res, { total: data.length, data });
        }
        if (method === 'POST') {
          if (!requireRole(res, authUser, 'MASTER', 'GERENTE', 'SUPERVISOR')) return;
          const body = await readBody(req);
          const seller = await db.addSeller(body);
          return ok(res, { seller });
        }
      }

      // ── USERS: Alterar Role ou Equipe ──────────────────────────────────
      if (pathname.startsWith('/api/v1/users/') && method === 'PATCH') {
        const authUser = await requireAuth(req, res); if (!authUser) return;
        if (!requireRole(res, authUser, 'MASTER', 'GERENTE')) return;
        const parts = pathname.split('/');
        const userId = parts[4];
        const action = parts[5]; // role ou team
        const body = await readBody(req);

        if (action === 'password') {
          if (!body.password) return err(res, 400, 'Informe a nova senha.');
          await db.changeUserPassword(userId, body.password);
          return ok(res, { message: 'Senha do usuário atualizada com sucesso!' });
        }
        if (action === 'role') {
          if (!body.role) return err(res, 400, 'Informe o novo cargo/role.');
          const updated = await db.updateUserRole(userId, body.role);
          return ok(res, { user: updated });
        }
        if (action === 'team') {
          if (!body.team_id) {
            const updated = await db.removeUserFromTeam(userId);
            return ok(res, { user: updated });
          }
          const updated = await db.assignUserToTeam(userId, body.team_id, body.team_name);
          return ok(res, { user: updated });
        }
      }


      // ── PRODUCTS / CATÁLOGO ─────────────────────────────────────────────
      if (pathname === '/api/v1/products') {
        const authUser = await requireAuth(req, res); if (!authUser) return;
        if (method === 'GET') {
          const prods = await db.getProducts({ search: url.searchParams.get('q') });
          return ok(res, { total: prods.length, data: prods });
        }
      }

      if (pathname === '/api/v1/products/sync' && method === 'POST') {
        const authUser = await requireAuth(req, res); if (!authUser) return;
        const result = await bling.fetchProductsFromBling();
        return ok(res, result);
      }

      // ── TEAMS ────────────────────────────────────────────────────────────
      if (pathname === '/api/v1/teams') {
        const authUser = await requireAuth(req, res); if (!authUser) return;
        if (method === 'GET') {
          const data = await db.getTeamsWithMembers();
          return ok(res, { total: data.length, data });
        }
        if (method === 'POST') {
          if (!requireRole(res, authUser, 'MASTER', 'GERENTE')) return;
          const body = await readBody(req);
          const team = await db.createTeam(body);
          return ok(res, { team });
        }
      }

      if (pathname.startsWith('/api/v1/teams/') && method === 'PATCH') {
        const authUser = await requireAuth(req, res); if (!authUser) return;
        if (!requireRole(res, authUser, 'MASTER', 'GERENTE')) return;
        const teamId = pathname.split('/')[4];
        const body = await readBody(req);
        const updated = await db.updateTeam(teamId, body);
        return ok(res, { team: updated });
      }

      if (pathname.startsWith('/api/v1/teams/') && method === 'DELETE') {
        const authUser = await requireAuth(req, res); if (!authUser) return;
        if (!requireRole(res, authUser, 'MASTER', 'GERENTE')) return;
        const teamId = pathname.split('/')[4];
        await db.deleteTeam(teamId);
        return ok(res, { message: 'Equipe excluída com sucesso.' });
      }

      // ── PERMISSÕES POR CARGO ─────────────────────────────────────────────
      if (pathname === '/api/v1/permissions') {
        const authUser = await requireAuth(req, res); if (!authUser) return;
        if (method === 'GET') {
          const data = await db.getRolePermissions();
          return ok(res, { data });
        }
        if (method === 'POST') {
          if (!requireRole(res, authUser, 'MASTER', 'GERENTE')) return;
          const { role, ...perms } = await readBody(req);
          if (!role) return err(res, 400, 'Informe o cargo/role.');
          const updated = await db.updateRolePermissions(role, perms);
          return ok(res, { permissions: updated });
        }
      }



      // ── CLIENTS ──────────────────────────────────────────────────────────
      if (pathname === '/api/v1/clients' && method === 'GET') {
        const authUser = await requireAuth(req, res); if (!authUser) return;
        const filters = {};
        if (url.searchParams.get('search')) filters.search = url.searchParams.get('search');
        if (url.searchParams.get('state'))  filters.state  = url.searchParams.get('state');

        if (authUser.role === 'VENDEDOR') {
          filters.owner_user_id = authUser.id;
        } else if (authUser.role === 'SUPERVISOR') {
          // Busca os vendedores da equipe do supervisor
          const allTeams = await db.getTeamsWithMembers();
          const myTeam = allTeams.find(t => t.supervisor_id === authUser.id || t.id === authUser.equipe_id);
          if (myTeam && myTeam.sellers_details) {
            filters.owner_user_ids = myTeam.sellers_details.map(s => s.id);
          }
        }

        const data = await db.getClients(filters);
        return ok(res, { total: data.length, data });
      }

      // ── PIPELINE / KANBAN ────────────────────────────────────────────────
      if (pathname === '/api/v1/pipeline' && method === 'GET') {
        const authUser = await requireAuth(req, res); if (!authUser) return;
        const filters = {};

        if (authUser.role === 'VENDEDOR') {
          filters.vendor_user_id = authUser.id;
          filters.vendor_name = authUser.name;
          filters.vendor_legacy_id = authUser.legacy_id;
        } else if (authUser.role === 'SUPERVISOR') {
          const allTeams = await db.getTeamsWithMembers();
          const myTeam = allTeams.find(t => t.supervisor_id === authUser.id || t.id === authUser.equipe_id);
          if (myTeam && myTeam.sellers_details) {
            filters.vendor_user_ids = myTeam.sellers_details.map(s => s.id);
          }
        }

        const rawOrders = await db.getOrders(filters);

        const stageMap = { em_acompanhamento: 'primeiro_contato', agendado: 'visita_agendada', pos_venda: 'treinamento_marcado', concluido: 'concluido_ganho' };
        const stages = { novo_pedido: [], primeiro_contato: [], visita_agendada: [], treinamento_marcado: [], concluido_ganho: [] };

        rawOrders.forEach(order => {
          let stg = order.stage_kanban || 'novo_pedido';
          stg = stageMap[stg] || stg;
          if (stages[stg]) {
            stages[stg].push(order);
          } else {
            stages.novo_pedido.push(order);
          }
        });

        return ok(res, { stages, total: rawOrders.length, data: rawOrders });
      }

      // ── BLING: Buscar pedidos com vendedor vinculado ─────────────────────
      if (pathname === '/api/v1/bling/orders-with-vendor' && (method === 'GET' || method === 'POST')) {
        const authUser = await requireAuth(req, res); if (!authUser) return;
        try {
          console.log('[Bling] Buscando pedidos com vendedor vinculado...');
          const result = await bling.fetchOrdersWithVendor();
          const updatedOrders = await db.getOrders({ onlyWithVendor: true });
          return ok(res, {
            message: `${result.synced} pedidos com vendedor importados do Bling!`,
            synced: result.synced,
            skipped: result.skipped,
            data: updatedOrders
          });
        } catch (syncErr) {
          console.error('[Bling vendor sync error]', syncErr);
          return err(res, 500, `Falha ao buscar pedidos do Bling: ${syncErr.message}`);
        }
      }

      // ── BLING: Gerenciar Vinculação de Vendedores (Bling -> Supabase Profile) ──
      if (pathname === '/api/v1/bling/vendor-mappings' && method === 'GET') {
        const authUser = await requireAuth(req, res); if (!authUser) return;
        return ok(res, { mappings: db.getVendorMappings() });
      }

      if (pathname === '/api/v1/bling/vendor-mappings' && method === 'POST') {
        const authUser = await requireAuth(req, res); if (!authUser) return;
        const { bling_vendor, profile_id } = await readBody(req);
        if (!bling_vendor || !profile_id) return err(res, 400, 'Parâmetros "bling_vendor" e "profile_id" são obrigatórios.');

        db.setVendorMapping(bling_vendor, profile_id);

        // Atualizar retroativamente os pedidos existentes no Supabase com este vendedor
        const { data: updatedOrders, error: updateErr } = await supabase
          .from('orders')
          .update({ vendor_user_id: profile_id })
          .ilike('vendor', `%${bling_vendor}%`)
          .select('id, order_number, vendor, vendor_user_id');

        return ok(res, {
          message: `Vendedor Bling "${bling_vendor}" vinculado com sucesso ao perfil "${profile_id}"!`,
          updated_count: updatedOrders ? updatedOrders.length : 0,
          updated_orders: updatedOrders,
          mappings: db.getVendorMappings()
        });
      }

      // ── CLIENTS: Buscar clientes (Supabase) para autocomplete ───────────────
      if (pathname === '/api/v1/clients/search' && method === 'GET') {
        const authUser = await requireAuth(req, res); if (!authUser) return;
        const q = (parsedUrl.query.q || '').toString().trim();
        if (!q || q.length < 2) return ok(res, { data: [] });

        const { data: clients, error } = await supabase
          .from('clients')
          .select('id, name, document, email, phone, city, state, bling_id')
          .or(`name.ilike.%${q}%,document.ilike.%${q}%,email.ilike.%${q}%`)
          .limit(15);

        if (error) return ok(res, { data: [] });
        return ok(res, { data: clients || [] });
      }

      // ── CLIENTS: Criar novo cliente no Bling + Supabase ────────────────────
      if (pathname === '/api/v1/clients' && method === 'POST') {
        const authUser = await requireAuth(req, res); if (!authUser) return;
        const body = await readBody(req);
        if (!body.name) return err(res, 400, 'Informe o nome do cliente.');

        // Tenta criar no Bling ERP
        let blingId = null;
        try {
          const blingPayload = {
            nome: body.name,
            tipoPessoa: body.document && body.document.replace(/\D/g,'').length > 11 ? 'J' : 'F',
            email: body.email || '',
            telefone: body.phone ? body.phone.replace(/\D/g,'') : '',
            situacao: 'A',
            ...(body.document && body.document.replace(/\D/g,'').length > 11
              ? { cnpj: body.document.replace(/\D/g,'') }
              : { cpf: body.document ? body.document.replace(/\D/g,'') : '' }
            ),
            endereco: {
              endereco: body.address || '',
              numero: body.address_number || '',
              complemento: '',
              bairro: body.neighborhood || '',
              cep: body.zip ? body.zip.replace(/\D/g,'') : '',
              municipio: body.city || '',
              uf: body.state || 'SP'
            }
          };
          const blingRes = await fetch(`${bling.apiBaseUrl}/contatos`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${bling.accessToken}`, 'Content-Type': 'application/json' },
            body: JSON.stringify(blingPayload)
          });
          const blingJson = await blingRes.json();
          if (blingJson && blingJson.data && blingJson.data.id) blingId = String(blingJson.data.id);
        } catch(e) {
          console.warn('[Clients] Não foi possível criar no Bling:', e.message);
        }

        // Salva/atualiza no Supabase
        const client = await db.upsertClient({
          name: body.name,
          email: body.email || null,
          phone: body.phone || null,
          whatsapp: body.phone || '',
          document: body.document || '',
          city: body.city || '',
          state: body.state || 'SP',
          address: body.address || '',
          zip: body.zip || '',
          marketplace_origin: 'Venda Direta',
          bling_id: blingId
        });
        return ok(res, { success: true, client, bling_id: blingId });
      }

      // ── ORDERS: Buscar pedidos de venda da tabela orders ─────────────────

      if (pathname.startsWith('/api/v1/orders') && method === 'GET') {
        const authUser = await requireAuth(req, res); if (!authUser) return;
        const filters = {};

        const queryStr = req.url.split('?')[1] || '';
        const queryParams = new URLSearchParams(queryStr);
        if (queryParams.get('type') === 'vendor') {
          filters.onlyWithVendor = true;
        } else if (queryParams.get('type') === 'marketplace') {
          filters.onlyMarketplace = true;
        }





        if (authUser.role === 'VENDEDOR') {
          filters.vendor_user_id = authUser.id;
          filters.vendor_name = authUser.name;
          filters.vendor_legacy_id = authUser.legacy_id;
        } else if (authUser.role === 'SUPERVISOR') {
          const allTeams = await db.getTeamsWithMembers();
          const myTeam = allTeams.find(t => t.supervisor_id === authUser.id || t.id === authUser.equipe_id);
          if (myTeam && myTeam.sellers_details) {
            filters.vendor_user_ids = [...myTeam.sellers_details.map(s => s.id), authUser.id];
          } else {
            filters.vendor_user_id = authUser.id;
          }
        }

        const orders = await db.getOrders(filters);
        return ok(res, { total: orders.length, data: orders });
      }

      // ── ORDERS: Criar novo pedido de venda (Navigator + Bling ERP Sync) ─────
      if (pathname === '/api/v1/orders' && method === 'POST') {
        const authUser = await requireAuth(req, res); if (!authUser) return;
        const body = await readBody(req);

        if (!body.client_name && !body.client_id) {
          return err(res, 400, 'Informe o nome do cliente.');
        }

        // 1. Garante/Cria o cliente no Supabase
        let client = null;
        if (body.client_id) {
          const { data } = await supabase.from('clients').select('*').eq('id', body.client_id).single();
          client = data;
        }
        if (!client) {
          client = await db.upsertClient({
            name: body.client_name || 'Cliente Navigator',
            email: body.email || null,
            phone: body.phone || null,
            whatsapp: body.phone || '',
            city: body.city || 'São Paulo',
            state: body.state || 'SP',
            document: body.document || '',
            marketplace_origin: body.marketplace || 'Venda Direta'
          });
        }

        // 2. Prepara os dados do pedido para salvar no Supabase
        const items = body.items || [
          { sku: body.sku || 'SKU-001', name: body.product_name || 'Produto USA Commerce', qty: parseFloat(body.qty || 1), unit_price: parseFloat(body.total_amount || 0) }
        ];
        const totalAmount = body.total_amount ? parseFloat(body.total_amount) : items.reduce((acc, i) => acc + (i.qty * i.unit_price), 0);

        const orderDataToSave = {
          client_id: client.id,
          vendor_user_id: authUser.id,
          vendor: authUser.name,
          total_amount: totalAmount,
          marketplace: body.marketplace || 'Venda Direta',
          status: 'Aprovado',
          stage_kanban: body.stage_kanban || 'novo_pedido',
          items_json: JSON.stringify(items),
          payment_condition: body.payment_condition || 'Faturado 30/60 dias (Boleto)',
          payment_method: body.payment_method || 'Boleto',
          order_date: new Date().toISOString()
        };

        // 3. Salva inicialmente no Supabase
        let order = await db.upsertOrder(orderDataToSave);

        // 4. Envia o pedido para o Bling ERP via API v3
        try {
          const blingRes = await bling.createOrderInBling({
            order_date: orderDataToSave.order_date,
            bling_client_id: client.bling_id ? client.bling_id.replace(/\D/g, '') : null,
            bling_vendor_id: authUser.legacy_id,
            items: items
          });

          if (blingRes && blingRes.data && blingRes.data.id) {
            const blingId = String(blingRes.data.id);
            const orderNum = String(blingRes.data.numero || order.order_number);
            order = await db.upsertOrder({
              id: order.id,
              bling_id: blingId,
              order_number: orderNum,
              channel_order_number: `BLING-${orderNum}`
            });
            console.log(`[Orders] Pedido #${orderNum} refletido no Bling ERP com sucesso! (ID: ${blingId})`);
          }
        } catch (blingErr) {
          console.warn('[Orders] Aviso ao refletir pedido no Bling ERP:', blingErr.message);
        }

        return ok(res, { success: true, order, message: `Pedido registrado e refletido no Bling ERP!` });
      }

      // ── PIPELINE: Mover card ─────────────────────────────────────────────

      if (pathname.startsWith('/api/v1/pipeline/') && method === 'PATCH') {
        const authUser = await requireAuth(req, res); if (!authUser) return;
        const orderId = pathname.split('/')[4];
        const { stage } = await readBody(req);
        if (!stage) return err(res, 400, 'Informe o estágio de destino.');
        const updated = await db.updateOrderStage(orderId, stage);
        return ok(res, { order: updated });
      }

      // ── COMMITMENTS ──────────────────────────────────────────────────────
      if (pathname === '/api/v1/commitments') {
        const authUser = await requireAuth(req, res); if (!authUser) return;
        if (method === 'GET') {
          const filters = {};
          if (authUser.role === 'VENDEDOR') filters.assigned_user_id = authUser.id;
          const data = await db.getCommitments(filters);
          return ok(res, { total: data.length, data });
        }
        if (method === 'POST') {
          const body = await readBody(req);
          const commitment = await db.createCommitment(body);
          return ok(res, { commitment });
        }
      }

      // ── BLING: Status & Sync & Webhook ──────────────────────────────────
      if (pathname === '/api/v1/bling/status' && method === 'GET') {
        const authUser = await requireAuth(req, res); if (!authUser) return;
        const status = await bling.getStatus();
        return ok(res, { status });
      }

      if (pathname === '/api/v1/bling/sync' && (method === 'POST' || method === 'GET')) {
        const authUser = await requireAuth(req, res); if (!authUser) return;
        try {
          const result = await bling.triggerManualSync();
          const updatedOrders = await db.getOrders();
          return ok(res, { message: 'Sincronização com Bling ERP concluída!', result, data: updatedOrders });
        } catch (syncErr) {
          return err(res, 500, `Falha na sincronização do Bling: ${syncErr.message}`);
        }
      }

      // ── BLING: Webhook Receiver ──────────────────────────────────────────
      if (pathname === '/api/v1/webhooks/bling' && method === 'POST') {
        const body = await readBody(req);
        try {
          const result = await bling.processWebhookEvent(body);
          return ok(res, { message: 'Webhook processado.', result });
        } catch (whErr) {
          console.error('[Webhook Bling Error]', whErr.message);
          return err(res, 500, whErr.message);
        }
      }

      if (pathname === '/api/v1/bling/callback' && method === 'GET') {
        const queryStr = req.url.split('?')[1] || '';
        const queryParams = new URLSearchParams(queryStr);
        const code = queryParams.get('code');

        if (!code) {
          res.writeHead(400, { 'Content-Type': 'text/html; charset=utf-8' });
          return res.end('<h1>Erro no Callback do Bling</h1><p>Nenhum código de autorização foi retornado.</p>');
        }

        try {
          const tokenData = await bling.exchangeCodeForToken(code);
          if (tokenData && tokenData.access_token) {
            await bling.syncOrders().catch(() => {});
            res.writeHead(302, { Location: '/?bling_connected=true' });
            return res.end();
          } else {
            res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
            return res.end(`<h1>Falha ao conectar com o Bling ERP</h1><p>Verifique as credenciais no Bling.</p><pre>${JSON.stringify(tokenData, null, 2)}</pre>`);
          }
        } catch (err) {
          res.writeHead(500, { 'Content-Type': 'text/html; charset=utf-8' });
          return res.end(`<h1>Erro no processamento do Callback</h1><p>${err.message}</p>`);
        }
      }



      // ── HEALTH ───────────────────────────────────────────────────────────
      if (pathname === '/api/v1/health' && method === 'GET') {
        const health = await db.healthCheck();
        return ok(res, { health, timestamp: new Date().toISOString() });
      }

      // Rota API não encontrada
      return err(res, 404, 'Rota não encontrada.');

    } catch (e) {
      console.error('[API ERROR]', e.message);
      return err(res, 500, e.message || 'Erro interno do servidor.');
    }
  }

  // ══════════════════════════════════════════════════════════════════════════
  //  STATIC FILES (frontend SPA)
  // ══════════════════════════════════════════════════════════════════════════
  let filePath = path.join(FRONTEND_DIR, pathname === '/' ? 'index.html' : pathname);

  fs.stat(filePath, (statErr, stats) => {
    if (statErr || !stats.isFile()) filePath = path.join(FRONTEND_DIR, 'index.html');

    const ext         = path.extname(filePath).toLowerCase();
    const contentType = MIME[ext] || 'application/octet-stream';

    fs.readFile(filePath, (readErr, content) => {
      if (readErr) { res.writeHead(500); return res.end('Erro interno.'); }
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(content);
    });
  });
});

// ─── Start ────────────────────────────────────────────────────────────────────
server.listen(PORT, '0.0.0.0', () => {
  const ips = getLocalIPs();
  console.log('\n=============================================================');
  console.log('🚀 NavigatorUSA CRM — Online com Supabase!');
  console.log('-------------------------------------------------------------');
  console.log(`   💻 Local:    http://localhost:${PORT}`);
  ips.forEach(({ name, address }) => console.log(`   📶 Rede (${name}): http://${address}:${PORT}`));
  console.log('   🗄️  Banco:    Supabase (grfyhsrrzvodmvuhzije) — sa-east-1');
  console.log('=============================================================\n');

  // Sincronização inicial e periódica de produtos do Bling ERP
  setTimeout(async () => {
    try {
      await bling.fetchProductsFromBling();
    } catch (e) { console.error('[Startup Product Sync Error]', e.message); }
  }, 2000);

  setInterval(async () => {
    try {
      await bling.fetchProductsFromBling();
    } catch (e) {}
  }, 300000);

  // Sincronização periódica automática com o Bling ERP a cada 60 segundos
  setInterval(async () => {
    try {
      await bling.fetchRealOrdersFromBling();
    } catch (e) {}
  }, 60000);
});
