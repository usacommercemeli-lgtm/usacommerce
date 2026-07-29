/**
 * Database Service - NavigatorUSA CRM
 * USA COMMERCE — Supabase Auth (auth.users) + tabela profiles + dados relacionais
 */

require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

// ─── Supabase Client com service_role (acesso irrestrito ao auth.users) ──────
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY,
  { auth: { persistSession: false, autoRefreshToken: false } }
);

// ─── Helpers ─────────────────────────────────────────────────────────────────
function stripSensitive(user) {
  if (!user) return null;
  const { password, encrypted_password, confirmation_token, recovery_token, ...safe } = user;
  return safe;
}

// ─── DatabaseService ─────────────────────────────────────────────────────────
class DatabaseService {
  constructor() {
    this.useMock = false;

    // Mapeamento de Vendedores Bling (Nome ou ID Bling) -> ID de Perfil do Supabase
    this.vendorMappings = {
      'gabriel soares vendedor': 'ad0af4a3-26ef-46b4-af18-745670415945',
      'gabriel soares': 'ad0af4a3-26ef-46b4-af18-745670415945',
      '15596928454': 'ad0af4a3-26ef-46b4-af18-745670415945'
    };

    // Cache em memória de Produtos Bling ERP
    this.productsCache = [];

    setTimeout(() => this.initVendorMappings(), 1000);
  }

  async initVendorMappings() {
    try {
      const { data: profiles } = await supabase.from('profiles').select('id, name, legacy_id');
      if (profiles && profiles.length > 0) {
        profiles.forEach(p => {
          if (p.name) this.setVendorMapping(p.name, p.id);
          if (p.legacy_id) this.setVendorMapping(p.legacy_id, p.id);
        });
      }
    } catch (e) {}
  }

  getVendorMappings() {
    return this.vendorMappings;
  }

  setVendorMapping(blingVendorNameOrId, profileId) {
    if (!blingVendorNameOrId || !profileId) return;
    const key = String(blingVendorNameOrId).trim().toLowerCase();
    this.vendorMappings[key] = profileId;
    console.log(`[DatabaseService] Mapeamento configurado: "${key}" -> "${profileId}"`);
  }

  resolveVendorUserId(vendorName, profiles = []) {
    if (!vendorName) return null;
    const key = String(vendorName).trim().toLowerCase();

    // 1. Mapeamento explícito (direto ou por sub-string)
    if (this.vendorMappings[key]) {
      return this.vendorMappings[key];
    }
    for (const [mKey, pId] of Object.entries(this.vendorMappings)) {
      if (key.includes(mKey) || mKey.includes(key)) {
        return pId;
      }
    }

    // 2. Correspondência com perfis no Supabase
    if (profiles && profiles.length > 0) {
      const exactMatch = profiles.find(p => p.name && p.name.toLowerCase() === key);
      if (exactMatch) return exactMatch.id;

      const fuzzyMatch = profiles.find(p =>
        p.name && (p.name.toLowerCase().includes(key) || key.includes(p.name.toLowerCase()))
      );
      if (fuzzyMatch) return fuzzyMatch.id;
    }

    return null;
  }

  // ══════════════════════════════════════════════════════════════════════════
  //  AUTH — usa Supabase Auth (auth.users)
  // ══════════════════════════════════════════════════════════════════════════

  /**
   * Login: usa supabase.auth.signInWithPassword → retorna { session, user, profile }
   */
  async authenticateUser(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error || !data.user) return null;

    const profile = await this.getProfileByAuthId(data.user.id);
    if (!profile || !profile.is_active) return null;

    return {
      authUser: data.user,
      session:  data.session,
      profile,
    };
  }

  /**
   * Busca perfil pelo UUID do auth.users
   */
  async getProfileByAuthId(authId) {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', authId)
      .single();
    if (error || !data) return null;
    return data;
  }

  /**
   * Busca perfil pelo ID legado (ex: 'usr-vendedor-carlos')
   */
  async getProfileByLegacyId(legacyId) {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('legacy_id', legacyId)
      .single();
    if (error || !data) return null;
    return data;
  }

  /**
   * Busca o auth.user + profile completo pelo UUID
   */
  async getUserById(authId) {
    const { data: authData, error: authErr } = await supabase.auth.admin.getUserById(authId);
    if (authErr || !authData.user) return null;

    const profile = await this.getProfileByAuthId(authId);
    return { ...stripSensitive(authData.user), ...profile };
  }

  /**
   * Lista todos os usuários (auth + profile) — só MASTER/GERENTE
   */
  async getAllUsers() {
    const { data: profiles, error } = await supabase
      .from('profiles')
      .select('id, legacy_id, name, role, equipe_id, equipe_name, avatar, cpf, phone, city, state, is_active, created_at')
      .order('created_at', { ascending: false });
    if (error) throw new Error(error.message);
    return profiles || [];
  }

  /**
   * Cria novo usuário no Supabase Auth + insere profile
   */
  async createUser(userData) {
    if (!userData.email || !userData.name || !userData.password) {
      throw new Error('Nome, e-mail e senha são obrigatórios.');
    }

    let finalBlingId = (userData.codigo || userData.bling_vendor_id || '').toString().trim();

    // Se for VENDEDOR, buscar no Bling se existe um vendedor com esse nome ou esse código para capturar o ID numérico oficial do Bling
    if (userData.role === 'VENDEDOR') {
      try {
        const bling = require('./blingService');
        const vendorMap = await bling.getBlingVendorMap();
        let officialBlingId = null;
        for (const [bId, bName] of Object.entries(vendorMap)) {
          if (bId === finalBlingId || (userData.name && (bName.toLowerCase().includes(userData.name.trim().toLowerCase()) || userData.name.trim().toLowerCase().includes(bName.toLowerCase())))) {
            officialBlingId = bId;
            break;
          }
        }
        if (officialBlingId) {
          finalBlingId = officialBlingId;
        }
      } catch (e) {}
    }

    if (!finalBlingId && userData.role === 'VENDEDOR') {
      throw new Error('O ID do Vendedor no Bling ERP é obrigatório.');
    }

    // 1. Cria no Auth
    const { data: authData, error: authErr } = await supabase.auth.admin.createUser({
      email:          userData.email.trim().toLowerCase(),
      password:       userData.password,
      email_confirm:  true,
      user_metadata:  { name: userData.name },
    });
    if (authErr) throw new Error(authErr.message);

    // 2. Cria o profile vinculado
    const profile = {
      id:          authData.user.id,
      legacy_id:   finalBlingId || `usr-${Date.now()}`,
      name:        userData.name,
      role:        userData.role || 'VENDEDOR',
      equipe_id:   userData.equipe_id || null,
      equipe_name: userData.equipe_name || null,
      avatar:      userData.avatar || userData.name.charAt(0).toUpperCase(),
      cpf:         userData.cpf || null,
      phone:       userData.phone || null,
      cep:         userData.cep || null,
      city:        userData.city || null,
      state:       userData.state || null,
      is_active:   true,
    };

    const { data: prof, error: profErr } = await supabase.from('profiles').insert(profile).select('*').single();
    if (profErr) {
      // Reverter: deletar do auth se o profile falhar
      await supabase.auth.admin.deleteUser(authData.user.id);
      throw new Error(profErr.message);
    }

    // 3. Registrar mapeamentos do Vendedor
    this.setVendorMapping(userData.name, prof.id);
    if (userData.codigo) this.setVendorMapping(userData.codigo, prof.id);
    if (prof.legacy_id) this.setVendorMapping(prof.legacy_id, prof.id);

    try {
      const bling = require('./blingService');
      const vendorMap = await bling.getBlingVendorMap();
      if (vendorMap && vendorMap[prof.legacy_id]) {
        const blingVendorName = vendorMap[prof.legacy_id];
        this.setVendorMapping(blingVendorName, prof.id);
        console.log(`[DatabaseService] Vendedor Bling vinculado com sucesso: "${blingVendorName}" (${prof.legacy_id}) -> Profile ${prof.id}`);
      }
    } catch (e) {}

    return { ...prof, bling_vendor_id: prof.legacy_id };
  }

  /**
   * Cria profile para usuário que entrou via OAuth (Google) pela primeira vez
   */
  async createUserFromOAuth(authUser) {
    const name  = authUser.user_metadata?.full_name || authUser.user_metadata?.name || authUser.email.split('@')[0];
    const avatar = name.charAt(0).toUpperCase();

    const profile = {
      id:          authUser.id,
      legacy_id:   `usr-oauth-${Date.now()}`,
      name,
      role:        'VENDEDOR',
      equipe_id:   null,
      equipe_name: null,
      avatar,
      is_active:   true,
    };

    const { data, error } = await supabase.from('profiles').insert(profile).select('*').single();
    if (error) throw new Error(error.message);
    return data;
  }

  /**
   * Atualiza dados do profile (não muda email/senha)
   */
  async updateUser(authId, updates) {
    const { password, email, ...safeUpdates } = updates;
    safeUpdates.updated_at = new Date().toISOString();

    const { data, error } = await supabase
      .from('profiles')
      .update(safeUpdates)
      .eq('id', authId)
      .select('*')
      .single();
    if (error) throw new Error(error.message);
    return data;
  }

  /**
   * Troca de senha via Supabase Auth Admin
   */
  async changePassword(authId, newPassword) {
    if (!newPassword || newPassword.length < 6) throw new Error('A nova senha deve ter no mínimo 6 caracteres.');
    const { error } = await supabase.auth.admin.updateUserById(authId, { password: newPassword });
    if (error) throw new Error(error.message);
    return { success: true };
  }

  /**
   * Desativa usuário (soft delete no profile + bloqueia no auth)
   */
  async deactivateUser(authId) {
    await supabase.from('profiles').update({ is_active: false }).eq('id', authId);
    await supabase.auth.admin.updateUserById(authId, { ban_duration: '876600h' }); // ~100 anos
    return { success: true };
  }

  // ══════════════════════════════════════════════════════════════════════════
  //  SUPERVISORES
  // ══════════════════════════════════════════════════════════════════════════

  async getSupervisors() {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, legacy_id, name, role, equipe_id, equipe_name, avatar, cpf, phone, city, state, is_active, created_at')
      .eq('role', 'SUPERVISOR')
      .order('name');
    if (error) throw new Error(error.message);
    return data || [];
  }

  async addSupervisor(supData) {
    return this.createUser({ ...supData, role: 'SUPERVISOR' });
  }

  // ══════════════════════════════════════════════════════════════════════════
  //  VENDEDORES
  // ══════════════════════════════════════════════════════════════════════════

  async getSellers() {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, legacy_id, name, role, equipe_id, equipe_name, avatar, cpf, phone, city, state, is_active, created_at')
      .eq('role', 'VENDEDOR')
      .order('name');
    if (error) throw new Error(error.message);
    return data || [];
  }

  async addSeller(sellerData) {
    return this.createUser({ ...sellerData, role: 'VENDEDOR' });
  }

  // ══════════════════════════════════════════════════════════════════════════
  //  EQUIPES E PERMISSÕES
  // ══════════════════════════════════════════════════════════════════════════

  async getTeamsWithMembers() {
    // Busca equipes
    const { data: teams, error: tErr } = await supabase.from('equipes').select('*').order('name');
    if (tErr) throw new Error(tErr.message);

    // Busca profiles
    const { data: profiles, error: pErr } = await supabase.from('profiles').select('*').order('name');
    if (pErr) throw new Error(pErr.message);

    return (teams || []).map(t => {
      const supervisorObj = profiles.find(p => p.id === t.supervisor_id || (p.role === 'SUPERVISOR' && p.equipe_id === t.id));
      const sellers = profiles.filter(p => p.role === 'VENDEDOR' && (p.equipe_id === t.id || p.equipe_name === t.name));
      return {
        ...t,
        supervisor: supervisorObj ? supervisorObj.name : (t.supervisor || 'Não atribuído'),
        supervisor_id: supervisorObj ? supervisorObj.id : t.supervisor_id,
        sellers: sellers.map(s => s.name),
        sellers_details: sellers,
        };
    });
  }

  async createTeam(teamData) {

    if (!teamData.name) throw new Error('Nome da equipe é obrigatório.');
    const id = `eq-${Date.now()}`;
    const newTeam = {
      id,
      name: teamData.name,
      supervisor_id: teamData.supervisor_id || null,
      supervisor: teamData.supervisor || null,
      max_sellers: teamData.max_sellers || 10,
      created_at: new Date().toISOString()
    };
    const { data, error } = await supabase
      .from('equipes')
      .insert(newTeam)
      .select('*')
      .single();
    if (error) throw new Error(error.message);
    return data;
  }

  async updateTeam(teamId, updates) {

    const { data, error } = await supabase
      .from('equipes')
      .update(updates)
      .eq('id', teamId)
      .select('*')
      .single();
    if (error) throw new Error(error.message);
    return data;
  }

  async deleteTeam(teamId) {
    // Desvincula usuários primeiro
    await supabase.from('profiles').update({ equipe_id: null, equipe_name: null }).eq('equipe_id', teamId);
    const { error } = await supabase.from('equipes').delete().eq('id', teamId);
    if (error) throw new Error(error.message);
    return { success: true };
  }

  async assignUserToTeam(userId, teamId, teamName) {
    if (teamId) {
      // 1. Busca equipe para validar o limite máximo de vendedores
      const { data: team } = await supabase.from('equipes').select('*').eq('id', teamId).single();
      if (team && team.max_sellers) {
        // Conta vendedores atuais da equipe
        const { data: members } = await supabase.from('profiles').select('id').eq('equipe_id', teamId).eq('role', 'VENDEDOR');
        const currentCount = (members || []).filter(m => m.id !== userId).length;
        if (currentCount >= team.max_sellers) {
          throw new Error(`A equipe "${team.name}" atingiu o limite máximo de ${team.max_sellers} vendedor(es).`);
        }
      }
    }

    const { data, error } = await supabase
      .from('profiles')
      .update({ equipe_id: teamId, equipe_name: teamName, updated_at: new Date().toISOString() })
      .eq('id', userId)
      .select('*')
      .single();
    if (error) throw new Error(error.message);
    return data;
  }

  async updateUserRole(userId, newRole) {
    const { data, error } = await supabase
      .from('profiles')
      .update({ role: newRole, updated_at: new Date().toISOString() })
      .eq('id', userId)
      .select('*')
      .single();
    if (error) throw new Error(error.message);
    return data;
  }

  async changeUserPassword(userId, newPassword) {
    if (!newPassword || newPassword.length < 6) {
      throw new Error('A nova senha deve ter no mínimo 6 caracteres.');
    }
    const { data, error } = await supabase.auth.admin.updateUserById(userId, {
      password: newPassword
    });
    if (error) throw new Error(error.message);
    return { success: true, user: data.user };
  }


  async removeUserFromTeam(userId) {
    const { data, error } = await supabase
      .from('profiles')
      .update({ equipe_id: null, equipe_name: null, updated_at: new Date().toISOString() })
      .eq('id', userId)
      .select('*')
      .single();
    if (error) throw new Error(error.message);
    return data;
  }

  // ══════════════════════════════════════════════════════════════════════════
  //  MATRIZ DE PERMISSÕES POR CARGO
  // ══════════════════════════════════════════════════════════════════════════

  async getRolePermissions() {
    const { data, error } = await supabase.from('role_permissions').select('*').order('role');
    if (error) throw new Error(error.message);
    return data || [];
  }

  async updateRolePermissions(role, permissions) {
    const { data, error } = await supabase
      .from('role_permissions')
      .upsert({ role, ...permissions, updated_at: new Date().toISOString() })
      .select('*')
      .single();
    if (error) throw new Error(error.message);
    return data;
  }



  // ══════════════════════════════════════════════════════════════════════════
  //  CLIENTES
  // ══════════════════════════════════════════════════════════════════════════

  async getClients(filters = {}) {
    let query = supabase.from('clients').select('*').order('name');

    if (filters.search) {
      query = query.or(`name.ilike.%${filters.search}%,document.ilike.%${filters.search}%`);
    }
    if (filters.state) query = query.eq('state', filters.state);

    if (filters.owner_user_id) {
      query = query.eq('owner_user_id', filters.owner_user_id);
    } else if (filters.owner_user_ids && filters.owner_user_ids.length > 0) {
      query = query.in('owner_user_id', filters.owner_user_ids);
    }

    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return data || [];
  }

  // ══════════════════════════════════════════════════════════════════════════
  //  PEDIDOS / KANBAN
  // ══════════════════════════════════════════════════════════════════════════

  async getOrders(filters = {}) {
    let query = supabase
      .from('orders')
      .select(`*, client:clients(id, name, city, state, whatsapp, document, marketplace_origin)`)
      .order('order_date', { ascending: false });

    if (filters.onlyWithVendor) {
      query = query.not('vendor', 'is', null).neq('vendor', '');
    } else if (filters.onlyMarketplace) {
      query = query.or('vendor.is.null,vendor.eq.');
    }



    if (filters.vendor_user_id) {
      if (filters.vendor_name || filters.vendor_legacy_id) {
        let conds = [`vendor_user_id.eq.${filters.vendor_user_id}`];
        if (filters.vendor_name) conds.push(`vendor.ilike.%${filters.vendor_name}%`);
        if (filters.vendor_legacy_id) conds.push(`vendor.ilike.%${filters.vendor_legacy_id}%`);
        query = query.or(conds.join(','));
      } else {
        query = query.eq('vendor_user_id', filters.vendor_user_id);
      }
    } else if (filters.vendor_user_ids && filters.vendor_user_ids.length > 0) {
      query = query.in('vendor_user_id', filters.vendor_user_ids);
    }
    if (filters.stage_kanban) query = query.eq('stage_kanban', filters.stage_kanban);

    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return data || [];
  }



  async updateOrderStage(orderId, newStage) {
    const { data, error } = await supabase
      .from('orders')
      .update({ stage_kanban: newStage })
      .or(`id.eq.${orderId},bling_id.eq.${orderId}`)
      .select('*')
      .single();
    if (error) throw new Error(error.message);
    return data;
  }

  // ══════════════════════════════════════════════════════════════════════════
  //  COMPROMISSOS
  // ══════════════════════════════════════════════════════════════════════════

  async getCommitments(filters = {}) {
    let query = supabase
      .from('commitments')
      .select(`*, client:clients(id, name, whatsapp)`)
      .order('scheduled_at');

    if (filters.assigned_user_id) query = query.eq('assigned_user_id', filters.assigned_user_id);
    if (filters.status)           query = query.eq('status', filters.status);

    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return data || [];
  }

  async createCommitment(commitData) {
    const { data, error } = await supabase
      .from('commitments')
      .insert({ id: `com-${Date.now()}`, ...commitData })
      .select('*')
      .single();
    if (error) throw new Error(error.message);
    return data;
  }

  async updateCommitmentStatus(id, status) {
    const { data, error } = await supabase
      .from('commitments').update({ status }).eq('id', id).select('*').single();
    if (error) throw new Error(error.message);
    return data;
  }

  // ══════════════════════════════════════════════════════════════════════════
  //  PRODUTOS / CATÁLOGO BLING ERP
  // ══════════════════════════════════════════════════════════════════════════

  async getProducts(filters = {}) {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('name');
      if (!error && data && data.length > 0) {
        this.productsCache = data;
        return data;
      }
    } catch (e) {}

    let prods = [...this.productsCache];
    if (filters.search) {
      const q = filters.search.toLowerCase();
      prods = prods.filter(p => p.name.toLowerCase().includes(q) || (p.sku && p.sku.toLowerCase().includes(q)));
    }
    return prods;
  }

  async upsertProductsBatch(productsArray) {
    if (!productsArray || !productsArray.length) return 0;
    this.productsCache = productsArray;

    try {
      const { data, error } = await supabase
        .from('products')
        .upsert(productsArray, { onConflict: 'id' })
        .select('id');
      if (!error && data) return data.length;
    } catch (e) {
      console.warn('[DatabaseService] Salvando produtos no cache em memória.');
    }
    return productsArray.length;
  }

  // ══════════════════════════════════════════════════════════════════════════
  //  UPSERT CLIENTS & ORDERS (BLING ERP & VENDEDORES)
  // ══════════════════════════════════════════════════════════════════════════

  async upsertClient(clientData) {
    if (!clientData.name) throw new Error('Nome do cliente é obrigatório.');
    
    let existing = null;
    if (clientData.bling_id) {
      const { data } = await supabase.from('clients').select('*').eq('bling_id', clientData.bling_id).single();
      existing = data;
    }
    if (!existing && clientData.document) {
      const { data } = await supabase.from('clients').select('*').eq('document', clientData.document).single();
      existing = data;
    }

    // Colunas válidas da tabela clients (sem updated_at)
    const validCols = ['id','bling_id','name','email','phone','mobile','whatsapp','document','cep','city','state','marketplace_origin','owner_user_id'];
    const payload = { id: existing ? existing.id : (clientData.id || `cli-${Date.now()}-${Math.floor(Math.random()*1000)}`) };
    validCols.forEach(col => { if (clientData[col] !== undefined) payload[col] = clientData[col]; });

    const { data, error } = await supabase
      .from('clients')
      .upsert(payload, { onConflict: 'id' })
      .select('*')
      .single();

    if (error) throw new Error(error.message);
    return data;
  }

  async upsertOrder(orderData) {
    let vendor_user_id = orderData.vendor_user_id || null;
    if (!vendor_user_id && orderData.vendor) {
      const { data: profiles } = await supabase.from('profiles').select('id, name');
      vendor_user_id = this.resolveVendorUserId(orderData.vendor, profiles || []);
    }

    let existing = null;
    if (orderData.bling_id) {
      const { data } = await supabase.from('orders').select('*').eq('bling_id', orderData.bling_id).single();
      existing = data;
    }
    if (!existing && orderData.order_number) {
      const { data } = await supabase.from('orders').select('*').eq('order_number', orderData.order_number).single();
      existing = data;
    }

    // Colunas válidas da tabela orders
    const validCols = ['id','bling_id','order_number','channel_order_number','client_id','vendor_user_id','total_amount','shipping_fee','status_bling','stage_kanban','marketplace','vendor','items_json','order_date','status','payment_condition','payment_method','updated_at'];
    const payload = {
      id: existing ? existing.id : (orderData.id || `ord-${Date.now()}-${Math.floor(Math.random()*1000)}`),
      vendor_user_id: vendor_user_id || existing?.vendor_user_id || null,
      status: orderData.status || (orderData.stage_kanban === 'concluido_ganho' ? 'Aprovado' : 'Em Análise'),
      payment_condition: orderData.payment_condition || 'Faturado 30/60 dias (Boleto)',
      payment_method: orderData.payment_method || 'Boleto',
      updated_at: new Date().toISOString()
    };
    validCols.forEach(col => { if (orderData[col] !== undefined) payload[col] = orderData[col]; });
    // Garantir que vendor_user_id resolvido não seja sobrescrito
    payload.vendor_user_id = vendor_user_id || existing?.vendor_user_id || null;

    const { data, error } = await supabase
      .from('orders')
      .upsert(payload, { onConflict: 'id' })
      .select('*')
      .single();

    if (error) throw new Error(error.message);
    return data;
  }


  // ══════════════════════════════════════════════════════════════════════════
  //  HEALTH
  // ══════════════════════════════════════════════════════════════════════════

  async healthCheck() {
    const { error } = await supabase.from('profiles').select('count', { count: 'exact', head: true });
    return { supabase: !error, project: 'grfyhsrrzvodmvuhzije', auth: 'supabase_auth' };
  }
}

module.exports = new DatabaseService();
