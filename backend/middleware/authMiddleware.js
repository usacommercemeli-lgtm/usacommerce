/**
 * Auth & RBAC Middleware - NavigatorUSA CRM
 * USA COMMERCE - Controle de Acesso Baseado em Perfis (GERENTE, SUPERVISOR, VENDEDOR)
 */

const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'navigatorusa_secret_key_2026_v3';

/**
 * Middleware para validar o token JWT nas requisições HTTP
 */
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    // Para modo offline/demo local, resgatar usuário via header x-user-id se presente
    const demoUserId = req.headers['x-user-id'];
    if (demoUserId) {
      req.user = { id: demoUserId, role: req.headers['x-user-role'] || 'GERENTE' };
      return next();
    }
    return res.status(401).json({ success: false, message: 'Acesso negado. Token de autenticação não fornecido.' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ success: false, message: 'Token de acesso inválido ou expirado.' });
    }
    req.user = user;
    next();
  });
}

/**
 * Middleware de restrição por perfil (GERENTE, SUPERVISOR, VENDEDOR)
 */
function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      return res.status(403).json({ success: false, message: 'Perfil de usuário não identificado.' });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ 
        success: false, 
        message: `Acesso não permitido para o perfil ${req.user.role}. Requer: ${allowedRoles.join(' ou ')}.` 
      });
    }

    next();
  };
}

/**
 * Função utilitária para filtrar registros conforme a hierarquia do usuário logado:
 * - GERENTE: Visualiza 100% dos dados da empresa.
 * - SUPERVISOR: Visualiza apenas dados dos vendedores da sua equipe (equipe_id).
 * - VENDEDOR: Visualiza estritamente os seus próprios dados.
 */
function filterDataByRole(user, ordersList, clientsList = []) {
  if (!user || user.role === 'GERENTE') {
    return { orders: ordersList, clients: clientsList };
  }

  if (user.role === 'SUPERVISOR') {
    // Filtra dados da equipe do supervisor
    const teamUserIds = user.team_user_ids || [user.id];
    const filteredOrders = ordersList.filter(o => 
      teamUserIds.includes(o.vendor_user_id) || 
      (o.vendor && o.vendor.includes(user.team_name || 'Nordeste'))
    );
    const filteredClients = clientsList.filter(c => 
      teamUserIds.includes(c.owner_user_id) ||
      filteredOrders.some(o => o.client_id === c.id)
    );
    return { orders: filteredOrders, clients: filteredClients };
  }

  if (user.role === 'VENDEDOR') {
    // Filtra exclusivamente dados do vendedor logado
    const filteredOrders = ordersList.filter(o => 
      o.vendor_user_id === user.id || 
      (o.vendor && o.vendor.toLowerCase().includes(user.name.toLowerCase().split(' ')[0]))
    );
    const filteredClients = clientsList.filter(c => 
      c.owner_user_id === user.id || 
      filteredOrders.some(o => o.client_id === c.id)
    );
    return { orders: filteredOrders, clients: filteredClients };
  }

  return { orders: ordersList, clients: clientsList };
}

module.exports = {
  JWT_SECRET,
  authenticateToken,
  authorizeRoles,
  filterDataByRole
};
