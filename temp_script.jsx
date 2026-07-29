
    const { useState, useEffect, useMemo, useRef, memo, Component } = React;

    // ISOLATED CRASH-PROOF LUCIDE ICON COMPONENT
    const Icon = memo(({ name, className = "w-4 h-4" }) => {
      const containerRef = useRef(null);

      useEffect(() => {
        if (containerRef.current && window.lucide) {
          try {
            window.lucide.createIcons({
              root: containerRef.current,
              nameAttr: 'data-lucide'
            });
          } catch (e) {}
        }
      }, [name, className]);

      return (
        <span ref={containerRef} className="inline-flex items-center justify-center shrink-0">
          <i data-lucide={name} className={className}></i>
        </span>
      );
    });

    // REACT ERROR BOUNDARY TO PREVENT WHITE SCREEN ON DOM MUTATIONS
    class ErrorBoundary extends Component {
      constructor(props) {
        super(props);
        this.state = { hasError: false };
      }
      static getDerivedStateFromError(error) {
        return { hasError: true };
      }
      componentDidCatch(error, errorInfo) {
        console.warn("DOM reconciliation error caught safely:", error);
      }
      render() {
        if (this.state.hasError) {
          setTimeout(() => this.setState({ hasError: false }), 50);
        }
        return this.props.children;
      }
    }

    function App() {
      const [currentUser, setCurrentUser] = useState(() => {
        return (window.authService && window.authService.getCurrentUser()) || { name: 'Diretor Comercial USA', role: 'GERENTE', avatar: 'DC', equipe_name: 'Toda a Empresa' };
      });

      // NAVIGATION TABS & SUBTABS
      const [activeTab, setActiveTab] = useState('dashboard');
      const [activeSubTab, setActiveSubTab] = useState('routine');

      // FILTRO DE DATA EM MINHA ROTINA (Hoje, Ontem, Últimos 7 Dias, Últimos 30 Dias)
      const [routineDateFilter, setRoutineDateFilter] = useState('today');

      // SEARCH & FILTERS
      const [searchQuery, setSearchQuery] = useState('');
      const [marketplaceFilter, setMarketplaceFilter] = useState('all');

      // DRAG AND DROP STATE (MOUSE & TOUCH)
      const [draggedOrderId, setDraggedOrderId] = useState(null);
      const [dragOverStage, setDragOverStage] = useState(null);
      const touchItemRef = useRef(null);

      // FULL RICH DATASETS
      const [clients, setClients] = useState([
        { id: "cli-18283197890", name: "Hotel Porto Brasil Lem Ltda", document: "07.579.140/0001-05", city: "Luís Eduardo Magalhães", state: "BA", cep: "47850-000", email: "compras@hotelportobrasil.com.br", phone: "(77) 3628-1000", mobile: "557736281000", whatsapp: "557736281000", marketplace_origin: "Mercado Livre", vendor: "Antonio Carlos (Vendedor Direct)", is_lead: false, total_purchases: 15373.79, status: 'Ativo' },
        { id: "cli-26420600031", name: "Ana Beatriz Santos Sena", document: "054.132.351-27", city: "Rondonópolis", state: "MT", cep: "78740-385", email: "anabeatriz@gmail.com", phone: null, mobile: "556699882211", whatsapp: "556699882211", marketplace_origin: "Mercado Livre", vendor: "Juliana Paes (Vendedora SP/RJ)", is_lead: true, lead_score: 95, status: 'Novo Lead' },
        { id: "cli-26420243649", name: "Queila Da Silva Costa", document: "116.700.147-89", city: "São Gonçalo", state: "RJ", cep: "24726-300", email: "queila.costa@hotmail.com", phone: null, mobile: "5521977665544", whatsapp: "5521977665544", marketplace_origin: "Mercado Livre", vendor: "Juliana Paes (Vendedora SP/RJ)", is_lead: true, lead_score: 88, status: 'Em Contato' },
        { id: "cli-26420196117", name: "Lf Alves Restaurante Ltda", document: "40.403.085/0001-73", city: "São Paulo", state: "SP", cep: "02239-000", email: "contato@lfalvesrest.com.br", phone: "(11) 2239-0011", mobile: "5511988776655", whatsapp: "5511988776655", marketplace_origin: "Mercado Livre", vendor: "Juliana Paes (Vendedora SP/RJ)", is_lead: false, total_purchases: 8400.00, status: 'Ativo' },
        { id: "cli-26419096951", name: "Mariana Pinheiro Harnam", document: "106.901.517-21", city: "Rio De Janeiro", state: "RJ", cep: "22041-001", email: "mariana.harnam@gmail.com", phone: "(21) 98503-2293", mobile: "5521985032293", whatsapp: "5521985032293", marketplace_origin: "Mercado Livre", vendor: "Juliana Paes (Vendedora SP/RJ)", is_lead: true, lead_score: 72, status: 'Novo Lead' },
        { id: "cli-18283339144", name: "Antonio Carlos Moreira Figueiredo Filho", document: "797.093.895-72", city: "Lauro De Freitas", state: "BA", cep: "42700-000", email: "antonio.figueiredo@yahoo.com.br", phone: "(71) 3367-1290", mobile: "5571998412030", whatsapp: "5571998412030", marketplace_origin: "Mercado Livre", vendor: "Antonio Carlos (Vendedor Direct)", is_lead: false, total_purchases: 12450.00, status: 'Ativo' }
      ]);

      const [orders, setOrders] = useState([
        { id: "ord-1", order_number: "11412", channel_order_number: "2000014183576969", client_id: "cli-26420600031", client: { name: "Ana Beatriz Santos Sena" }, total_amount: 5477.00, shipping_fee: 0, status_bling: "Em Aberto", stage_kanban: "novo_pedido", marketplace: "Mercado Livre", vendor: "Juliana Paes", items_json: JSON.stringify([{ sku: "11734", name: "Multiprocessador De Alimentos 7 Discos Pa7pro Skymsen 220V", qty: 1, unit_price: 5477.00 }]), order_date: "2026-07-24T12:00:00.000Z", score: 95 },
        { id: "ord-2", order_number: "11411", channel_order_number: "2000014182922045", client_id: "cli-26420243649", client: { name: "Queila Da Silva Costa" }, total_amount: 2569.00, shipping_fee: 0, status_bling: "Em Aberto", stage_kanban: "novo_pedido", marketplace: "Mercado Livre", vendor: "Juliana Paes", items_json: JSON.stringify([{ sku: "675-1", name: "Refresqueira Venâncio Inox 2 Reservatórios 16 Lts Rv216", qty: 1, unit_price: 2569.00 }]), order_date: "2026-07-24T12:00:00.000Z", score: 88 },
        { id: "ord-3", order_number: "11408", channel_order_number: "2000014181958210", client_id: "cli-26419096951", client: { name: "Mariana Pinheiro Harnam" }, total_amount: 299.00, shipping_fee: 0, status_bling: "Em Aberto", stage_kanban: "novo_pedido", marketplace: "Mercado Livre", vendor: "Juliana Paes", items_json: JSON.stringify([{ sku: "PORTO-4BIO", name: "Jogo C/ 4 Travessas Oval Rasa Média Bio Preto Matte Porto Brasil", qty: 1, unit_price: 299.00 }]), order_date: "2026-07-24T12:00:00.000Z", score: 72 },
        { id: "ord-4", order_number: "11406", channel_order_number: "2000014179782190", client_id: "cli-18283339144", client: { name: "Antonio Carlos Moreira Figueiredo Filho" }, total_amount: 227.24, shipping_fee: 0, status_bling: "Em Aberto", stage_kanban: "novo_pedido", marketplace: "Mercado Livre", vendor: "Antonio Carlos", items_json: JSON.stringify([{ sku: "PORTO-4LATTE", name: "Jogo C/ 4 Travessas Oval Rasa Média Bio Latte Porto Brasil", qty: 1, unit_price: 227.24 }]), order_date: "2026-07-24T12:00:00.000Z", score: 80 },
        { id: "ord-5", order_number: "11410", channel_order_number: "2000017577911596", client_id: "cli-26420196117", client: { name: "Lf Alves Restaurante Ltda" }, total_amount: 2386.80, shipping_fee: 0, status_bling: "Em Aberto", stage_kanban: "primeiro_contato", marketplace: "Mercado Livre", vendor: "Juliana Paes", items_json: JSON.stringify([{ sku: "17180", name: "Mixer Profissional Industrial Haste Inox 250w 220v", qty: 1, unit_price: 2386.80 }]), order_date: "2026-07-24T12:00:00.000Z", score: 92 },
        { id: "ord-6", order_number: "11405", channel_order_number: "2000014179983102", client_id: "cli-18283249538", client: { name: "Ayumi Foods Ltda" }, total_amount: 1356.34, shipping_fee: 0, status_bling: "Atendido", stage_kanban: "visita_agendada", marketplace: "Mercado Livre", vendor: "Antonio Carlos", items_json: JSON.stringify([{ sku: "MARCPRO-2L", name: "Liquidificador Industrial Liquid Blend 2L Smart Marcpro", qty: 1, unit_price: 1356.34 }]), order_date: "2026-07-24T12:00:00.000Z", score: 90 },
        { id: "ord-7", order_number: "11404", channel_order_number: "2000014179782190", client_id: "cli-18283197890", client: { name: "Hotel Porto Brasil Lem Ltda" }, total_amount: 5373.79, shipping_fee: 0, status_bling: "Em Aberto", stage_kanban: "treinamento_marcado", marketplace: "Mercado Livre", vendor: "Antonio Carlos", items_json: JSON.stringify([{ sku: "AGILE-300S", name: "Cortador De Frios Semi-automático Agile 300s Prix Toledo", qty: 1, unit_price: 5373.79 }]), order_date: "2026-07-24T12:00:00.000Z", score: 98 }
      ]);

      const [commitments, setCommitments] = useState([
      ]);

      const vendorOrders = useMemo(() => {
        return orders.filter(o => o.vendor_user_id || (o.vendor && !o.vendor.includes('Atendimento USA COMMERCE')));
      }, [orders]);


      const [visits, setVisits] = useState([

        { id: "v-1", title: "Visita Técnica / Comercial: Hotel Porto Brasil", desc: "Demonstrar operação do Cortador de Frios Prix Toledo 220V.", time: "16:00", address: "Av. Barreiras, 1020 - Luís Eduardo Magalhães/BA", status: "agendada", date: "today", client: "Hotel Porto Brasil Lem Ltda" },
        { id: "v-2", title: "Acompanhamento de Instalação: Cozinha Sabor Baiano", desc: "Verificar ponto trifásico do Mixer Industrial 250W.", time: "10:30", address: "Lauro de Freitas/BA", status: "agendada", date: "today", client: "Cozinha Sabor Baiano" }
      ]);

      const [trainings, setTrainings] = useState([
        { id: "t-1", title: "Treinamento Técnico: Cortador de Frios Prix Toledo", client: "Hotel Porto Brasil Lem Ltda", date: "27/07/2026 15:00", technician: "Eng. Rafael Lima", status: "Confirmado", certificate: "Emitido" },
        { id: "t-2", title: "Treinamento de Operação: Multiprocessador Skymsen", client: "Ana Beatriz Santos Sena", date: "28/07/2026 10:00", technician: "Juliana Paes", status: "Agendado", certificate: "Pendente" }
      ]);

      const [kitchenProjects, setKitchenProjects] = useState([
        { id: 'prj-101', title: 'Cozinha Industrial Restaurante Sabor Baiano', client: 'Antonio Carlos Moreira Figueiredo Filho', dimensions: '10.0m (Comp) x 6.5m (Larg) x 3.2m (Alt)', segment: 'Restaurante & Buffet B2B', equipments: 'Multiprocessador Skymsen, Refresqueira Venâncio 16L, Cortador Prix Toledo', renderUrl: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=600&auto=format&fit=crop&q=60', architectStatus: 'concluido', architectName: 'Arq. Camila Vasconcelos', createdDate: '24/07/2026' }
      ]);

      // DRAWER & MODAL STATES
      const [selectedOrder, setSelectedOrder] = useState(null);
      const [drawerOpen, setDrawerOpen] = useState(false);
      const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
      const [modalTechOpen, setModalTechOpen] = useState(false);
      const [modalNewDealOpen, setModalNewDealOpen] = useState(false);
      const [modalCreateQuoteOpen, setModalCreateQuoteOpen] = useState(false);

      // TEAMS AND USERS SYSTEM STATE
      const [systemTeams, setSystemTeams] = useState([]);
      const [systemUsers, setSystemUsers] = useState([]);

      // ACTION MODAL STATES (REACT DRIVEN)
      const [selectedEditTeam, setSelectedEditTeam] = useState(null);
      const [modalEditTeamOpen, setModalEditTeamOpen] = useState(false);

      const [selectedEditUserRole, setSelectedEditUserRole] = useState(null);
      const [modalEditRoleOpen, setModalEditRoleOpen] = useState(false);

      const [selectedEditUserTeam, setSelectedEditUserTeam] = useState(null);
      const [modalEditUserTeamOpen, setModalEditUserTeamOpen] = useState(false);

      const [teamToDelete, setTeamToDelete] = useState(null);
      const [modalDeleteTeamOpen, setModalDeleteTeamOpen] = useState(false);

      const [modalCreateTeamOpen, setModalCreateTeamOpen] = useState(false);
      const [modalCreateUserOpen, setModalCreateUserOpen] = useState(false);

      const [selectedChangePasswordUser, setSelectedChangePasswordUser] = useState(null);
      const [modalChangePasswordOpen, setModalChangePasswordOpen] = useState(false);

      const [rolePermissionsMap, setRolePermissionsMap] = useState({
        MASTER:     { can_view_all_clients: true,  can_view_all_orders: true,  can_access_bi: true,  can_manage_team: true },
        GERENTE:    { can_view_all_clients: true,  can_view_all_orders: true,  can_access_bi: true,  can_manage_team: true },
        SUPERVISOR: { can_view_all_clients: false, can_view_all_orders: false, can_access_bi: true,  can_manage_team: false },
        VENDEDOR:   { can_view_all_clients: false, can_view_all_orders: false, can_access_bi: false, can_manage_team: false }
      });

      const fetchTeamsAndUsers = () => {
        if (window.authService) {
          window.authService.apiFetch('/api/v1/teams').then(res => {
            if (res && res.success) setSystemTeams(res.data || []);
          }).catch(() => {});

          window.authService.apiFetch('/api/v1/users').then(res => {
            if (res && res.success) setSystemUsers(res.data || []);
          }).catch(() => {});

          window.authService.apiFetch('/api/v1/orders').then(res => {
            if (res && res.success && res.data) setOrders(res.data);
          }).catch(() => {});


          window.authService.apiFetch('/api/v1/permissions').then(res => {
            if (res && res.data && res.data.length > 0) {
              const map = {};
              res.data.forEach(p => { map[p.role] = p; });
              setRolePermissionsMap(prev => ({ ...prev, ...map }));
            }
          }).catch(() => {});
        }
      };

      window.refreshTeamManagerUI = fetchTeamsAndUsers;

      const handleToggleRolePermission = async (targetRole, fieldKey, isChecked) => {
        if (targetRole === 'MASTER') return; // MASTER é totalmente inalterável
        if (currentUser.role !== 'MASTER' && targetRole === 'GERENTE') {
          if (window.showToast) window.showToast('Acesso Restrito', 'Apenas o usuário MASTER pode alterar as permissões de Gerente.', 'warning');
          return;
        }

        const updatedRolePerms = {
          ...rolePermissionsMap[targetRole],
          [fieldKey]: isChecked
        };

        setRolePermissionsMap(prev => ({
          ...prev,
          [targetRole]: updatedRolePerms
        }));

        try {
          const res = await window.authService.apiFetch('/api/v1/permissions', {
            method: 'POST',
            body: JSON.stringify({
              role: targetRole,
              ...updatedRolePerms
            })
          });
          if (res && res.permissions) {
            if (window.showToast) window.showToast('Permissão Atualizada!', `Permissão "${fieldKey}" alterada para ${targetRole}.`);
          }
        } catch (err) {
          if (window.showToast) window.showToast('Erro ao Salvar', 'Falha ao salvar permissões no banco.', 'danger');
        }
      };


      const handleSaveChangePasswordSubmit = async (e) => {
        e.preventDefault();
        if (!selectedChangePasswordUser) return;
        const form = e.target;
        const formData = new FormData(form);
        const password = (formData.get('new-user-password') || '').toString();

        if (!password || password.length < 6) {
          if (window.showToast) window.showToast('Senha Curta', 'A nova senha deve ter no mínimo 6 caracteres.', 'warning');
          return;
        }

        try {
          const res = await window.authService.apiFetch(`/api/v1/users/${selectedChangePasswordUser.id}/password`, {
            method: 'PATCH',
            body: JSON.stringify({ password })
          });
          if (res && res.success) {
            if (window.showToast) window.showToast('Senha Alterada com Sucesso!', `Nova senha salva para ${selectedChangePasswordUser.name}.`);
            setModalChangePasswordOpen(false);
            setSelectedChangePasswordUser(null);
            form.reset();
          } else {
            if (window.showToast) window.showToast('Erro ao Alterar Senha', res.message || 'Falha ao redefinir a senha.', 'danger');
          }
        } catch (err) {
          if (window.showToast) window.showToast('Erro', 'Não foi possível alterar a senha.', 'danger');
        }
      };


      // NATIVE REACT CREATION HANDLERS
      const handleCreateTeamSubmit = async (e) => {
        e.preventDefault();
        const form = e.target;
        const formData = new FormData(form);
        const name = (formData.get('new-team-name') || '').toString().trim();
        const supervisor_id = (formData.get('new-team-sup') || '').toString();

        if (!name) {
          if (window.showToast) window.showToast('Campo Obrigatório', 'Informe o nome da equipe.', 'warning');
          return;
        }

        if (!supervisor_id) {
          if (window.showToast) window.showToast('Supervisor Obrigatório', 'Selecione obrigatoriamente 1 Supervisor.', 'warning');
          return;
        }

        const supObj = systemUsers.find(u => u.id === supervisor_id);
        const selectedSellers = Array.from(form.querySelectorAll('input[name="new-team-sellers"]:checked')).map(cb => cb.value);

        try {
          // 1. Cria a equipe
          const res = await window.authService.apiFetch('/api/v1/teams', {
            method: 'POST',
            body: JSON.stringify({ name, supervisor_id, supervisor: supObj ? supObj.name : '' })
          });

          if (res && res.success) {
            const team = res.team;
            // 2. Vincula supervisor
            await window.authService.apiFetch(`/api/v1/users/${supervisor_id}/team`, {
              method: 'PATCH',
              body: JSON.stringify({ team_id: team.id, team_name: name })
            });

            // 3. Vincula vendedores selecionados
            for (const sId of selectedSellers) {
              await window.authService.apiFetch(`/api/v1/users/${sId}/team`, {
                method: 'PATCH',
                body: JSON.stringify({ team_id: team.id, team_name: name })
              });
            }

            if (window.showToast) window.showToast('Equipe Criada!', `Equipe "${name}" criada com sucesso.`);
            setModalCreateTeamOpen(false);
            form.reset();
            fetchTeamsAndUsers();
          } else {
            if (window.showToast) window.showToast('Erro ao Criar', res.message || 'Falha ao criar equipe.', 'danger');
          }
        } catch (err) {
          console.error('[CreateTeam Error]', err);
          if (window.showToast) window.showToast('Erro', 'Não foi possível criar a equipe.', 'danger');
        }
      };

      const handleCreateUserSubmit = async (e) => {
        e.preventDefault();
        const form = e.target;
        const formData = new FormData(form);
        const name = (formData.get('create-user-name') || '').toString().trim();
        const email = (formData.get('create-user-email') || '').toString().trim();
        const password = (formData.get('create-user-pass') || '').toString();
        const role = (formData.get('create-user-role') || '').toString();
        const teamId = (formData.get('create-user-team') || '').toString();

        if (!name || !email || !password || !role) {
          if (window.showToast) window.showToast('Campos Obrigatórios', 'Preencha Nome, E-mail, Senha e Perfil.', 'warning');
          return;
        }

        if (password.length < 6) {
          if (window.showToast) window.showToast('Senha Curta', 'A senha deve ter no mínimo 6 caracteres.', 'warning');
          return;
        }

        const tObj = systemTeams.find(t => t.id === teamId);

        try {
          const res = await window.authService.apiFetch('/api/v1/auth/register', {
            method: 'POST',
            body: JSON.stringify({
              name,
              email,
              password,
              role,
              equipe_id: tObj ? tObj.id : null,
              equipe_name: tObj ? tObj.name : null
            })
          });

          if (res && res.success) {
            if (window.showToast) window.showToast('Usuário Criado!', `${name} (${role}) adicionado(a) com sucesso.`);
            setModalCreateUserOpen(false);
            form.reset();
            fetchTeamsAndUsers();
          } else {
            if (window.showToast) window.showToast('Erro ao Criar Usuário', res.message || 'Falha ao cadastrar usuário.', 'danger');
          }
        } catch (err) {
          console.error('[CreateUser Error]', err);
          if (window.showToast) window.showToast('Erro', 'Falha ao cadastrar usuário.', 'danger');
        }
      };



      // NATIVE REACT ACTION HANDLERS
      const handleSaveEditTeamSubmit = async (e) => {
        e.preventDefault();
        if (!selectedEditTeam) return;
        const name = e.target.elements['edit-team-name']?.value.trim();
        const supervisor_id = e.target.elements['edit-team-sup']?.value;
        const max_sellers = parseInt(e.target.elements['edit-team-max']?.value || 10);

        if (!name) return;
        const supObj = systemUsers.find(u => u.id === supervisor_id);

        try {
          const res = await window.authService.apiFetch(`/api/v1/teams/${selectedEditTeam.id}`, {
            method: 'PATCH',
            body: JSON.stringify({
              name,
              supervisor_id: supervisor_id || null,
              supervisor: supObj ? supObj.name : null,
              max_sellers
            })
          });
          if (res && res.success) {
            if (window.showToast) window.showToast('Equipe Atualizada!', `Equipe "${name}" alterada com sucesso.`);
            setModalEditTeamOpen(false);
            fetchTeamsAndUsers();
          }
        } catch (err) {
          if (window.showToast) window.showToast('Erro', 'Não foi possível salvar a equipe.', 'danger');
        }
      };

      const handleConfirmDeleteTeam = async () => {
        if (!teamToDelete) return;
        try {
          const res = await window.authService.apiFetch(`/api/v1/teams/${teamToDelete.id}`, { method: 'DELETE' });
          if (res && res.success) {
            if (window.showToast) window.showToast('Equipe Excluída', `Equipe "${teamToDelete.name}" removida.`, 'info');
            setModalDeleteTeamOpen(false);
            setTeamToDelete(null);
            fetchTeamsAndUsers();
          }
        } catch (err) {
          if (window.showToast) window.showToast('Erro', 'Falha ao excluir a equipe.', 'danger');
        }
      };

      const handleSaveUserRoleSubmit = async (e) => {
        e.preventDefault();
        if (!selectedEditUserRole) return;
        const newRole = e.target.elements['user-new-role']?.value;
        if (!newRole) return;

        try {
          const res = await window.authService.apiFetch(`/api/v1/users/${selectedEditUserRole.id}/role`, {
            method: 'PATCH',
            body: JSON.stringify({ role: newRole })
          });
          if (res && res.success) {
            if (window.showToast) window.showToast('Cargo Atualizado!', `${selectedEditUserRole.name} agora é ${newRole}.`);
            setModalEditRoleOpen(false);
            setSelectedEditUserRole(null);
            fetchTeamsAndUsers();
          }
        } catch (err) {
          if (window.showToast) window.showToast('Erro', 'Falha ao atualizar cargo.', 'danger');
        }
      };

      const handleSaveUserTeamSubmit = async (e) => {
        e.preventDefault();
        if (!selectedEditUserTeam) return;
        const teamId = e.target.elements['user-new-team']?.value;
        const tObj = systemTeams.find(t => t.id === teamId);

        try {
          const res = await window.authService.apiFetch(`/api/v1/users/${selectedEditUserTeam.id}/team`, {
            method: 'PATCH',
            body: JSON.stringify({
              team_id: teamId || null,
              team_name: tObj ? tObj.name : null
            })
          });
          if (res && res.success) {
            if (window.showToast) window.showToast('Equipe Atribuída!', `${selectedEditUserTeam.name} alterado(a) de equipe.`);
            setModalEditUserTeamOpen(false);
            setSelectedEditUserTeam(null);
            fetchTeamsAndUsers();
          } else {
            if (window.showToast) window.showToast('Limite Excedido', res.message || 'Erro ao vincular equipe.', 'warning');
          }
        } catch (err) {
          if (window.showToast) window.showToast('Erro', 'Falha ao atribuir equipe.', 'danger');
        }
      };



      // FETCH FROM BACKEND SERVER & INITIALIZE MANAGERS
      useEffect(() => {
        fetch('/api/v1/pipeline')
          .then(r => r.json())
          .then(res => {
            if (res && res.success && res.stages) {
              const all = [];
              Object.values(res.stages).forEach(arr => all.push(...arr));
              if (all.length > 0) setOrders(all);
            }
          })
          .catch(() => {});

        fetchTeamsAndUsers();
      }, []);

      useEffect(() => {
        if (activeTab === 'settings' && activeSubTab === 'users-roles') {
          fetchTeamsAndUsers();
          if (window.teamManager) window.teamManager.init();
        }
      }, [activeTab, activeSubTab]);



      const handleCategoryClick = (catKey, defaultSubTab) => {
        setActiveTab(catKey);
        setActiveSubTab(defaultSubTab);
        setMobileMenuOpen(false);
      };

      const getItemInfo = (ord) => {
        let sku = ord.item_sku || '';
        let name = ord.item_name || '';
        if ((!sku || !name) && ord.items_json) {
          try {
            const items = typeof ord.items_json === 'string' ? JSON.parse(ord.items_json) : ord.items_json;
            if (Array.isArray(items) && items.length > 0) {
              sku = items[0].sku || items[0].codigo || 'SKU-BLING';
              name = items[0].name || items[0].descricao || items[0].nome || 'Produto Marketplace Bling ERP';
            }
          } catch (e) {}
        }
        return {
          sku: sku || '11734',
          name: name || 'Produto USA Commerce Bling ERP'
        };
      };

      const getClientName = (ord) => {
        if (ord.client && ord.client.name) return ord.client.name;
        if (ord.client_name) return ord.client_name;
        return 'Cliente Mercado Livre';
      };

      const filteredOrders = useMemo(() => {
        return orders.filter(o => {
          const matchMp = marketplaceFilter === 'all' || o.marketplace === marketplaceFilter;
          const q = searchQuery.toLowerCase();
          const clientName = getClientName(o);
          const item = getItemInfo(o);
          const matchSearch = !q || clientName.toLowerCase().includes(q) || (o.order_number || '').includes(q) || item.sku.toLowerCase().includes(q) || item.name.toLowerCase().includes(q);
          return matchMp && matchSearch;
        });
      }, [orders, marketplaceFilter, searchQuery]);

      const pipelineMetrics = useMemo(() => {
        let total = 0;
        let count = 0;
        filteredOrders.forEach(o => {
          if (o.stage_kanban !== 'perdido') {
            total += parseFloat(o.total_amount || 0);
            count++;
          }
        });
        return {
          totalFormatted: total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }),
          avgFormatted: (count > 0 ? total / count : 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }),
          count,
          forecastFormatted: (total * 0.75).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
        };
      }, [filteredOrders]);

      const routineKpiData = useMemo(() => {
        if (routineDateFilter === 'yesterday') {
          return { carteiraCount: '4', agendaCount: '1', visitasCount: '0', vendasValue: 'R$ 18.290,00' };
        } else if (routineDateFilter === '7days') {
          return { carteiraCount: '12', agendaCount: '14', visitasCount: '5', vendasValue: 'R$ 94.400,00' };
        } else if (routineDateFilter === '30days') {
          return { carteiraCount: '24', agendaCount: '45', visitasCount: '18', vendasValue: 'R$ 312.000,00' };
        }
        return { carteiraCount: '6', agendaCount: '3', visitasCount: '2', vendasValue: 'R$ 26.549,36' };
      }, [routineDateFilter]);

      const openDrawer = (orderOrClient) => {
        if (!orderOrClient) return;

        let targetOrder = orderOrClient;

        if (!orderOrClient.order_number) {
          const existingOrder = orders.find(o => o.client_id === orderOrClient.id || (o.client && o.client.name === orderOrClient.name));
          if (existingOrder) {
            targetOrder = existingOrder;
          } else {
            targetOrder = {
              id: 'ord-' + (orderOrClient.id || '101'),
              order_number: '11412',
              client_id: orderOrClient.id || 'cli-18283197890',
              client: { name: orderOrClient.name || 'Cliente USA Commerce' },
              total_amount: parseFloat(orderOrClient.total_purchases || orderOrClient.val || 15373.79),
              stage_kanban: 'novo_pedido',
              marketplace: orderOrClient.marketplace_origin || orderOrClient.origin || 'Mercado Livre',
              vendor: orderOrClient.vendor || 'Antonio Carlos (Vendedor Direct)'
            };
          }
        }

        setSelectedOrder(targetOrder);
        setDrawerOpen(true);
      };

      const updateStage = (orderId, newStage) => {
        setOrders(prev => prev.map(o => o.id === orderId ? { ...o, stage_kanban: newStage } : o));
        if (selectedOrder && selectedOrder.id === orderId) {
          setSelectedOrder(prev => ({ ...prev, stage_kanban: newStage }));
        }
        
        const targetOrder = orders.find(o => o.id === orderId);
        const stageLabels = { novo_pedido: 'NOVO PEDIDO', primeiro_contato: '1º CONTATO', visita_agendada: 'VISITA AGENDADA', treinamento_marcado: 'TREINAMENTO', concluido_ganho: 'GANHO / CONCLUÍDO', perdido: 'PERDIDO' };
        if (window.showToast) {
          window.showToast('Card Movido no Funil!', `Pedido #${targetOrder ? targetOrder.order_number : orderId} movido para ${stageLabels[newStage] || newStage.toUpperCase()}`, 'success');
        }
      };

      const handleDragStart = (e, orderId) => {
        setDraggedOrderId(orderId);
        e.dataTransfer.setData('text/plain', orderId);
        e.dataTransfer.effectAllowed = 'move';
      };

      const handleDragOver = (e, stageKey) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        if (dragOverStage !== stageKey) setDragOverStage(stageKey);
      };

      const handleDragLeave = (e, stageKey) => {
        if (dragOverStage === stageKey) setDragOverStage(null);
      };

      const handleDrop = (e, targetStageKey) => {
        e.preventDefault();
        const orderId = e.dataTransfer.getData('text/plain') || draggedOrderId;
        if (orderId) {
          updateStage(orderId, targetStageKey);
        }
        setDraggedOrderId(null);
        setDragOverStage(null);
      };

      const handleTouchStart = (e, orderId) => {
        touchItemRef.current = { orderId: orderId };
        setDraggedOrderId(orderId);
      };

      const handleTouchMove = (e) => {
        if (!touchItemRef.current) return;
        const touch = e.touches[0];
        const elementElement = document.elementFromPoint(touch.clientX, touch.clientY);
        if (elementElement) {
          const columnEl = elementElement.closest('[data-stage]');
          if (columnEl) {
            const stageKey = columnEl.getAttribute('data-stage');
            if (stageKey && stageKey !== dragOverStage) {
              setDragOverStage(stageKey);
            }
          }
        }
      };

      const handleTouchEnd = (e) => {
        if (!touchItemRef.current) return;
        const lastTouch = e.changedTouches[0];
        const targetEl = document.elementFromPoint(lastTouch.clientX, lastTouch.clientY);
        if (targetEl) {
          const columnEl = targetEl.closest('[data-stage]');
          if (columnEl) {
            const targetStageKey = columnEl.getAttribute('data-stage');
            if (targetStageKey) {
              updateStage(touchItemRef.current.orderId, targetStageKey);
            }
          }
        }
        touchItemRef.current = null;
        setDraggedOrderId(null);
        setDragOverStage(null);
      };

      const handleLogout = () => {
        if (window.authService) window.authService.logout();
        else window.location.href = 'login.html';
      };

      const drawerClient = useMemo(() => {
        if (!selectedOrder) return null;
        return clients.find(c => c.id === selectedOrder.client_id) || {
          name: getClientName(selectedOrder),
          document: "07.579.140/0001-05",
          city: "Luís Eduardo Magalhães",
          state: "BA",
          cep: "47850-000",
          email: "compras@hotelportobrasil.com.br",
          phone: "(77) 3628-1000",
          mobile: "557736281000",
          whatsapp: "557736281000",
          vendor: selectedOrder.vendor || "Antonio Carlos (Vendedor Direct)"
        };
      }, [selectedOrder, clients]);

      // DEFINIÇÃO DOS ITENS DO MENU SECUNDÁRIO DIREITO
      const categoriesConfig = {
        dashboard: {
          title: "Visão Geral",
          subOptions: [
            { key: 'routine', label: 'Minha Rotina', icon: 'clock' },
            { key: 'manager', label: 'Painel do Gestor', icon: 'bar-chart-3' }
          ]
        },
        pipeline: {
          title: "Funil de Vendas",
          subOptions: [
            { key: 'kanban', label: 'Quadro Kanban', icon: 'columns' },
            { key: 'list', label: 'Visão em Lista', icon: 'list' },
            { key: 'orders', label: 'Pedidos de Venda', icon: 'shopping-bag' },
            { key: 'history', label: 'Histórico / Fechados', icon: 'history' }
          ]
        },

        clients: {
          title: "Carteira & Leads",
          subOptions: [
            { key: 'recent', label: 'Leads Recentes', icon: 'user-plus' },
            { key: 'all-clients', label: 'Clientes (Pessoa/Empresa)', icon: 'building-2' }
          ]
        },
        agenda: {
          title: "Agenda & Atividades",
          subOptions: [
            { key: 'my-agenda', label: 'Minha Agenda', icon: 'calendar-days' },
            { key: 'visits', label: 'Visitas Comerciais', icon: 'navigation' },
            { key: 'trainings', label: 'Treinamentos Pós-Venda', icon: 'graduation-cap' }
          ]
        },
        'kitchen-projects': {
          title: "Projetos de Cozinha",
          subOptions: [
            { key: 'projects-3d', label: 'Projetos 3D Cozinha', icon: 'box' }
          ]
        },
        'pre-sale': {
          title: "Pré-Venda & Dúvidas",
          subOptions: [
            { key: 'questions', label: 'Perguntas & Respostas', icon: 'help-circle' }
          ]
        },
        bi: {
          title: "BI & Analytics",
          subOptions: [
            { key: 'reports', label: 'Relatórios de Vendas', icon: 'trending-up' }
          ]
        },
        automations: {
          title: "Automações",
          subOptions: [
            { key: 'workflows', label: 'Workflows & Regras', icon: 'git-merge' }
          ]
        },
        contracts: {
          title: "Contratos B2B",
          subOptions: [
            { key: 'docs', label: 'Documentos & Assinaturas', icon: 'file-text' }
          ]
        },
        gamification: {
          title: "Metas & Ranking",
          subOptions: [
            { key: 'ranking', label: 'Ranking da Equipe', icon: 'award' }
          ]
        },
        settings: {
          title: "Configurações",
          subOptions: [
            { key: 'general-settings', label: 'Geral & Empresa', icon: 'settings' },
            { key: 'integrations', label: 'Integrações Bling ERP', icon: 'database' },
            { key: 'users-roles', label: 'Equipe & Permissões', icon: 'users' }
          ]
        }
      };

      const currentCategory = categoriesConfig[activeTab] || categoriesConfig.dashboard;

      return (
        <div className="flex flex-col lg:flex-row h-screen overflow-hidden bg-slate-50 font-sans text-slate-900">
          
          {/* BARRA SUPERIOR MOBILE / TABLET (VISÍVEL APENAS EM TELAS < LG) */}
          <header className="lg:hidden flex items-center justify-between px-4 py-3 bg-white border-b border-slate-200 sticky top-0 z-30 shrink-0">
            <div className="flex items-center gap-3">
              <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 transition-all flex items-center justify-center">
                <Icon name="menu" className="w-5 h-5 text-slate-800" />
              </button>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center font-semibold text-xs shadow-sm">
                  <Icon name="compass" className="w-4 h-4 text-white" />
                </div>
                <h2 className="text-base font-semibold text-slate-900 tracking-tight">Navigator<span className="text-blue-600 font-semibold">USA</span></h2>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[0.68rem] font-semibold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-200">
                {currentCategory.title}
              </span>
              <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="w-8 h-8 rounded-full bg-blue-600 text-white font-semibold flex items-center justify-center text-xs shadow-sm">
                {(currentUser?.name || 'OP').split(' ').map(n=>n[0]).slice(0,2).join('')}
              </button>
            </div>
          </header>

          {/* BACKDROP ESCURO AO ABRIR O MENU NO TABLET/CELULAR */}
          {mobileMenuOpen && (
            <div className="lg:hidden fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-40 transition-opacity" onClick={() => setMobileMenuOpen(false)}></div>
          )}

          {/* === DUAL SIDEBAR CONTAINER (80px + 260px = 340px TOTAL, ADAPTÁVEL PARA TABLETS/CELULARES) === */}
          <div className={`flex flex-shrink-0 h-full z-50 shadow-2xl lg:shadow-lg fixed lg:static top-0 left-0 transition-transform duration-300 ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
            
            {/* 1. ESQUERDA: COLUNA SLIM DE ÍCONES (80PX) */}
            <aside className="w-[80px] bg-white border-r border-slate-200/80 flex flex-col items-center py-6 px-3 h-full">
              
              {/* TOP LOGO */}
              <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-500/20 shrink-0">
                <Icon name="compass" className="w-6 h-6 text-white" />
              </div>

              {/* LISTA VERTICAL DE ÍCONES ALINHADA PARALELA À PRIMEIRA SUB-OPÇÃO */}
              <nav className="flex flex-col items-center gap-3 mt-[40px] mb-auto py-1 overflow-y-auto no-scrollbar max-h-[calc(100vh-200px)]">
                {[
                  { key: 'dashboard', icon: 'layout-dashboard', label: 'Visão Geral', defaultSub: 'routine' },
                  { key: 'pipeline', icon: 'kanban', label: 'Funil de Vendas', defaultSub: 'kanban' },
                  { key: 'clients', icon: 'users', label: 'Carteira & Leads', defaultSub: 'recent' },
                  { key: 'agenda', icon: 'calendar', label: 'Agenda & Atividades', defaultSub: 'my-agenda' },
                  { key: 'kitchen-projects', icon: 'ruler', label: 'Projetos 3D', defaultSub: 'projects-3d' },
                  { key: 'pre-sale', icon: 'message-square', label: 'Pré-Venda', defaultSub: 'questions' },
                  { key: 'bi', icon: 'line-chart', label: 'BI Analytics', defaultSub: 'reports' },
                  { key: 'automations', icon: 'zap', label: 'Automações', defaultSub: 'workflows' },
                  { key: 'contracts', icon: 'file-check-2', label: 'Contratos', defaultSub: 'docs' },
                  { key: 'gamification', icon: 'trophy', label: 'Ranking', defaultSub: 'ranking' }
                ].map(cat => (
                  <button key={cat.key} title={cat.label} onClick={() => handleCategoryClick(cat.key, cat.defaultSub)} className={`icon-rail-btn ${activeTab === cat.key ? 'active' : ''}`}>
                    <Icon name={cat.icon} className="w-5 h-5" />
                  </button>
                ))}
              </nav>

              {/* BOTTOM ACTIONS (CONFIGURAÇÕES + LOGOUT) */}
              <div className="flex flex-col items-center gap-2 mt-auto shrink-0 pt-3 border-t border-slate-200/80 w-full">
                <button title="Configurações do Sistema" onClick={() => handleCategoryClick('settings', 'general-settings')} className={`icon-rail-btn ${activeTab === 'settings' ? 'active' : ''}`}>
                  <Icon name="settings" className="w-5 h-5" />
                </button>
                <button title="Sair da Conta" onClick={handleLogout} className="w-10 h-10 rounded-xl text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-all flex items-center justify-center shrink-0">
                  <Icon name="log-out" className="w-5 h-5" />
                </button>
              </div>
            </aside>

            {/* 2. DIREITA: PAINEL SECUNDÁRIO DE SUB-OPÇÕES (260PX) */}
            <div className="w-[260px] bg-white backdrop-blur-md border-r border-slate-200 flex flex-col justify-between p-6 overflow-y-auto no-scrollbar">
              
              <div>
                {/* BRAND HEADER & CATEGORY TITLE */}
                <div className="mb-6 pb-4 border-b border-slate-200/80 flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-semibold text-slate-900 tracking-tight">Navigator<span className="text-blue-600 font-semibold">USA</span></h2>
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mt-1">{currentCategory.title}</span>
                  </div>
                  <button onClick={() => setMobileMenuOpen(false)} className="lg:hidden p-1.5 rounded-lg bg-slate-100 text-slate-600">
                    <Icon name="x" className="w-4 h-4" />
                  </button>
                </div>

                {/* LISTA DE SUB-OPÇÕES DA CATEGORIA SELECIONADA */}
                <div className="space-y-1.5">
                  {currentCategory.subOptions.map(sub => (
                    <button key={sub.key} onClick={() => { setActiveSubTab(sub.key); setMobileMenuOpen(false); }} className={`sub-menu-item ${activeSubTab === sub.key ? 'active' : ''}`}>
                      <Icon name={sub.icon} className="w-4 h-4 text-slate-400" />
                      <span>{sub.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* USER PROFILE CARD NO RODAPÉ */}
              <div className="pt-6 border-t border-slate-200/80 mt-6 space-y-3">
                <div className="p-3 bg-white border border-slate-200 rounded-2xl flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-blue-600 text-white font-semibold flex items-center justify-center text-xs">
                    <Icon name="user-check" className="w-4 h-4 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs font-semibold text-slate-900 truncate">{currentUser?.name || 'Operador'}</h4>
                    <span className="text-[0.68rem] font-normal text-slate-500 block truncate">{currentUser?.role || 'GERENTE'} • USA COMMERCE</span>
                  </div>
                </div>
              </div>

            </div>

          </div>

          {/* MAIN CONTENT AREA */}
          <div className="flex-1 flex flex-col min-w-0 overflow-hidden bg-slate-50">
            
            <header className="min-h-16 bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-8 py-3 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 sticky top-0 z-10">
              <div>
                <h1 className="text-sm sm:text-base font-semibold text-slate-900 leading-tight">NavigatorUSA Commercial Engine</h1>
                <span className="text-xs font-normal text-slate-500 hidden sm:block">Inteligência de Vendas B2B em React 18 SPA</span>
              </div>

              <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                <div className="relative flex-1 sm:w-64">
                  <Icon name="search" className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Buscar cliente ou SKU..." className="w-full pl-9 pr-4 py-1.5 bg-slate-100 border border-slate-200 rounded-lg text-xs font-medium focus:outline-none focus:bg-white" />
                </div>

                <div className="flex items-center gap-2 bg-slate-100 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-700">
                  <Icon name="shopping-cart" className="w-3.5 h-3.5 text-slate-500" />
                  <select value={marketplaceFilter} onChange={(e) => setMarketplaceFilter(e.target.value)} className="bg-transparent focus:outline-none font-semibold">
                    <option value="all">Todos Marketplaces</option>
                    <option value="Mercado Livre">Mercado Livre</option>
                    <option value="Amazon">Amazon</option>
                  </select>
                </div>
              </div>
            </header>

            <main className="flex-1 overflow-y-auto p-4 sm:p-8">

              {/* === VIEW: VISÃO GERAL (DASHBOARD) === */}
              {activeTab === 'dashboard' && (
                <div className="space-y-6">
                  
                  {/* BARRA SUPERIOR DE SUB-ABAS E FILTRO DE DATA */}
                  <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 border-b border-slate-200 pb-4">
                    <div className="flex items-center gap-2">
                      <button onClick={() => setActiveSubTab('routine')} className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${activeSubTab === 'routine' ? 'bg-blue-600 text-white' : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 font-medium'}`}>Minha Rotina</button>
                      <button onClick={() => setActiveSubTab('manager')} className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${activeSubTab === 'manager' ? 'bg-blue-600 text-white' : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 font-medium'}`}>Painel do Gestor</button>
                    </div>

                    {/* FILTRO DE DATA PERSONALIZADO */}
                    <div className="flex items-center gap-1.5 bg-white border border-slate-200 p-1.5 rounded-2xl overflow-x-auto max-w-full">
                      <span className="text-xs font-semibold text-slate-400 px-2 flex items-center gap-1.5 shrink-0">
                        <Icon name="calendar" className="w-3.5 h-3.5 text-blue-600" /> Período:
                      </span>
                      {[
                        { key: 'today', label: 'Hoje' },
                        { key: 'yesterday', label: 'Ontem' },
                        { key: '7days', label: 'Últimos 7 Dias' },
                        { key: '30days', label: 'Últimos 30 Dias' }
                      ].map(f => (
                        <button key={f.key} onClick={() => setRoutineDateFilter(f.key)} className={`px-3 py-1.5 rounded-xl text-xs transition-all shrink-0 ${routineDateFilter === f.key ? 'bg-blue-600 text-white font-semibold shadow-none' : 'text-slate-600 font-medium hover:bg-slate-100'}`}>
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {activeSubTab === 'manager' ? (
                    /* DASHBOARD GERENCIAL DA EQUIPE DE VENDAS (ESTILO ADMIN DASHBOARD B2B) */
                    <div key="subtab-manager-dashboard" className="space-y-6">
                      
                      {/* === LINHA 1: 4 CARDS KPIS + STATUS DE VISITAS + RETENÇÃO B2B === */}
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                        
                        {/* 4 MINI CARDS KPIS DA EQUIPE (6 COLUNAS) */}
                        <div className="col-span-1 lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                          
                          {/* CARD 1: FATURAMENTO TOTAL DA EQUIPE */}
                          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-2 relative overflow-hidden">
                            <div className="flex items-center justify-between text-xs text-slate-400 font-semibold">
                              <span>Faturamento Total da Equipe</span>
                              <span>•••</span>
                            </div>
                            <h3 className="text-2xl font-semibold text-slate-900">R$ 124.563</h3>
                            <div className="flex items-center justify-between pt-1">
                              <span className="text-[0.68rem] font-semibold text-blue-600">↑ 92,4% Média da Equipe</span>
                              {/* MINI BARRAS */}
                              <div className="flex items-end gap-1 h-7">
                                <span className="w-1.5 h-3 bg-blue-200 rounded-sm"></span>
                                <span className="w-1.5 h-4 bg-blue-300 rounded-sm"></span>
                                <span className="w-1.5 h-3 bg-blue-200 rounded-sm"></span>
                                <span className="w-1.5 h-5 bg-blue-400 rounded-sm"></span>
                                <span className="w-1.5 h-7 bg-blue-600 rounded-sm"></span>
                              </div>
                            </div>
                          </div>

                          {/* CARD 2: TOTAL DE PEDIDOS FECHADOS */}
                          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-2 relative overflow-hidden">
                            <div className="flex items-center justify-between text-xs text-slate-400 font-semibold">
                              <span>Total de Pedidos Fechados</span>
                              <span>•••</span>
                            </div>
                            <h3 className="text-2xl font-semibold text-slate-900">18.425</h3>
                            <div className="flex items-center justify-between pt-1">
                              <span className="text-[0.68rem] font-semibold text-amber-600">↑ 60,2% Média da Equipe</span>
                              {/* SPARKLINE LILÁS */}
                              <svg className="w-16 h-6" viewBox="0 0 60 20">
                                <path d="M 0 15 Q 10 5, 20 12 T 40 2 T 60 10" fill="none" stroke="#8b5cf6" strokeWidth="2" strokeLinecap="round" />
                              </svg>
                            </div>
                          </div>

                          {/* CARD 3: TAXA DE CONVERSÃO DA EQUIPE */}
                          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-2 relative overflow-hidden">
                            <div className="flex items-center justify-between text-xs text-slate-400 font-semibold">
                              <span>Taxa de Conversão da Equipe</span>
                              <span>•••</span>
                            </div>
                            <h3 className="text-2xl font-semibold text-slate-900">35,5%</h3>
                            <div className="flex items-center justify-between pt-1">
                              <span className="text-[0.68rem] font-semibold text-rose-500">↓ 09,4% Média da Equipe</span>
                              {/* CIRCULAR PERCENT */}
                              <div className="w-8 h-8 rounded-full border-2 border-blue-600 border-t-transparent flex items-center justify-center text-[0.6rem] font-semibold text-blue-600">35%</div>
                            </div>
                          </div>

                          {/* CARD 4: TOTAL DE CLIENTES ATENDIDOS */}
                          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-2 relative overflow-hidden">
                            <div className="flex items-center justify-between text-xs text-slate-400 font-semibold">
                              <span>Clientes Atendidos no Mês</span>
                              <span>•••</span>
                            </div>
                            <h3 className="text-2xl font-semibold text-slate-900">58.426</h3>
                            <div className="flex items-center justify-between pt-1">
                              <span className="text-[0.68rem] font-semibold text-emerald-600">↘ 44,7% Média da Equipe</span>
                              {/* MINI BARRAS AZUL ESCURO */}
                              <div className="flex items-end gap-1 h-7">
                                <span className="w-1.5 h-4 bg-indigo-500 rounded-sm"></span>
                                <span className="w-1.5 h-6 bg-indigo-600 rounded-sm"></span>
                                <span className="w-1.5 h-3 bg-indigo-400 rounded-sm"></span>
                                <span className="w-1.5 h-7 bg-indigo-700 rounded-sm"></span>
                              </div>
                            </div>
                          </div>

                        </div>

                        {/* STATUS DE VISITAS E ATENDIMENTOS DA EQUIPE (3 COLUNAS) */}
                        <div className="col-span-1 lg:col-span-3 bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
                          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                                <Icon name="truck" className="w-4 h-4 text-blue-600" />
                              </div>
                              <div>
                                <h4 className="text-xs font-semibold text-slate-900">Status de Visitas Comerciais</h4>
                                <span className="text-[0.65rem] text-slate-400 block">Desempenho de Campo da Equipe</span>
                              </div>
                            </div>
                            <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">Semanal ▾</span>
                          </div>

                          {/* BARRA DE PROGRESSO MULTI-COR DE VISITAS */}
                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-[0.68rem] font-semibold text-slate-400">
                              <span>25%</span><span>45%</span><span>15%</span><span>15%</span>
                            </div>
                            <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden flex">
                              <div className="w-[25%] bg-blue-500"></div>
                              <div className="w-[45%] bg-emerald-500"></div>
                              <div className="w-[15%] bg-amber-400"></div>
                              <div className="w-[15%] bg-rose-500"></div>
                            </div>
                          </div>

                          <div className="space-y-2 text-xs pt-1">
                            <div className="flex items-center justify-between text-slate-700">
                              <span className="flex items-center gap-1.5 font-medium"><span className="w-2 h-2 rounded-full bg-blue-500"></span> Visitas No Prazo</span>
                              <strong className="font-semibold">1.253</strong>
                            </div>
                            <div className="flex items-center justify-between text-slate-700">
                              <span className="flex items-center gap-1.5 font-medium"><span className="w-2 h-2 rounded-full bg-emerald-500"></span> Demonstrações Concluídas</span>
                              <strong className="font-semibold">859</strong>
                            </div>
                            <div className="flex items-center justify-between text-slate-700">
                              <span className="flex items-center gap-1.5 font-medium"><span className="w-2 h-2 rounded-full bg-amber-400"></span> Em Andamento</span>
                              <strong className="font-semibold">320</strong>
                            </div>
                            <div className="flex items-center justify-between text-slate-700">
                              <span className="flex items-center gap-1.5 font-medium"><span className="w-2 h-2 rounded-full bg-rose-500"></span> Pendentes</span>
                              <strong className="font-semibold">320</strong>
                            </div>
                          </div>
                        </div>

                        {/* RETENÇÃO DE CLIENTES DA CARTEIRA B2B (3 COLUNAS) */}
                        <div className="col-span-1 lg:col-span-3 bg-white border border-slate-200 rounded-2xl p-5 space-y-3 flex flex-col justify-between">
                          <div>
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
                                  <Icon name="users" className="w-4 h-4 text-rose-600" />
                                </div>
                                <div>
                                  <h4 className="text-xs font-semibold text-slate-900">Retenção de Clientes B2B</h4>
                                  <span className="text-[0.65rem] text-slate-400 block">Taxa de Recorrência da Carteira</span>
                                </div>
                              </div>
                              <span>•••</span>
                            </div>

                            <div className="text-center my-3">
                              <h3 className="text-3xl font-semibold text-slate-900">85%</h3>
                              <span className="text-xs font-semibold text-blue-600 block mt-0.5">↑ +5,2% em relação ao mês anterior</span>
                            </div>
                          </div>

                          {/* GRÁFICO DE ONDA DE RETENÇÃO */}
                          <svg className="w-full h-14" viewBox="0 0 200 40">
                            <path d="M 0 30 Q 30 10, 60 25 T 120 5 T 180 20 T 200 10 L 200 40 L 0 40 Z" fill="#eff6ff" />
                            <path d="M 0 30 Q 30 10, 60 25 T 120 5 T 180 20 T 200 10" fill="none" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" />
                          </svg>
                        </div>

                      </div>

                      {/* === LINHA 2: VISÃO GERAL DE VENDAS DA EQUIPE + DONUT STATUS + GAUGE CATEGORIAS === */}
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                        
                        {/* GRÁFICO DE LINHAS DUPLAS DE VENDAS DOS VENDEDORES (6 COLUNAS) */}
                        <div className="col-span-1 lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pb-2 border-b border-slate-100">
                            <div className="flex items-start gap-2.5">
                              <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
                                <Icon name="trending-up" className="w-4 h-4 text-emerald-700" />
                              </div>
                              <div>
                                <h4 className="text-sm font-semibold text-slate-900 leading-snug">Visão Geral de Vendas da Equipe</h4>
                                <span className="text-[0.68rem] text-slate-400 font-normal block mt-0.5">Acompanhamento diário de metas e fechamentos dos vendedores</span>
                              </div>
                            </div>
                            <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-xl shrink-0">Esta Semana ▾</span>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                            {/* VALORES À ESQUERDA */}
                            <div className="md:col-span-4 grid grid-cols-2 md:grid-cols-1 gap-3 border-b md:border-b-0 md:border-r border-slate-100 pb-3 md:pb-0 md:pr-3">
                              <div className="p-3 bg-blue-50/60 border border-blue-100 rounded-xl space-y-1">
                                <h3 className="text-xl font-semibold text-slate-900">5.458</h3>
                                <span className="text-[0.68rem] font-semibold text-blue-600 block">Volume Vendido (R$)</span>
                              </div>

                              <div className="p-3 bg-amber-50/60 border border-amber-100 rounded-xl space-y-1">
                                <h3 className="text-xl font-semibold text-slate-900">1.254</h3>
                                <span className="text-[0.68rem] font-semibold text-amber-600 block">Pedidos em Negociação</span>
                              </div>
                            </div>

                            {/* GRÁFICO DE DUAS LINHAS SVG */}
                            <div className="md:col-span-8 overflow-x-auto">
                              <svg className="w-full min-w-[260px] h-44" viewBox="0 0 300 130">
                                <line x1="0" y1="30" x2="300" y2="30" stroke="#f1f5f9" strokeDasharray="2 2" />
                                <line x1="0" y1="70" x2="300" y2="70" stroke="#f1f5f9" strokeDasharray="2 2" />
                                <line x1="0" y1="100" x2="300" y2="100" stroke="#cbd5e1" />
                                
                                {/* LINHA LILÁS (FATURAMENTO) */}
                                <path d="M 10 30 Q 50 80, 90 40 T 170 60 T 240 100 T 290 60" fill="none" stroke="#6366f1" strokeWidth="2.5" strokeLinecap="round" />
                                {/* LINHA AMARELA (PEDIDOS EM ANDAMENTO) */}
                                <path d="M 10 90 Q 50 40, 90 50 T 170 20 T 240 20 T 290 20" fill="none" stroke="#eab308" strokeWidth="2.5" strokeLinecap="round" />
                                
                                {/* MARCADORES CIRCULARES */}
                                <circle cx="90" cy="40" r="4" fill="#6366f1" />
                                <circle cx="170" cy="20" r="4" fill="#eab308" />

                                {['01 Jan', '03 Jan', '05 Jan', '07 Jan', '09 Jan', '11 Jan'].map((d, i) => (
                                  <text key={i} x={15 + i * 50} y="118" fontSize="9" fill="#64748b" fontWeight="500">{d}</text>
                                ))}
                              </svg>
                            </div>
                          </div>
                        </div>

                        {/* DONUT CHART: RESUMO DE STATUS DOS PEDIDOS DA EQUIPE (3 COLUNAS) */}
                        <div className="col-span-1 lg:col-span-3 bg-white border border-slate-200 rounded-2xl p-5 space-y-3 flex flex-col justify-between">
                          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                                <Icon name="shopping-bag" className="w-4 h-4 text-blue-600" />
                              </div>
                              <div>
                                <h4 className="text-xs font-semibold text-slate-900">Resumo de Pedidos</h4>
                                <span className="text-[0.65rem] text-slate-400 block">Status da Carteira de Vendas</span>
                              </div>
                            </div>
                            <span>•••</span>
                          </div>

                          {/* DONUT CHART SVG */}
                          <div className="relative flex items-center justify-center my-2">
                            <svg className="w-36 h-36 transform -rotate-90" viewBox="0 0 36 36">
                              <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#f1f5f9" strokeWidth="4" />
                              <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#4f46e5" strokeWidth="4" strokeDasharray="45, 100" />
                              <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#06b6d4" strokeWidth="4" strokeDasharray="30, 100" strokeDashoffset="-45" />
                              <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#f43f5e" strokeWidth="4" strokeDasharray="25, 100" strokeDashoffset="-75" />
                            </svg>
                            <div className="absolute text-center">
                              <span className="text-[0.65rem] font-normal text-slate-400 block">Total Pedidos</span>
                              <strong className="text-xs font-semibold text-slate-900">100%</strong>
                            </div>
                          </div>

                          <div className="flex items-center justify-between text-[0.68rem] font-semibold text-slate-600 pt-2 border-t border-slate-100 flex-wrap gap-1">
                            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-indigo-600"></span> Concluídos (45%)</span>
                            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-cyan-500"></span> Novos (30%)</span>
                            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-rose-500"></span> Em Negociação (25%)</span>
                          </div>
                        </div>

                        {/* GAUGE CHART: VENDAS POR CATEGORIA DE EQUIPAMENTO (3 COLUNAS) */}
                        <div className="col-span-1 lg:col-span-3 bg-white border border-slate-200 rounded-2xl p-5 space-y-3 flex flex-col justify-between">
                          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                                <Icon name="package" className="w-4 h-4 text-amber-600" />
                              </div>
                              <div>
                                <h4 className="text-xs font-semibold text-slate-900">Vendas por Categoria</h4>
                                <span className="text-[0.65rem] text-slate-400 block">Equipamentos & Utensílios</span>
                              </div>
                            </div>
                            <span>•••</span>
                          </div>

                          {/* SEMI CIRCLE GAUGE SVG */}
                          <div className="relative flex items-center justify-center my-2">
                            <svg className="w-48 h-24" viewBox="0 0 100 50">
                              <path d="M 10 50 A 40 40 0 0 1 90 50" fill="none" stroke="#f1f5f9" strokeWidth="7" />
                              <path d="M 10 50 A 40 40 0 0 1 30 18" fill="none" stroke="#f43f5e" strokeWidth="7" />
                              <path d="M 30 18 A 40 40 0 0 1 50 10" fill="none" stroke="#06b6d4" strokeWidth="7" />
                              <path d="M 50 10 A 40 40 0 0 1 70 18" fill="none" stroke="#10b981" strokeWidth="7" />
                              <path d="M 70 18 A 40 40 0 0 1 90 50" fill="none" stroke="#f59e0b" strokeWidth="7" />
                            </svg>
                            <div className="absolute bottom-2 text-center pointer-events-none">
                              <span className="text-[0.6rem] font-normal text-slate-400 block leading-tight">Itens Faturados</span>
                              <strong className="text-xs font-bold text-slate-900 block leading-tight mt-0.5">25.59K</strong>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-1 text-[0.68rem] font-semibold text-slate-600 pt-2 border-t border-slate-100">
                            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-rose-500"></span> Cozinhas Inox</span>
                            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-cyan-500"></span> Refrigeração</span>
                            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500"></span> Processadores</span>
                            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-500"></span> Projetos 3D</span>
                          </div>
                        </div>

                      </div>

                      {/* === LINHA 3: TOP CLIENTES + RANKING DOS VENDEDORES + FATURAMENTO POR REGIÃO (ESTADOS BRASIL) === */}
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                        
                        {/* 1. PRINCIPAIS CLIENTES DA EQUIPE (4 COLUNAS) */}
                        <div className="col-span-1 lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                                <Icon name="users" className="w-4 h-4 text-emerald-700" />
                              </div>
                              <div>
                                <h4 className="text-xs font-semibold text-slate-900">Principais Clientes B2B</h4>
                                <span className="text-[0.65rem] text-slate-400 block">Maior volume de compras acumuladas</span>
                              </div>
                            </div>
                            <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">Anual ▾</span>
                          </div>

                          <div className="space-y-3 text-xs">
                            {[
                              { name: 'Hotel Porto Brasil Lem Ltda', purchases: '15 Pedidos', val: 'R$ 15.373', avatar: 'HP' },
                              { name: 'Lf Alves Restaurante Ltda', purchases: '18 Pedidos', val: 'R$ 8.400', avatar: 'LF' },
                              { name: 'Antonio Carlos Moreira Figueiredo', purchases: '24 Pedidos', val: 'R$ 12.450', avatar: 'AC' },
                              { name: 'Ayumi Foods Alimentícia Ltda', purchases: '27 Pedidos', val: 'R$ 6.780', avatar: 'AF' }
                            ].map((c, idx) => (
                              <div key={`top-c-${idx}`} className="flex items-center justify-between p-2.5 bg-slate-50 border border-slate-100 rounded-xl">
                                <div className="flex items-center gap-2.5">
                                  <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-700 font-semibold flex items-center justify-center text-[0.7rem]">
                                    {c.avatar}
                                  </div>
                                  <div>
                                    <strong className="text-slate-900 font-semibold block truncate max-w-[140px]">{c.name}</strong>
                                    <span className="text-[0.68rem] text-slate-400 font-normal">{c.purchases}</span>
                                  </div>
                                </div>
                                <strong className="font-semibold text-emerald-600">{c.val}</strong>
                              </div>
                            ))}
                          </div>

                          <div className="pt-2 border-t border-slate-100 text-right">
                            <span className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer">Ver Todos os Clientes →</span>
                          </div>
                        </div>

                        {/* 2. RANKING DOS VENDEDORES DA EQUIPE (4 COLUNAS) */}
                        <div className="col-span-1 lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center shrink-0">
                                <Icon name="award" className="w-4 h-4 text-purple-700" />
                              </div>
                              <div>
                                <h4 className="text-xs font-semibold text-slate-900">Ranking dos Melhores Vendedores</h4>
                                <span className="text-[0.65rem] text-slate-400 block">Desempenho da Equipe Comercial</span>
                              </div>
                            </div>
                            <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded shrink-0">Anual ▾</span>
                          </div>

                          <div className="space-y-3 text-xs">
                            {[
                              { name: 'Antonio Carlos', id: 'Matrícula #76431', rating: '5.00/5.00 ⭐⭐⭐⭐⭐', avatar: 'AC' },
                              { name: 'Juliana Paes', id: 'Matrícula #76432', rating: '4.95/5.00 ⭐⭐⭐⭐⭐', avatar: 'JP' },
                              { name: 'Rafael Lima', id: 'Matrícula #76433', rating: '4.90/5.00 ⭐⭐⭐⭐⭐', avatar: 'RL' },
                              { name: 'Camila Vasconcelos', id: 'Matrícula #76434', rating: '4.88/5.00 ⭐⭐⭐⭐⭐', avatar: 'CV' }
                            ].map((v, idx) => (
                              <div key={`top-v-${idx}`} className="flex items-center justify-between gap-2 p-2.5 bg-slate-50 border border-slate-100 rounded-xl">
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <div className="w-7 h-7 rounded-full bg-purple-100 text-purple-700 font-semibold flex items-center justify-center text-[0.7rem] shrink-0">
                                    {v.avatar}
                                  </div>
                                  <div className="min-w-0">
                                    <strong className="text-slate-900 font-semibold block truncate">
                                      {v.name} <span className="text-emerald-500 text-[0.65rem]">✓</span>
                                    </strong>
                                    <span className="text-[0.68rem] text-slate-400 font-normal block truncate">{v.id}</span>
                                  </div>
                                </div>
                                <span className="text-[0.65rem] font-semibold text-amber-600 bg-amber-50 px-2 py-0.5 rounded border border-amber-200 shrink-0 whitespace-nowrap">
                                  {v.rating}
                                </span>
                              </div>
                            ))}
                          </div>

                          <div className="pt-2 border-t border-slate-100 text-right">
                            <span className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer">Ver Todos os Vendedores →</span>
                          </div>
                        </div>

                        {/* 3. FATURAMENTO DA EQUIPE POR ESTADO / REGIÃO (4 COLUNAS) */}
                        <div className="col-span-1 lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                                <Icon name="globe" className="w-4 h-4 text-blue-700" />
                              </div>
                              <div>
                                <h4 className="text-xs font-semibold text-slate-900">Vendas por Estado / Região</h4>
                                <span className="text-[0.65rem] text-slate-400 block">Distribuição Geográfica de Vendas</span>
                              </div>
                            </div>
                            <span>•••</span>
                          </div>

                          {/* MAPA E LISTA DE ESTADOS */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                            <div className="bg-blue-50/50 border border-blue-100 rounded-xl p-3 flex items-center justify-center relative min-h-[140px]">
                              <svg className="w-full h-full opacity-40" viewBox="0 0 100 80">
                                <circle cx="30" cy="40" r="8" fill="#3b82f6" opacity="0.4" />
                                <circle cx="30" cy="40" r="3" fill="#2563eb" />
                                <circle cx="65" cy="30" r="8" fill="#10b981" opacity="0.4" />
                                <circle cx="65" cy="30" r="3" fill="#10b981" />
                                <circle cx="50" cy="60" r="8" fill="#f59e0b" opacity="0.4" />
                                <circle cx="50" cy="60" r="3" fill="#f59e0b" />
                              </svg>
                              <span className="absolute text-[0.65rem] font-semibold text-blue-900 bg-white px-2 py-0.5 rounded shadow-sm border border-blue-200">
                                📍 Brasil B2B (100%)
                              </span>
                            </div>

                            <div className="space-y-1.5 font-semibold text-slate-700">
                              <div className="flex items-center justify-between p-1.5 bg-slate-50 rounded"><span>🇧🇷 São Paulo (SP)</span><span className="text-blue-600">85%</span></div>
                              <div className="flex items-center justify-between p-1.5 bg-slate-50 rounded"><span>🇧🇷 Bahia (BA)</span><span className="text-emerald-600">74%</span></div>
                              <div className="flex items-center justify-between p-1.5 bg-slate-50 rounded"><span>🇧🇷 Mato Grosso (MT)</span><span className="text-amber-600">67%</span></div>
                              <div className="flex items-center justify-between p-1.5 bg-slate-50 rounded"><span>🇧🇷 Rio de Janeiro (RJ)</span><span className="text-purple-600">63%</span></div>
                              <div className="flex items-center justify-between p-1.5 bg-slate-50 rounded"><span>🇺🇸 Exportação USA</span><span className="text-rose-600">81%</span></div>
                            </div>
                          </div>

                          <div className="pt-2 border-t border-slate-100 text-right">
                            <span className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer">Ver Todas as Regiões →</span>
                          </div>
                        </div>

                      </div>

                      {/* === LINHA 4: TABELA PEDIDOS RECENTES DOS VENDEDORES + FORMAS DE PAGAMENTO + SATISFAÇÃO DO CLIENTE (NPS) === */}
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                        
                        {/* 1. TABELA DE PEDIDOS RECENTES DA EQUIPE (8 COLUNAS) */}
                        <div className="col-span-1 lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pb-2 border-b border-slate-100">
                            <div className="flex items-start gap-2.5">
                              <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0 mt-0.5">
                                <Icon name="shopping-cart" className="w-4 h-4 text-blue-600" />
                              </div>
                              <div>
                                <h4 className="text-sm font-semibold text-slate-900 leading-snug">Pedidos Recentes da Equipe Comercial</h4>
                                <span className="text-[0.68rem] text-slate-400 font-normal block mt-0.5">Últimos pedidos registrados pelos vendedores com margem de lucro e status</span>
                              </div>
                            </div>
                            <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-xl shrink-0">Esta Semana ▾</span>
                          </div>

                          {/* TABELA DE PEDIDOS DA EQUIPE */}
                          <div className="overflow-x-auto">
                            <table className="w-full min-w-[650px] text-left text-xs">
                              <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-100">
                                <tr>
                                  <th className="p-2.5">PEDIDO #</th>
                                  <th className="p-2.5">VENDEDOR / CLIENTE</th>
                                  <th className="p-2.5">DATA / HORA</th>
                                  <th className="p-2.5">VALOR TOTAL</th>
                                  <th className="p-2.5">LUCRO LÍQUIDO</th>
                                  <th className="p-2.5">STATUS ERP</th>
                                  <th className="p-2.5 text-right">AÇÕES</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100 font-normal">
                                {[
                                  { id: 'INV-1002', name: 'Ana Beatriz Santos Sena', vendor: 'Juliana Paes', date: '27 Jul, 2026 10:30', val: 'R$ 5.477,00', profit: 'R$ 1.830,92', status: 'Faturado', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
                                  { id: 'INV-1004', name: 'Queila Da Silva Costa', vendor: 'Juliana Paes', date: '27 Jul, 2026 11:15', val: 'R$ 2.569,00', profit: 'R$ 783,83', status: 'Em Análise', color: 'bg-amber-50 text-amber-700 border-amber-200' },
                                  { id: 'INV-1005', name: 'Hotel Porto Brasil Lem Ltda', vendor: 'Antonio Carlos', date: '26 Jul, 2026 14:00', val: 'R$ 15.373,79', profit: 'R$ 4.500,00', status: 'Faturado', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
                                  { id: 'INV-1006', name: 'Lf Alves Restaurante Ltda', vendor: 'Juliana Paes', date: '26 Jul, 2026 16:45', val: 'R$ 8.400,00', profit: 'R$ 2.450,00', status: 'Faturado', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
                                  { id: 'INV-1007', name: 'Mariana Pinheiro Harnam', vendor: 'Juliana Paes', date: '25 Jul, 2026 09:20', val: 'R$ 299,00', profit: 'R$ 92,93', status: 'Pendente', color: 'bg-amber-50 text-amber-700 border-amber-200' }
                                ].map((row, idx) => (
                                  <tr key={`mgr-ord-${idx}`} className="hover:bg-slate-50 transition-all">
                                    <td className="p-2.5 font-semibold text-blue-600">{row.id}</td>
                                    <td className="p-2.5">
                                      <strong className="text-slate-900 font-semibold block">{row.name}</strong>
                                      <span className="text-[0.68rem] text-slate-400 font-normal">Vendedor: {row.vendor}</span>
                                    </td>
                                    <td className="p-2.5 text-slate-500 font-medium">{row.date}</td>
                                    <td className="p-2.5 font-semibold text-slate-900">{row.val}</td>
                                    <td className="p-2.5 font-semibold text-emerald-600">{row.profit}</td>
                                    <td className="p-2.5">
                                      <span className={`px-2 py-0.5 rounded-full text-[0.65rem] font-semibold border ${row.color}`}>
                                        {row.status}
                                      </span>
                                    </td>
                                    <td className="p-2.5 text-right"><button className="text-slate-400 hover:text-slate-600 font-bold p-1">•••</button></td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>

                          {/* FOOTER TABELA */}
                          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 pt-3 border-t border-slate-100 text-xs text-slate-500 font-medium">
                            <div className="flex items-center gap-2 shrink-0">
                              <div className="w-8 h-4 bg-blue-600 rounded-full p-0.5 flex items-center cursor-pointer">
                                <div className="w-3.5 h-3.5 bg-white rounded-full shadow-md translate-x-3.5 transition-all"></div>
                              </div>
                              <span>Modo Denso</span>
                            </div>
                            <div className="flex items-center gap-3 flex-wrap">
                              <span>Linhas por página: 5 ▾</span>
                              <span>1-5 de 1.000</span>
                              <div className="flex items-center gap-1">
                                <button className="w-6 h-6 rounded bg-slate-100 flex items-center justify-center font-semibold text-slate-600">‹</button>
                                <button className="w-6 h-6 rounded bg-slate-100 flex items-center justify-center font-semibold text-slate-600">›</button>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* 2. COLUNA DIREITA: FORMAS DE PAGAMENTO + SATISFAÇÃO DO CLIENTE (NPS) (4 COLUNAS) */}
                        <div className="col-span-1 lg:col-span-4 space-y-5">
                          
                          {/* FORMAS DE PAGAMENTO FATURADAS (PIE CHART 5 CORES SVG) */}
                          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
                            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                              <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
                                  <Icon name="credit-card" className="w-4 h-4 text-amber-700" />
                                </div>
                                <div>
                                  <h4 className="text-xs font-semibold text-slate-900">Formas de Pagamento</h4>
                                  <span className="text-[0.65rem] text-slate-400 block">Opções Utilizadas pelos Vendedores</span>
                                </div>
                              </div>
                              <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">Semanal ▾</span>
                            </div>

                            {/* PIE CHART SVG 5 CORES */}
                            <div className="flex items-center justify-center my-2">
                              <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 32 32">
                                <circle cx="16" cy="16" r="14" fill="none" stroke="#4f46e5" strokeWidth="6" strokeDasharray="35 100" />
                                <circle cx="16" cy="16" r="14" fill="none" stroke="#eab308" strokeWidth="6" strokeDasharray="25 100" strokeDashoffset="-35" />
                                <circle cx="16" cy="16" r="14" fill="none" stroke="#ef4444" strokeWidth="6" strokeDasharray="15 100" strokeDashoffset="-60" />
                                <circle cx="16" cy="16" r="14" fill="none" stroke="#06b6d4" strokeWidth="6" strokeDasharray="15 100" strokeDashoffset="-75" />
                                <circle cx="16" cy="16" r="14" fill="none" stroke="#10b981" strokeWidth="6" strokeDasharray="10 100" strokeDashoffset="-90" />
                              </svg>
                            </div>

                            <div className="grid grid-cols-2 gap-1 text-[0.65rem] font-semibold text-slate-600 pt-1 border-t border-slate-100">
                              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-indigo-600"></span> Boleto 30/60D</span>
                              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-500"></span> PIX à Vista</span>
                              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-rose-500"></span> Cartão Corp.</span>
                              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-cyan-500"></span> Carta Crédito</span>
                            </div>
                          </div>

                          {/* SATISFAÇÃO DO CLIENTE & AVALIAÇÃO NPS DA EQUIPE */}
                          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
                            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                              <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                                  <Icon name="smile" className="w-4 h-4 text-blue-600" />
                                </div>
                                <div>
                                  <h4 className="text-xs font-semibold text-slate-900">Satisfação do Cliente (NPS)</h4>
                                  <span className="text-[0.65rem] text-slate-400 block">Avaliação do Atendimento da Equipe</span>
                                </div>
                              </div>
                              <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">Semanal ▾</span>
                            </div>

                            <div className="flex items-center justify-between">
                              <div>
                                <h3 className="text-3xl font-semibold text-slate-900">4,9 <span className="text-sm font-normal text-slate-400">/ 5</span></h3>
                                <span className="text-[0.68rem] text-amber-500 font-semibold">⭐⭐⭐⭐⭐ Baseado em 25.847 avaliações</span>
                              </div>
                            </div>

                            {/* BARRAS DE ESTRELAS 5 A 1 */}
                            <div className="space-y-1 text-[0.68rem] text-slate-600 font-semibold pt-2 border-t border-slate-100">
                              <div className="flex items-center gap-2">
                                <span>5★</span>
                                <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                  <div className="h-full bg-amber-400 rounded-full w-[90%]"></div>
                                </div>
                                <span className="w-6 text-right">90%</span>
                              </div>

                              <div className="flex items-center gap-2">
                                <span>4★</span>
                                <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                  <div className="h-full bg-amber-400 rounded-full w-[75%]"></div>
                                </div>
                                <span className="w-6 text-right">75%</span>
                              </div>

                              <div className="flex items-center gap-2">
                                <span>3★</span>
                                <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                  <div className="h-full bg-amber-400 rounded-full w-[67%]"></div>
                                </div>
                                <span className="w-6 text-right">67%</span>
                              </div>

                              <div className="flex items-center gap-2">
                                <span>2★</span>
                                <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                  <div className="h-full bg-amber-400 rounded-full w-[44%]"></div>
                                </div>
                                <span className="w-6 text-right">44%</span>
                              </div>
                            </div>

                          </div>

                        </div>

                      </div>

                    </div>
                  ) : (
                    /* SUB-TAB MINHA ROTINA: CARDS DE KPIS, GRÁFICOS VISÃO GERAL DE VENDAS E ESTATÍSTICAS B2B */
                    <div className="space-y-6">

                      {/* 1. OS 4 CARDS QUANTITATIVOS COLORIDOS */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="bg-gradient-to-r from-cyan-400 to-blue-500 rounded-2xl p-5 text-white flex items-center justify-between shadow-none hover:opacity-95 transition-all">
                          <div>
                            <h2 className="text-3xl font-semibold tracking-tight text-white">{routineKpiData.carteiraCount}</h2>
                            <span className="text-xs font-semibold text-white mt-1 block">Minha Carteira</span>
                            <span className="text-[0.68rem] font-normal text-white/80 block">Quantitativo de Clientes em Carteira</span>
                          </div>
                          <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white">
                            <Icon name="users" className="w-7 h-7 text-white" />
                          </div>
                        </div>

                        <div className="bg-gradient-to-r from-emerald-400 to-green-500 rounded-2xl p-5 text-white flex items-center justify-between shadow-none hover:opacity-95 transition-all">
                          <div>
                            <h2 className="text-3xl font-semibold tracking-tight text-white">{routineKpiData.agendaCount}</h2>
                            <span className="text-xs font-semibold text-white mt-1 block">Minha Agenda</span>
                            <span className="text-[0.68rem] font-normal text-white/80 block">Quantitativo de Eventos</span>
                          </div>
                          <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white">
                            <Icon name="calendar" className="w-7 h-7 text-white" />
                          </div>
                        </div>

                        <div className="bg-gradient-to-r from-amber-400 to-yellow-500 rounded-2xl p-5 text-white flex items-center justify-between shadow-none hover:opacity-95 transition-all">
                          <div>
                            <h2 className="text-3xl font-semibold tracking-tight text-white">{routineKpiData.visitasCount}</h2>
                            <span className="text-xs font-semibold text-white mt-1 block">Minhas Visitas</span>
                            <span className="text-[0.68rem] font-normal text-white/80 block">Quantitativo de Visitas</span>
                          </div>
                          <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white">
                            <Icon name="map-pin" className="w-7 h-7 text-white" />
                          </div>
                        </div>

                        <div className="bg-gradient-to-r from-rose-400 to-orange-500 rounded-2xl p-5 text-white flex items-center justify-between shadow-none hover:opacity-95 transition-all">
                          <div>
                            <h2 className="text-xl font-semibold tracking-tight text-white">{routineKpiData.vendasValue}</h2>
                            <span className="text-xs font-semibold text-white mt-1 block">
                              {routineDateFilter === 'today' ? 'Vendas de Hoje' : routineDateFilter === 'yesterday' ? 'Vendas de Ontem' : 'Vendas do Período'}
                            </span>
                            <span className="text-[0.68rem] font-normal text-white/80 block">Valor de Pedidos Fechados</span>
                          </div>
                          <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white">
                            <Icon name="trending-up" className="w-7 h-7 text-white" />
                          </div>
                        </div>
                      </div>

                      {/* 2. SPARKLINE MINI TREND CARDS (4 CARDS DE TENDÊNCIA EM PORTUGUÊS) */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        
                        {/* MINI CARD 1: LEADS GERADOS */}
                        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
                          <div className="flex items-center justify-between">
                            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                              <Icon name="users" className="w-5 h-5 text-blue-600" />
                            </div>
                            <svg className="w-24 h-8" viewBox="0 0 100 30">
                              <path d="M 0 25 Q 20 15, 40 22 T 70 8 T 100 3" fill="none" stroke="#2563eb" strokeWidth="2.5" strokeLinecap="round" />
                            </svg>
                          </div>
                          <div>
                            <span className="text-xs font-semibold text-slate-400 block">Leads Gerados</span>
                            <h3 className="text-2xl font-semibold text-slate-900 mt-0.5">48,20 mil</h3>
                          </div>
                          <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                            <span className="text-blue-600 font-semibold">Ver Todos →</span>
                            <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 font-semibold rounded-md border border-emerald-200 flex items-center gap-1">
                              <span>+5,12%</span> 📈 2,3k Alta
                            </span>
                          </div>
                        </div>

                        {/* MINI CARD 2: LEADS QUALIFICADOS B2B */}
                        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
                          <div className="flex items-center justify-between">
                            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                              <Icon name="user-check" className="w-5 h-5 text-emerald-600" />
                            </div>
                            <svg className="w-24 h-8" viewBox="0 0 100 30">
                              <path d="M 0 28 Q 25 20, 50 15 T 75 8 T 100 2" fill="none" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" />
                            </svg>
                          </div>
                          <div>
                            <span className="text-xs font-semibold text-slate-400 block">Leads Qualificados B2B</span>
                            <h3 className="text-2xl font-semibold text-slate-900 mt-0.5">12,80 mil</h3>
                          </div>
                          <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                            <span className="text-blue-600 font-semibold">Ver Todos →</span>
                            <span className="px-2 py-0.5 bg-blue-50 text-blue-700 font-semibold rounded-md border border-blue-200 flex items-center gap-1">
                              <span>+5,12%</span> 📈 2,3k Alta
                            </span>
                          </div>
                        </div>

                        {/* MINI CARD 3: NEGÓCIOS FECHADOS */}
                        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
                          <div className="flex items-center justify-between">
                            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                              <Icon name="briefcase" className="w-5 h-5 text-amber-600" />
                            </div>
                            <svg className="w-24 h-8" viewBox="0 0 100 30">
                              <path d="M 0 10 Q 25 18, 50 12 T 75 22 T 100 28" fill="none" stroke="#f59e0b" strokeWidth="2.5" strokeLinecap="round" />
                            </svg>
                          </div>
                          <div>
                            <span className="text-xs font-semibold text-slate-400 block">Negócios Fechados</span>
                            <h3 className="text-2xl font-semibold text-slate-900 mt-0.5">9,75 mil</h3>
                          </div>
                          <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                            <span className="text-blue-600 font-semibold">Ver Todos →</span>
                            <span className="px-2 py-0.5 bg-rose-50 text-rose-700 font-semibold rounded-md border border-rose-200 flex items-center gap-1">
                              <span>-5,12%</span> 📉 2,3k Queda
                            </span>
                          </div>
                        </div>

                        {/* MINI CARD 4: RECEITA TOTAL GERADA */}
                        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
                          <div className="flex items-center justify-between">
                            <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
                              <Icon name="dollar-sign" className="w-5 h-5 text-rose-600" />
                            </div>
                            <svg className="w-24 h-8" viewBox="0 0 100 30">
                              <path d="M 0 22 Q 20 5, 40 18 T 70 8 T 100 2" fill="none" stroke="#f43f5e" strokeWidth="2.5" strokeLinecap="round" />
                            </svg>
                          </div>
                          <div>
                            <span className="text-xs font-semibold text-slate-400 block">Receita Total Gerada</span>
                            <h3 className="text-2xl font-semibold text-slate-900 mt-0.5">R$ 5,63M</h3>
                          </div>
                          <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                            <span className="text-blue-600 font-semibold">Ver Todos →</span>
                            <span className="px-2 py-0.5 bg-amber-50 text-amber-700 font-semibold rounded-md border border-amber-200 flex items-center gap-1">
                              <span>+5,12%</span> 📈 2,3k Alta
                            </span>
                          </div>
                        </div>

                      </div>

                      {/* 3. PAINEL PRINCIPAL DE VISÃO GERAL DE VENDAS COM GRÁFICO COMBINADO (BARRAS + LINHA) */}
                      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
                        
                        {/* HEADER DO CARD */}
                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                              <Icon name="tag" className="w-5 h-5 text-emerald-700" />
                            </div>
                            <div>
                              <h3 className="text-base font-semibold text-slate-900">Visão Geral de Vendas</h3>
                              <p className="text-xs text-slate-500 font-normal mt-0.5">Gerencie facilmente informações de clientes e registros de atualizações de pedidos B2B em tempo real.</p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 bg-slate-100 border border-slate-200 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700 shrink-0">
                            <Icon name="calendar" className="w-3.5 h-3.5 text-blue-600" />
                            <span>Esta Semana</span>
                            <Icon name="chevron-down" className="w-3.5 h-3.5 text-slate-400" />
                          </div>
                        </div>

                        {/* GRID INTERNO: 4 MINI CARDS DE PERFORMANCE + GRÁFICO COMBINADO SVG */}
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                          
                          {/* ESQUERDA: 4 KPIS EM PASTEL (COLUNA DE 5 ESPAÇOS) */}
                          <div className="col-span-1 lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                            
                            {/* KPI 1: FATURAMENTO */}
                            <div className="p-4 bg-purple-50/70 border border-purple-200/80 rounded-2xl space-y-2">
                              <div className="w-8 h-8 rounded-xl bg-white text-purple-600 flex items-center justify-center shadow-none">
                                <Icon name="credit-card" className="w-4 h-4 text-purple-600" />
                              </div>
                              <span className="text-xs font-semibold text-slate-500 block">Faturamento</span>
                              <h4 className="text-xl font-semibold text-slate-900">R$ 84,42 mil</h4>
                              <span className="text-[0.68rem] font-semibold text-rose-600 block">↗ +45,4% esta semana!</span>
                            </div>

                            {/* KPI 2: PEDIDOS */}
                            <div className="p-4 bg-emerald-50/70 border border-emerald-200/80 rounded-2xl space-y-2">
                              <div className="w-8 h-8 rounded-xl bg-white text-emerald-600 flex items-center justify-center shadow-none">
                                <Icon name="truck" className="w-4 h-4 text-emerald-600" />
                              </div>
                              <span className="text-xs font-semibold text-slate-500 block">Pedidos Fechados</span>
                              <h4 className="text-xl font-semibold text-slate-900">7.245</h4>
                              <span className="text-[0.68rem] font-semibold text-emerald-600 block">↗ +92,9% esta semana!</span>
                            </div>

                            {/* KPI 3: NOVOS CLIENTES */}
                            <div className="p-4 bg-blue-50/70 border border-blue-200/80 rounded-2xl space-y-2">
                              <div className="w-8 h-8 rounded-xl bg-white text-blue-600 flex items-center justify-center shadow-none">
                                <Icon name="users" className="w-4 h-4 text-blue-600" />
                              </div>
                              <span className="text-xs font-semibold text-slate-500 block">Novos Clientes</span>
                              <h4 className="text-xl font-semibold text-slate-900">74,25 mil</h4>
                              <span className="text-[0.68rem] font-semibold text-rose-500 block">↘ -2,8% esta semana!</span>
                            </div>

                            {/* KPI 4: NOVOS CONTRATOS */}
                            <div className="p-4 bg-rose-50/70 border border-rose-200/80 rounded-2xl space-y-2">
                              <div className="w-8 h-8 rounded-xl bg-white text-rose-600 flex items-center justify-center shadow-none">
                                <Icon name="handshake" className="w-4 h-4 text-rose-600" />
                              </div>
                              <span className="text-xs font-semibold text-slate-500 block">Novos Contratos</span>
                              <h4 className="text-xl font-semibold text-slate-900">851</h4>
                              <span className="text-[0.68rem] font-semibold text-emerald-600 block">↗ +66,1% esta semana!</span>
                            </div>

                          </div>

                          {/* DIREITA: GRÁFICO COMBINADO SVG (COLUNA DE 7 ESPAÇOS) */}
                          <div className="col-span-1 lg:col-span-7 bg-slate-50/60 p-4 border border-slate-200/60 rounded-2xl space-y-2">
                            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-1 text-xs font-semibold text-slate-400 pb-2">
                              <span>Volume de Vendas (Barras) vs Metas Comerciais (Linha)</span>
                              <span className="text-blue-600">Jan - Dez 2026</span>
                            </div>

                            <svg className="w-full h-52" viewBox="0 0 500 180">
                              {/* LINHAS DE GRADE INTERNAS */}
                              <line x1="30" y1="30" x2="490" y2="30" stroke="#e2e8f0" strokeDasharray="3 3" />
                              <line x1="30" y1="70" x2="490" y2="70" stroke="#e2e8f0" strokeDasharray="3 3" />
                              <line x1="30" y1="110" x2="490" y2="110" stroke="#e2e8f0" strokeDasharray="3 3" />
                              <line x1="30" y1="150" x2="490" y2="150" stroke="#cbd5e1" />

                              {/* BARRAS DUPLAS (VERDE = REALIZADO, AMARELO = META) */}
                              {[
                                { x: 45, h1: 65, h2: 35 },
                                { x: 82, h1: 50, h2: 28 },
                                { x: 119, h1: 58, h2: 32 },
                                { x: 156, h1: 72, h2: 30 },
                                { x: 193, h1: 85, h2: 40 },
                                { x: 230, h1: 105, h2: 45 },
                                { x: 267, h1: 90, h2: 38 },
                                { x: 304, h1: 112, h2: 52 },
                                { x: 341, h1: 108, h2: 48 },
                                { x: 378, h1: 125, h2: 58 },
                                { x: 415, h1: 120, h2: 55 },
                                { x: 452, h1: 135, h2: 62 }
                              ].map((b, i) => (
                                <g key={i}>
                                  <rect x={b.x} y={150 - b.h1} width="10" height={b.h1} fill="#10b981" rx="3" />
                                  <rect x={b.x + 12} y={150 - b.h2} width="10" height={b.h2} fill="#f59e0b" rx="3" />
                                </g>
                              ))}

                              {/* LINHA DE TENDÊNCIA SUAVE EM CYAN */}
                              <path d="M 45 115 Q 120 100, 193 75 T 304 45 T 415 35 T 460 25" fill="none" stroke="#06b6d4" strokeWidth="3" strokeLinecap="round" />

                              {/* RÓTULOS DO EIXO X (MESES EM PT-BR) */}
                              {['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'].map((m, i) => (
                                <text key={i} x={45 + i * 37} y="170" fontSize="10" fill="#64748b" textAnchor="middle" fontWeight="500">{m}</text>
                              ))}
                            </svg>
                          </div>

                        </div>

                        {/* ALERTA NO RODAPÉ DO CARD */}
                        <div className="p-3.5 bg-amber-50/80 border border-amber-200/80 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs">
                          <div className="flex items-center gap-2.5 text-amber-900 font-semibold">
                            <Icon name="database" className="w-4 h-4 text-amber-600 shrink-0" />
                            <span>Servidores do Bling ERP e Banco NavigatorUSA operando com sincronização em tempo real.</span>
                          </div>
                          <button onClick={() => window.showToast && window.showToast('Sincronizado!', 'Dados atualizados com sucesso.', 'success')} className="text-amber-800 font-semibold hover:underline shrink-0">
                            Atualizar Agora
                          </button>
                        </div>

                      </div>

                      {/* 4. SEÇÃO EM 2 COLUNAS: DISTRIBUIÇÃO REGIONAL DE VENDAS + TOP DESEMPENHO DA EQUIPE */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                        
                        {/* ESQUERDA: DISTRIBUIÇÃO DE VENDAS POR REGIÃO (MAPA + TABELA ESTADOS BRASIL B2B) */}
                        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                                <Icon name="globe" className="w-5 h-5 text-rose-600" />
                              </div>
                              <div>
                                <h3 className="text-base font-semibold text-slate-900">Distribuição de Vendas por Região</h3>
                                <p className="text-xs text-slate-500 font-normal mt-0.5">Veja a distribuição geográfica das negociações B2B.</p>
                              </div>
                            </div>
                            <span className="px-3 py-1 bg-slate-100 text-slate-700 font-semibold text-xs rounded-xl shrink-0">Semanal</span>
                          </div>

                          {/* ILUSTRAÇÃO DO MAPA COM MARCADORES DE ATENDIMENTO */}
                          <div className="bg-blue-50/50 border border-blue-100 rounded-2xl p-4 relative overflow-hidden h-44 flex items-center justify-center">
                            <svg className="w-full h-full opacity-40" viewBox="0 0 400 160">
                              <path d="M 50 40 Q 90 20, 140 50 T 220 30 T 320 60 T 380 90" fill="none" stroke="#2563eb" strokeWidth="2" strokeDasharray="4 4" />
                              <circle cx="90" cy="55" r="14" fill="#3b82f6" opacity="0.3" />
                              <circle cx="90" cy="55" r="6" fill="#2563eb" />
                              <circle cx="210" cy="45" r="14" fill="#10b981" opacity="0.3" />
                              <circle cx="210" cy="45" r="6" fill="#10b981" />
                              <circle cx="310" cy="75" r="14" fill="#f59e0b" opacity="0.3" />
                              <circle cx="310" cy="75" r="6" fill="#f59e0b" />
                            </svg>
                            <div className="absolute bg-slate-900 text-white text-[0.68rem] font-semibold px-3 py-1 rounded-lg shadow-md border border-slate-700 text-center">
                              📍 Brasil - Polo Bahia & SP (85% das Vendas)
                            </div>
                          </div>

                          {/* TABELA REGIONAL B2B */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                            <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl space-y-1">
                              <div className="flex items-center justify-between font-semibold text-slate-800">
                                <span>🇧🇷 Brasil (Sudeste/SP)</span>
                                <span className="text-blue-600 font-semibold">85%</span>
                              </div>
                              <div className="flex items-center justify-between text-[0.7rem] text-slate-500 font-normal">
                                <span>187.232 sessões</span>
                                <span>196.584 clientes</span>
                              </div>
                            </div>

                            <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl space-y-1">
                              <div className="flex items-center justify-between font-semibold text-slate-800">
                                <span>🇧🇷 Brasil (Nordeste/BA)</span>
                                <span className="text-emerald-600 font-semibold">74%</span>
                              </div>
                              <div className="flex items-center justify-between text-[0.7rem] text-slate-500 font-normal">
                                <span>142.100 sessões</span>
                                <span>150.200 clientes</span>
                              </div>
                            </div>

                            <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl space-y-1">
                              <div className="flex items-center justify-between font-semibold text-slate-800">
                                <span>🇧🇷 Brasil (Centro-Oeste/MT)</span>
                                <span className="text-amber-600 font-semibold">67%</span>
                              </div>
                              <div className="flex items-center justify-between text-[0.7rem] text-slate-500 font-normal">
                                <span>98.400 sessões</span>
                                <span>104.100 clientes</span>
                              </div>
                            </div>

                            <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl space-y-1">
                              <div className="flex items-center justify-between font-semibold text-slate-800">
                                <span>🇺🇸 Estados Unidos / Export</span>
                                <span className="text-purple-600 font-semibold">63%</span>
                              </div>
                              <div className="flex items-center justify-between text-[0.7rem] text-slate-500 font-normal">
                                <span>75.300 sessões</span>
                                <span>82.000 clientes</span>
                              </div>
                            </div>
                          </div>

                        </div>

                        {/* DIREITA: MELHORES DESEMPENHOS DA EQUIPE COMERCIAL (TOP PERFORMING) */}
                        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                                <Icon name="rocket" className="w-5 h-5 text-emerald-600" />
                              </div>
                              <div>
                                <h3 className="text-base font-semibold text-slate-900">Melhores Desempenhos da Equipe</h3>
                                <p className="text-xs text-slate-500 font-normal mt-0.5">Identifique os campeões de vendas com base no engajamento.</p>
                              </div>
                            </div>

                            <div className="relative w-full sm:w-36">
                              <Icon name="search" className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                              <input type="text" placeholder="Buscar..." className="w-full pl-8 pr-3 py-1 bg-slate-100 border border-slate-200 rounded-lg text-xs font-medium focus:outline-none" />
                            </div>
                          </div>

                          {/* TABELA DE DESEMPENHO DA EQUIPE */}
                          <div className="overflow-x-auto">
                            <table className="w-full min-w-[450px] text-left text-xs">
                              <thead className="bg-slate-50 text-slate-400 font-semibold uppercase border-b border-slate-100 tracking-wider">
                                <tr>
                                  <th className="p-2.5">USUÁRIO / CARGO</th>
                                  <th className="p-2.5 text-center">LEADS | VENDAS</th>
                                  <th className="p-2.5 text-center">TAREFAS</th>
                                  <th className="p-2.5 text-right">AÇÃO</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100 font-normal">
                                
                                <tr className="hover:bg-slate-50">
                                  <td className="p-2.5">
                                    <div className="flex items-center gap-2.5">
                                      <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-semibold flex items-center justify-center text-xs">AC</div>
                                      <div>
                                        <strong className="text-slate-900 font-semibold block">Antonio Carlos</strong>
                                        <span className="text-[0.68rem] text-slate-400 block">Gerente Comercial Direct</span>
                                      </div>
                                    </div>
                                  </td>
                                  <td className="p-2.5 text-center">
                                    <span className="font-semibold text-slate-900 block">703</span>
                                    <span className="text-[0.68rem] text-emerald-600 font-semibold">R$ 26.549</span>
                                  </td>
                                  <td className="p-2.5 text-center font-semibold text-slate-700">250</td>
                                  <td className="p-2.5 text-right"><button className="text-slate-400 hover:text-blue-600 font-bold">•••</button></td>
                                </tr>

                                <tr className="hover:bg-slate-50">
                                  <td className="p-2.5">
                                    <div className="flex items-center gap-2.5">
                                      <div className="w-8 h-8 rounded-full bg-purple-100 text-purple-700 font-semibold flex items-center justify-center text-xs">JP</div>
                                      <div>
                                        <strong className="text-slate-900 font-semibold block">Juliana Paes</strong>
                                        <span className="text-[0.68rem] text-slate-400 block">Executiva de Contas SP/RJ</span>
                                      </div>
                                    </div>
                                  </td>
                                  <td className="p-2.5 text-center">
                                    <span className="font-semibold text-slate-900 block">738</span>
                                    <span className="text-[0.68rem] text-emerald-600 font-semibold">R$ 21.300</span>
                                  </td>
                                  <td className="p-2.5 text-center font-semibold text-slate-700">291</td>
                                  <td className="p-2.5 text-right"><button className="text-slate-400 hover:text-blue-600 font-bold">•••</button></td>
                                </tr>

                                <tr className="hover:bg-slate-50">
                                  <td className="p-2.5">
                                    <div className="flex items-center gap-2.5">
                                      <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 font-semibold flex items-center justify-center text-xs">RL</div>
                                      <div>
                                        <strong className="text-slate-900 font-semibold block">Rafael Lima</strong>
                                        <span className="text-[0.68rem] text-slate-400 block">Engenheiro Técnico Pós-Venda</span>
                                      </div>
                                    </div>
                                  </td>
                                  <td className="p-2.5 text-center">
                                    <span className="font-semibold text-slate-900 block">561</span>
                                    <span className="text-[0.68rem] text-emerald-600 font-semibold">R$ 17.700</span>
                                  </td>
                                  <td className="p-2.5 text-center font-semibold text-slate-700">384</td>
                                  <td className="p-2.5 text-right"><button className="text-slate-400 hover:text-blue-600 font-bold">•••</button></td>
                                </tr>

                                <tr className="hover:bg-slate-50">
                                  <td className="p-2.5">
                                    <div className="flex items-center gap-2.5">
                                      <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-700 font-semibold flex items-center justify-center text-xs">CV</div>
                                      <div>
                                        <strong className="text-slate-900 font-semibold block">Camila Vasconcelos</strong>
                                        <span className="text-[0.68rem] text-slate-400 block">Arquiteta de Cozinhas 3D</span>
                                      </div>
                                    </div>
                                  </td>
                                  <td className="p-2.5 text-center">
                                    <span className="font-semibold text-slate-900 block">600</span>
                                    <span className="text-[0.68rem] text-emerald-600 font-semibold">R$ 15.400</span>
                                  </td>
                                  <td className="p-2.5 text-center font-semibold text-slate-700">446</td>
                                  <td className="p-2.5 text-right"><button className="text-slate-400 hover:text-blue-600 font-bold">•••</button></td>
                                </tr>

                              </tbody>
                            </table>
                          </div>

                          <div className="pt-2 border-t border-slate-100 text-right">
                            <span className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer">Ver Todo o Desempenho →</span>
                          </div>

                        </div>

                      </div>

                      {/* 5. OS 3 CARDS DETALHADOS DE OPERAÇÃO DA ROTINA */}
                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">

                        {/* MINHA CARTEIRA */}
                        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-none">
                          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-semibold">
                                <Icon name="briefcase" className="w-4 h-4 text-blue-700" />
                              </div>
                              <div>
                                <h3 className="text-sm font-semibold text-slate-900">Minha Carteira</h3>
                                <span className="text-[0.68rem] font-normal text-slate-400 block">Clientes em Atendimento</span>
                              </div>
                            </div>
                            <span className="px-2 py-0.5 bg-blue-50 text-blue-700 font-semibold text-xs rounded-full border border-blue-200">
                              {routineDateFilter === 'yesterday' ? '1 Lead' : '3 Leads'}
                            </span>
                          </div>

                          <div className="space-y-3">
                            {orders.slice(0, routineDateFilter === 'yesterday' ? 1 : 3).map(ord => {
                              const clientName = getClientName(ord);
                              const item = getItemInfo(ord);
                              return (
                                <div key={ord.id} className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-xl space-y-2 hover:border-blue-300 transition-all">
                                  <div className="flex items-center justify-between">
                                    <strong className="text-xs font-semibold text-slate-900 truncate max-w-[160px]">{clientName}</strong>
                                    <span className="text-xs font-semibold text-emerald-600">{parseFloat(ord.total_amount).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                                  </div>

                                  <div className="text-[0.72rem] text-slate-600 font-normal truncate flex items-center gap-1">
                                    <Icon name="package" className="w-3.5 h-3.5 text-slate-400" />
                                    <span>{item.name}</span>
                                  </div>

                                  <div className="flex items-center justify-between pt-1 border-t border-slate-200/60 text-[0.7rem]">
                                    <span className="px-2 py-0.5 bg-amber-50 text-amber-800 font-semibold rounded border border-amber-200">{ord.marketplace}</span>
                                    <button onClick={() => openDrawer(ord)} className="text-blue-600 hover:text-blue-800 font-semibold flex items-center gap-1">
                                      Ver Ficha 360°
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* MINHA AGENDA */}
                        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-none">
                          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center font-semibold">
                                <Icon name="calendar" className="w-4 h-4 text-purple-700" />
                              </div>
                              <div>
                                <h3 className="text-sm font-semibold text-slate-900">Minha Agenda</h3>
                                <span className="text-[0.68rem] font-normal text-slate-400 block">Compromissos & Chamadas</span>
                              </div>
                            </div>
                            <span className="px-2 py-0.5 bg-purple-50 text-purple-700 font-semibold text-xs rounded-full border border-purple-200">
                              {commitments.filter(c => routineDateFilter === 'yesterday' ? c.date === 'yesterday' : c.date === 'today').length} Ações
                            </span>
                          </div>

                          <div className="space-y-3">
                            {commitments.filter(c => routineDateFilter === 'yesterday' ? c.date === 'yesterday' : c.date === 'today').map(c => (
                              <div key={c.id} className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-xl space-y-2">
                                <div className="flex items-center justify-between">
                                  <span className="px-2 py-0.5 bg-purple-100 text-purple-800 font-semibold text-[0.7rem] rounded flex items-center gap-1">
                                    <Icon name="clock" className="w-3 h-3 text-purple-800" />
                                    <span>{c.time}</span>
                                  </span>
                                  <span className="text-[0.7rem] font-semibold text-blue-600 flex items-center gap-1">
                                    <Icon name="user" className="w-3 h-3 text-blue-600" />
                                    <span>{c.client}</span>
                                  </span>
                                </div>
                                <h4 className="text-xs font-semibold text-slate-900">{c.title}</h4>
                                <p className="text-[0.72rem] text-slate-500 font-normal">{c.desc}</p>
                                <button className="w-full py-1.5 bg-purple-600 hover:bg-purple-700 text-white text-[0.72rem] font-semibold rounded-lg transition-all flex items-center justify-center gap-1">
                                  <Icon name="check-circle" className="w-3.5 h-3.5" />
                                  <span>Concluir Ação</span>
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* MINHAS VISITAS */}
                        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-none">
                          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-semibold">
                                <Icon name="map-pin" className="w-4 h-4 text-emerald-700" />
                              </div>
                              <div>
                                <h3 className="text-sm font-semibold text-slate-900">Minhas Visitas</h3>
                                <span className="text-[0.68rem] font-normal text-slate-400 block">Visitas Presenciais & Campo</span>
                              </div>
                            </div>
                            <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 font-semibold text-xs rounded-full border border-emerald-200">
                              {visits.length} Visitas
                            </span>
                          </div>

                          <div className="space-y-3">
                            {visits.map(v => (
                              <div key={v.id} className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-xl space-y-2">
                                <div className="flex items-center justify-between">
                                  <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 font-semibold text-[0.7rem] rounded flex items-center gap-1">
                                    <Icon name="clock" className="w-3 h-3 text-emerald-800" />
                                    <span>{v.time}</span>
                                  </span>
                                  <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 font-semibold text-[0.68rem] border border-emerald-200 rounded flex items-center gap-1">
                                    <Icon name="check" className="w-3 h-3 text-emerald-700" />
                                    <span>Agendada</span>
                                  </span>
                                </div>
                                <h4 className="text-xs font-semibold text-slate-900">{v.title}</h4>
                                <p className="text-[0.72rem] text-slate-500 font-normal">{v.desc}</p>
                                <div className="text-[0.7rem] font-medium text-slate-600 bg-white p-2 rounded-lg border border-slate-200 flex items-center gap-1.5">
                                  <Icon name="map-pin" className="w-3.5 h-3.5 text-slate-400" />
                                  <span>{v.address}</span>
                                </div>
                                <div className="grid grid-cols-2 gap-2 pt-1">
                                  <button onClick={() => window.showToast && window.showToast('Check-in Realizado!', 'Localização GPS confirmada no local da visita.', 'success')} className="py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-[0.7rem] font-semibold rounded-lg flex items-center justify-center gap-1">
                                    <Icon name="navigation" className="w-3.5 h-3.5" /> Check-in
                                  </button>
                                  <a href={`https://wa.me/557736281000`} target="_blank" className="py-1.5 bg-white border border-slate-300 text-slate-700 text-[0.7rem] font-semibold rounded-lg flex items-center justify-center gap-1 hover:bg-slate-50">
                                    <Icon name="map" className="w-3.5 h-3.5" /> Abrir no Maps
                                  </a>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                      </div>

                    </div>
                  )}
                </div>
              )}

              {/* === VIEW: FUNIL DE VENDAS === */}
              {activeTab === 'pipeline' && (
                <div className="space-y-6">
                  <div className="flex items-center gap-2 border-b border-slate-200 pb-3 overflow-x-auto whitespace-nowrap">
                    <button onClick={() => setActiveSubTab('kanban')} className={`px-4 py-2 rounded-xl text-xs transition-all ${activeSubTab === 'kanban' ? 'bg-blue-600 text-white font-semibold' : 'bg-white text-slate-700 font-medium border border-slate-200 hover:bg-slate-50'}`}>Quadro Kanban</button>
                    <button onClick={() => setActiveSubTab('list')} className={`px-4 py-2 rounded-xl text-xs transition-all ${activeSubTab === 'list' ? 'bg-blue-600 text-white font-semibold' : 'bg-white text-slate-700 font-medium border border-slate-200 hover:bg-slate-50'}`}>Visão em Lista</button>
                    <button onClick={() => setActiveSubTab('orders')} className={`px-4 py-2 rounded-xl text-xs transition-all ${activeSubTab === 'orders' ? 'bg-blue-600 text-white font-semibold' : 'bg-white text-slate-700 font-medium border border-slate-200 hover:bg-slate-50'}`}>Pedidos de Venda</button>
                    <button onClick={() => setActiveSubTab('history')} className={`px-4 py-2 rounded-xl text-xs transition-all ${activeSubTab === 'history' ? 'bg-blue-600 text-white font-semibold' : 'bg-white text-slate-700 font-medium border border-slate-200 hover:bg-slate-50'}`}>Histórico / Fechados</button>
                  </div>



                  {activeSubTab === 'orders' ? (
                    /* TABELA DE PEDIDOS DE VENDA */
                    <div key="subtab-pipeline-orders" className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
                      
                      {/* HEADER DA SEÇÃO DE PEDIDOS */}
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-2xl bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0 font-bold">
                            <Icon name="shopping-bag" className="w-5 h-5 text-indigo-600" />
                          </div>
                          <div>
                            <h3 className="text-base font-bold text-slate-900">Gestão de Pedidos de Venda com Vendedor</h3>
                            <p className="text-xs text-slate-500 font-normal mt-0.5">Exibindo exclusivamente pedidos que possuem vendedores comerciais vinculados.</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button onClick={() => setModalCreateQuoteOpen(true)} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl flex items-center gap-2 shadow-sm transition-all cursor-pointer">
                            <Icon name="plus-circle" className="w-4 h-4" />
                            <span>+ Emitir Novo Pedido</span>
                          </button>
                        </div>
                      </div>

                      {/* CARDS DE MÉTRICAS RÁPIDAS DE PEDIDOS COM VENDEDOR */}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-slate-50 border border-slate-200/80 p-4 rounded-2xl">
                        <div className="border-r border-slate-200/70 pr-4">
                          <span className="text-[0.68rem] font-bold text-slate-500 uppercase tracking-wider block">Total em Pedidos</span>
                          <strong className="text-base sm:text-lg font-bold text-blue-600">
                            {vendorOrders.reduce((acc, curr) => acc + parseFloat(curr.total_amount || 0), 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                          </strong>
                        </div>
                        <div className="border-r border-slate-200/70 pr-4">
                          <span className="text-[0.68rem] font-bold text-slate-500 uppercase tracking-wider block">Pedidos Aprovados</span>
                          <strong className="text-base sm:text-lg font-bold text-emerald-600">
                            {vendorOrders.filter(o => o.status === 'Aprovado' || o.stage_kanban === 'concluido_ganho').length} Pedidos
                          </strong>
                        </div>
                        <div className="border-r border-slate-200/70 pr-4">
                          <span className="text-[0.68rem] font-bold text-slate-500 uppercase tracking-wider block">Em Análise / Aberto</span>
                          <strong className="text-base sm:text-lg font-bold text-amber-600">
                            {vendorOrders.filter(o => o.status !== 'Aprovado' && o.stage_kanban !== 'concluido_ganho').length} Pendentes
                          </strong>
                        </div>
                        <div>
                          <span className="text-[0.68rem] font-bold text-slate-500 uppercase tracking-wider block">Ticket Médio</span>
                          <strong className="text-base sm:text-lg font-bold text-slate-800">
                            {(vendorOrders.length > 0 ? (vendorOrders.reduce((acc, curr) => acc + parseFloat(curr.total_amount || 0), 0) / vendorOrders.length) : 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                          </strong>
                        </div>
                      </div>

                      {/* CONTROLES DE BUSCA E FILTROS */}
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-1">
                        <div className="relative w-full sm:w-80">
                          <Icon name="search" className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input type="text" placeholder="Buscar por número do pedido, cliente..." className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:bg-white" />
                        </div>

                        <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                          <span className="px-3 py-1.5 bg-blue-50 text-blue-700 rounded-xl border border-blue-200">Com Vendedor ({vendorOrders.length})</span>
                          <span className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-200">Aprovados</span>
                          <span className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-200">Em Análise</span>
                        </div>
                      </div>

                      {/* TABELA DE PEDIDOS DE VENDA COM VENDEDOR */}
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-indigo-50/50 text-slate-700 font-semibold border-b border-slate-200">
                            <tr>
                              <th className="p-3 font-semibold">PEDIDO #</th>
                              <th className="p-3 font-semibold">CLIENTE / RAZÃO SOCIAL</th>
                              <th className="p-3 font-semibold">VENDEDOR VINCULADO</th>
                              <th className="p-3 font-semibold">FORMA DE PAGAMENTO</th>
                              <th className="p-3 font-semibold">VALOR TOTAL</th>
                              <th className="p-3 font-semibold">STATUS</th>
                              <th className="p-3 font-semibold text-center">AÇÕES</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 font-normal">
                            {vendorOrders.length === 0 ? (
                              <tr>
                                <td colSpan="7" className="p-6 text-center text-slate-400">Nenhum pedido com vendedor vinculado encontrado no sistema.</td>
                              </tr>
                            ) : (
                              vendorOrders.map(ord => {
                                const clientName = getClientName(ord);
                                const isApproved = ord.status === 'Aprovado' || ord.stage_kanban === 'concluido_ganho';
                                const badgeCls = isApproved ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800';

                                return (
                                  <tr key={ord.id} className="hover:bg-slate-50 transition-all">
                                    <td className="p-3 font-bold text-blue-600">#{ord.order_number}</td>
                                    <td className="p-3 font-semibold text-slate-900">
                                      <div>
                                        <span className="block font-semibold text-slate-900">{clientName}</span>
                                        <span className="text-[0.7rem] text-slate-400 font-normal">{ord.marketplace || 'Venda Direta Direct B2B'}</span>
                                      </div>
                                    </td>
                                    <td className="p-3 font-medium text-slate-700">
                                      <div className="flex items-center gap-1.5 bg-blue-50/60 px-2.5 py-1 rounded-lg border border-blue-100 w-fit">
                                        <Icon name="user-check" className="w-3.5 h-3.5 text-blue-600" />
                                        <span className="font-semibold text-blue-900">{ord.vendor || 'Vendedor Comercial'}</span>
                                      </div>
                                    </td>
                                    <td className="p-3 font-semibold text-slate-600">
                                      {ord.payment_condition || 'Faturado 30/60 dias (Boleto)'}
                                    </td>
                                    <td className="p-3 font-bold text-slate-900 text-sm">
                                      {parseFloat(ord.total_amount || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                                    </td>
                                    <td className="p-3">
                                      <span className={`px-2.5 py-1 rounded-full text-[0.68rem] font-bold ${badgeCls}`}>
                                        {isApproved ? 'Aprovado / Faturado' : 'Em Análise'}
                                      </span>
                                    </td>
                                    <td className="p-3 text-center">
                                      <div className="flex items-center justify-center gap-1.5">
                                        <button onClick={() => openDrawer(ord)} className="flex items-center gap-1 px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded text-[0.72rem] font-semibold cursor-pointer" title="Visualizar Ficha 360°">
                                          <Icon name="eye" className="w-3.5 h-3.5 text-blue-600" />
                                          <span>Ver Ficha</span>
                                        </button>
                                        <button onClick={() => window.showToast && window.showToast('Imprimir Pedido', `Gerando espelho PDF do pedido #${ord.order_number}...`, 'info')} className="flex items-center gap-1 px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-[0.72rem] font-semibold cursor-pointer" title="Imprimir Espelho de Pedido">
                                          <Icon name="file-text" className="w-3.5 h-3.5 text-slate-600" />
                                          <span>PDF</span>
                                        </button>
                                      </div>
                                    </td>
                                  </tr>
                                );
                              })
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ) : activeSubTab === 'list' ? (

                    /* TABELA VISÃO EM LISTA (ESTILO PERFORMANCE OF AGENTS) */
                    <div key="subtab-pipeline-list" className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
                      
                      {/* HEADER DA TABELA */}
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-2 border-b border-slate-100">


                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                            <Icon name="list" className="w-5 h-5 text-blue-600" />
                          </div>
                          <div>
                            <h3 className="text-base font-semibold text-slate-900">Visão em Lista das Negociações do Funil</h3>
                            <p className="text-xs text-slate-500 font-normal mt-0.5">Gerenciamento consolidado de todas as oportunidades ativas e status no pipeline B2B.</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 bg-slate-100 border border-slate-200 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700 shrink-0">
                          <span>Esta Semana</span>
                          <Icon name="chevron-down" className="w-3.5 h-3.5 text-slate-400" />
                        </div>
                      </div>

                      {/* TABELA VISÃO EM LISTA */}
                      <div className="overflow-x-auto">
                        <table className="w-full min-w-[650px] text-left text-xs">
                          <thead className="bg-blue-50/40 text-slate-700 font-semibold border-b border-slate-100">
                            <tr>
                              <th className="p-3 font-semibold">PEDIDO # <span className="text-[0.65rem] text-slate-400">⇡⇣</span></th>
                              <th className="p-3 font-semibold">CLIENTE / EMPRESA <span className="text-[0.65rem] text-slate-400">⇡⇣</span></th>
                              <th className="p-3 font-semibold">VALOR TOTAL <span className="text-[0.65rem] text-slate-400">⇡⇣</span></th>
                              <th className="p-3 font-semibold">ESTÁGIO DO FUNIL <span className="text-[0.65rem] text-slate-400">⇡⇣</span></th>
                              <th className="p-3 font-semibold">PRODUTO / SKU <span className="text-[0.65rem] text-slate-400">⇡⇣</span></th>
                              <th className="p-3 font-semibold min-w-[160px]">PROBABILIDADE <span className="text-[0.65rem] text-slate-400">⇡⇣</span></th>
                              <th className="p-3 font-semibold text-right">AÇÕES <span className="text-[0.65rem] text-slate-400">⇡⇣</span></th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 font-normal">
                            {filteredOrders.map((o, idx) => {
                              const clientName = getClientName(o);
                              const item = getItemInfo(o);
                              const score = o.score || (95 - idx * 4);
                              const colors = ['bg-blue-600', 'bg-emerald-500', 'bg-cyan-500', 'bg-indigo-600', 'bg-amber-500'];
                              const color = colors[idx % colors.length];

                              return (
                                <tr key={`pipeline-list-row-${o.id}`} className="hover:bg-slate-50 transition-all">
                                  <td className="p-3 font-semibold text-blue-600">#{o.order_number}</td>
                                  <td className="p-3">
                                    <div className="flex items-center gap-3">
                                      <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-semibold flex items-center justify-center text-xs shrink-0">
                                        {clientName.split(' ').map(n=>n[0]).slice(0,2).join('')}
                                      </div>
                                      <div>
                                        <strong className="text-slate-900 font-semibold block leading-tight">{clientName}</strong>
                                        <span className="text-[0.7rem] text-slate-400 font-normal block">{o.vendor || 'Juliana Paes'}</span>
                                      </div>
                                    </div>
                                  </td>
                                  <td className="p-3 font-semibold text-emerald-600">
                                    {parseFloat(o.total_amount).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                                  </td>
                                  <td className="p-3">
                                    <span className="px-2.5 py-1 bg-blue-50 text-blue-700 border border-blue-200 rounded-lg font-semibold uppercase text-[0.68rem]">
                                      {o.stage_kanban}
                                    </span>
                                  </td>
                                  <td className="p-3">
                                    <span className="font-semibold text-blue-600 block text-[0.7rem]">[{item.sku}]</span>
                                    <span className="text-slate-700 font-medium block truncate max-w-[200px]">{item.name}</span>
                                  </td>
                                  <td className="p-3">
                                    <div className="flex items-center gap-2">
                                      <span className="font-semibold text-slate-700 w-8">{score}%</span>
                                      <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                        <div className={`h-full ${color} rounded-full`} style={{ width: `${score}%` }}></div>
                                      </div>
                                    </div>
                                  </td>
                                  <td className="p-3 text-right">
                                    <div className="flex items-center justify-end gap-2">
                                      <button onClick={() => openDrawer(o)} className="px-3 py-1 bg-blue-600 text-white font-semibold rounded-lg text-xs">
                                        Ficha 360°
                                      </button>
                                      <button className="text-slate-400 hover:text-slate-600 font-bold p-1">•••</button>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>

                      {/* RODAPÉ DA TABELA (DENSE TOGGLE + PAGINAÇÃO) */}
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 pt-4 border-t border-slate-100 text-xs text-slate-500 font-medium">
                        <div className="flex items-center gap-2 shrink-0">
                          <div className="w-9 h-5 bg-blue-600 rounded-full p-0.5 flex items-center cursor-pointer">
                            <div className="w-4 h-4 bg-white rounded-full shadow-md translate-x-4 transition-all"></div>
                          </div>
                          <span>Modo Denso</span>
                        </div>

                        <div className="flex items-center gap-4 flex-wrap">
                          <span>Linhas por página:</span>
                          <div className="flex items-center gap-1 bg-slate-100 border border-slate-200 px-2 py-1 rounded-lg font-semibold text-slate-700">
                            <span>7</span>
                            <Icon name="chevron-down" className="w-3 h-3 text-slate-400" />
                          </div>
                          <span>1-7 de 1.000</span>
                          <div className="flex items-center gap-1">
                            <button className="w-7 h-7 rounded-lg bg-slate-100 text-slate-600 font-semibold flex items-center justify-center">‹</button>
                            <button className="w-7 h-7 rounded-lg bg-slate-100 text-slate-600 font-semibold flex items-center justify-center">›</button>
                          </div>
                        </div>
                      </div>

                    </div>
                  ) : activeSubTab === 'history' ? (
                    /* TABELA HISTÓRICO DE VENDAS & FATURAS (ESTILO INVOICE LIST) */
                    <div key="subtab-pipeline-history" className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
                      
                      {/* BARRA SUPERIOR DE CONTROLES: EXIBIR, PESQUISAR, STATUS E CRIAR FATURA */}
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-2 border-b border-slate-100">
                        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 w-full sm:w-auto">
                          <div className="flex items-center gap-2 text-xs text-slate-500 font-semibold">
                            <span>Exibir:</span>
                            <div className="flex items-center gap-1 bg-slate-100 border border-slate-200 px-2.5 py-1.5 rounded-xl text-slate-700">
                              <span>10</span>
                              <Icon name="chevron-down" className="w-3 h-3 text-slate-400" />
                            </div>
                          </div>

                          <div className="relative w-full sm:w-64">
                            <Icon name="search" className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                            <input type="text" placeholder="Pesquisar fatura ou cliente..." className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:bg-white" />
                          </div>
                        </div>

                        <div className="flex items-center gap-3 flex-wrap">
                          <div className="flex items-center gap-1 bg-slate-100 border border-slate-200 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700">
                            <span>Status: Todos</span>
                            <Icon name="chevron-down" className="w-3.5 h-3.5 text-slate-400" />
                          </div>

                          <button onClick={() => window.showToast && window.showToast('Nova Fatura', 'Abertura do formulário de faturamento Bling.', 'info')} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-xl flex items-center gap-2 shadow-sm transition-all shrink-0">
                            <Icon name="plus" className="w-4 h-4" />
                            <span>+ Criar Fatura / NFe</span>
                          </button>
                        </div>
                      </div>

                      {/* TABELA DE FATURAS & HISTÓRICO */}
                      <div className="overflow-x-auto">
                        <table className="w-full min-w-[650px] text-left text-xs">
                          <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
                            <tr>
                              <th className="p-3 w-10"><input type="checkbox" className="rounded border-slate-300 text-blue-600" /></th>
                              <th className="p-3 font-semibold">S.N</th>
                              <th className="p-3 font-semibold">FATURA / NFe #</th>
                              <th className="p-3 font-semibold">NOME DO CLIENTE</th>
                              <th className="p-3 font-semibold">DATA DE EMISSÃO</th>
                              <th className="p-3 font-semibold">VALOR TOTAL</th>
                              <th className="p-3 font-semibold">STATUS ERP</th>
                              <th className="p-3 font-semibold text-center">AÇÕES</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 font-normal">
                            {[
                              { sn: '01', invoice: '#526534', name: 'Hotel Porto Brasil Lem Ltda', date: '25 Jan 2026', amount: 15373.79, status: 'Pago / Faturado', statusColor: 'bg-emerald-100 text-emerald-800' },
                              { sn: '02', invoice: '#696589', name: 'Ana Beatriz Santos Sena', date: '25 Jan 2026', amount: 5477.00, status: 'Pago / Faturado', statusColor: 'bg-emerald-100 text-emerald-800' },
                              { sn: '03', invoice: '#256584', name: 'Queila Da Silva Costa', date: '10 Fev 2026', amount: 2569.00, status: 'Pago / Faturado', statusColor: 'bg-emerald-100 text-emerald-800' },
                              { sn: '04', invoice: '#526587', name: 'Lf Alves Restaurante Ltda', date: '10 Fev 2026', amount: 8400.00, status: 'Pago / Faturado', statusColor: 'bg-emerald-100 text-emerald-800' },
                              { sn: '05', invoice: '#105986', name: 'Mariana Pinheiro Harnam', date: '15 Mar 2026', amount: 299.00, status: 'Pendente ERP', statusColor: 'bg-amber-100 text-amber-800' },
                              { sn: '06', invoice: '#526589', name: 'Antonio Carlos Moreira Figueiredo', date: '15 Mar 2026', amount: 12450.00, status: 'Pago / Faturado', statusColor: 'bg-emerald-100 text-emerald-800' },
                              { sn: '07', invoice: '#526520', name: 'Ayumi Foods Alimentícia Ltda', date: '27 Abr 2026', amount: 6780.00, status: 'Pago / Faturado', statusColor: 'bg-emerald-100 text-emerald-800' },
                              { sn: '08', invoice: '#256588', name: 'Carlos Eduardo Oliveira', date: '27 Abr 2026', amount: 9800.00, status: 'Pendente ERP', statusColor: 'bg-amber-100 text-amber-800' },
                              { sn: '09', invoice: '#200257', name: 'Fernanda Lima Rocha', date: '30 Abr 2026', amount: 3450.00, status: 'Pago / Faturado', statusColor: 'bg-emerald-100 text-emerald-800' },
                              { sn: '10', invoice: '#526525', name: 'Cozinha Sabor Baiano', date: '30 Abr 2026', amount: 18900.00, status: 'Pago / Faturado', statusColor: 'bg-emerald-100 text-emerald-800' }
                            ].map((inv) => (
                              <tr key={`inv-row-${inv.sn}`} className="hover:bg-slate-50 transition-all">
                                <td className="p-3"><input type="checkbox" className="rounded border-slate-300 text-blue-600" /></td>
                                <td className="p-3 font-semibold text-slate-400">{inv.sn}</td>
                                <td className="p-3 font-semibold text-blue-600">{inv.invoice}</td>
                                <td className="p-3">
                                  <div className="flex items-center gap-2.5">
                                    <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-700 font-semibold flex items-center justify-center text-[0.7rem] shrink-0">
                                      {inv.name.split(' ').map(n=>n[0]).slice(0,2).join('')}
                                    </div>
                                    <strong className="text-slate-900 font-semibold text-xs">{inv.name}</strong>
                                  </div>
                                </td>
                                <td className="p-3 font-medium text-slate-600">{inv.date}</td>
                                <td className="p-3 font-semibold text-slate-900">
                                  {inv.amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                                </td>
                                <td className="p-3">
                                  <span className={`px-2.5 py-1 rounded-full text-[0.68rem] font-semibold ${inv.statusColor}`}>
                                    {inv.status}
                                  </span>
                                </td>
                                <td className="p-3">
                                  <div className="flex items-center justify-center gap-1.5">
                                    {/* BOTÃO 1: VER FICHA 360° */}
                                    <button onClick={() => openDrawer(inv)} title="Visualizar Ficha 360°" className="w-7 h-7 rounded-full bg-blue-50 hover:bg-blue-100 text-blue-600 flex items-center justify-center transition-all">
                                      <Icon name="eye" className="w-3.5 h-3.5 text-blue-600" />
                                    </button>
                                    {/* BOTÃO 2: BAIXAR PDF */}
                                    <button onClick={() => window.showToast && window.showToast('Download DANFE PDF', `Baixando NFe ${inv.invoice}`, 'success')} title="Baixar DANFE PDF" className="w-7 h-7 rounded-full bg-emerald-50 hover:bg-emerald-100 text-emerald-600 flex items-center justify-center transition-all">
                                      <Icon name="file-text" className="w-3.5 h-3.5 text-emerald-600" />
                                    </button>
                                    {/* BOTÃO 3: ESTORNAR */}
                                    <button onClick={() => window.showToast && window.showToast('Estorno Solicitado', `Solicitado estorno da fatura ${inv.invoice}`, 'warning')} title="Estornar Fatura" className="w-7 h-7 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-600 flex items-center justify-center transition-all">
                                      <Icon name="trash-2" className="w-3.5 h-3.5 text-rose-600" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {/* RODAPÉ DA TABELA */}
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 pt-3 border-t border-slate-100 text-xs text-slate-500 font-medium">
                        <div className="flex items-center gap-2 shrink-0">
                          <div className="w-8 h-4 bg-blue-600 rounded-full p-0.5 flex items-center cursor-pointer">
                            <div className="w-3.5 h-3.5 bg-white rounded-full shadow-md translate-x-3.5 transition-all"></div>
                          </div>
                          <span>Modo Denso</span>
                        </div>
                        <div className="flex items-center gap-3 flex-wrap">
                          <span>Linhas por página: 10 ▾</span>
                          <span>1-10 de 1.000</span>
                          <div className="flex items-center gap-1">
                            <button className="w-6 h-6 rounded bg-slate-100 flex items-center justify-center font-semibold text-slate-600">‹</button>
                            <button className="w-6 h-6 rounded bg-slate-100 flex items-center justify-center font-semibold text-slate-600">›</button>
                          </div>
                        </div>
                      </div>

                    </div>
                  ) : (
                    <div className="space-y-6">
                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-2 flex-wrap">
                          <button onClick={() => setModalNewDealOpen(true)} className="px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-xl text-xs flex items-center gap-2 hover:opacity-95 transition-all">
                            <Icon name="plus-circle" className="w-4 h-4" /> + Nova Negociação
                          </button>
                          <button onClick={() => setModalCreateQuoteOpen(true)} className="px-4 py-2.5 bg-white border border-blue-600 text-blue-600 font-semibold rounded-xl text-xs hover:bg-blue-50 flex items-center gap-2 transition-all">
                            <Icon name="file-text" className="w-4 h-4" /> Criar Orçamento Comercial
                          </button>
                          <button onClick={() => setModalTechOpen(true)} className="px-4 py-2.5 bg-white border border-purple-600 text-purple-600 font-semibold rounded-xl text-xs hover:bg-purple-50 flex items-center gap-2 transition-all">
                            <Icon name="swords" className="w-4 h-4" /> Comparador Técnico
                          </button>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-medium text-slate-500 bg-slate-100 border border-slate-200 px-3 py-1.5 rounded-lg flex items-center gap-1.5"><Icon name="move" className="w-3.5 h-3.5 text-blue-600" /> Drag & Drop Ativo</span>
                          <span className="badge-source-db"><Icon name="database" className="w-3 h-3" /> Banco NavigatorUSA DB</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-white border border-slate-200/80 p-5 rounded-2xl">
                        <div className="border-r border-slate-100 pr-2 sm:pr-4"><span className="text-[0.68rem] sm:text-[0.7rem] font-semibold text-slate-400 uppercase tracking-wider block">Total no Funil</span><span className="text-base sm:text-xl font-semibold text-blue-600">{pipelineMetrics.totalFormatted}</span></div>
                        <div className="border-r border-slate-100 pr-2 sm:pr-4"><span className="text-[0.68rem] sm:text-[0.7rem] font-semibold text-slate-400 uppercase tracking-wider block">Ticket Médio</span><span className="text-base sm:text-xl font-semibold text-slate-800">{pipelineMetrics.avgFormatted}</span></div>
                        <div className="border-r border-slate-100 pr-2 sm:pr-4"><span className="text-[0.68rem] sm:text-[0.7rem] font-semibold text-slate-400 uppercase tracking-wider block">Negócios Ativos</span><span className="text-base sm:text-xl font-semibold text-slate-800">{pipelineMetrics.count} Oportunidades</span></div>
                        <div><span className="text-[0.68rem] sm:text-[0.7rem] font-semibold text-slate-400 uppercase tracking-wider block">Previsão Fechamento</span><span className="text-base sm:text-xl font-semibold text-emerald-600">{pipelineMetrics.forecastFormatted}</span></div>
                      </div>

                      {/* CONTAINER DE ROLAGEM HORIZONTAL DAS 5 COLUNAS DO KANBAN */}
                      <div className="overflow-x-auto pb-4 -mx-2 px-2">
                        <div className="flex gap-4 min-w-[1380px] items-start">
                          {['novo_pedido', 'primeiro_contato', 'visita_agendada', 'treinamento_marcado', 'concluido_ganho'].map(stageKey => {
                            const stageOrders = filteredOrders.filter(o => (o.stage_kanban || 'novo_pedido') === stageKey);
                            const labels = { novo_pedido: 'Novo Pedido', primeiro_contato: '1º Contato', visita_agendada: 'Visita Agendada', treinamento_marcado: 'Treinamento', concluido_ganho: 'Ganho / Concluído' };
                            const isDropTarget = dragOverStage === stageKey;

                            return (
                              <div key={stageKey} data-stage={stageKey} onDragOver={(e) => handleDragOver(e, stageKey)} onDragLeave={(e) => handleDragLeave(e, stageKey)} onDrop={(e) => handleDrop(e, stageKey)} className={`w-[270px] shrink-0 border rounded-2xl p-3 space-y-3 transition-all min-h-[420px] ${isDropTarget ? 'bg-blue-50/80 border-blue-400 border-2 shadow-none' : 'bg-slate-100/70 border-slate-200/80'}`}>
                                <div className="flex items-center justify-between px-2 py-1"><h3 className="text-xs font-semibold text-slate-700 uppercase tracking-wider">{labels[stageKey]}</h3><span className="px-2.5 py-0.5 bg-white border border-slate-200 rounded-full text-xs font-semibold text-slate-600">{stageOrders.length}</span></div>
                                <div className="space-y-3">
                                  {stageOrders.map(ord => {
                                    const clientName = getClientName(ord);
                                    const item = getItemInfo(ord);
                                    const isBeingDragged = draggedOrderId === ord.id;
                                    return (
                                      <div key={ord.id} draggable={true} onDragStart={(e) => handleDragStart(e, ord.id)} onTouchStart={(e) => handleTouchStart(e, ord.id)} onTouchMove={handleTouchMove} onTouchEnd={handleTouchEnd} onClick={() => openDrawer(ord)} className={`bg-white border p-3.5 rounded-2xl space-y-2.5 cursor-grab active:cursor-grabbing transition-all ${isBeingDragged ? 'opacity-40 border-dashed border-blue-500 scale-95' : 'border-slate-200 hover:border-blue-400 hover:shadow-none'}`}>
                                        <div className="flex items-center justify-between"><span className="px-2 py-0.5 bg-amber-50 text-amber-800 border border-amber-200 rounded text-[0.68rem] font-semibold">{ord.marketplace || 'Mercado Livre'}</span><strong className="text-blue-600 text-xs font-semibold">#{ord.order_number}</strong></div>
                                        <strong className="text-xs font-semibold text-slate-900 block truncate">{clientName}</strong>
                                        <div className="text-base font-semibold text-emerald-600">{parseFloat(ord.total_amount || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</div>
                                        <div className="bg-slate-50 border border-slate-100 p-2.5 rounded-xl text-[0.72rem] text-slate-700 leading-snug"><span className="font-semibold text-blue-600 block mb-0.5">[{item.sku}]</span><span className="font-normal text-slate-700 line-clamp-2">{item.name}</span></div>
                                        <div className="flex items-center justify-between text-[0.7rem] font-medium"><span className="text-slate-400 flex items-center gap-1"><Icon name="clock" className="w-3 h-3 text-slate-400" /> Há 2h na etapa</span><span className="text-blue-600 font-semibold flex items-center gap-1"><Icon name="flame" className="w-3 h-3 text-amber-500" /> Score {ord.score || 90}</span></div>
                                        <div className="pt-2 border-t border-slate-100 grid grid-cols-3 gap-1" onClick={(e) => e.stopPropagation()}>
                                          <a href={`https://wa.me/557736281000`} target="_blank" className="px-1.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-lg text-[0.68rem] font-semibold flex items-center justify-center gap-1 min-w-0"><Icon name="message-circle" className="w-3 h-3 shrink-0" /> Wsp</a>
                                          <button onClick={() => updateStage(ord.id, 'concluido_ganho')} className="px-1.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-lg text-[0.68rem] font-semibold flex items-center justify-center gap-1 min-w-0"><Icon name="check" className="w-3 h-3 shrink-0" /> Ganhar</button>
                                          <button onClick={() => updateStage(ord.id, 'perdido')} className="px-1.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-[0.68rem] font-semibold flex items-center justify-center gap-1 min-w-0"><Icon name="x" className="w-3 h-3 shrink-0" /> Perder</button>
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                )}



              {/* === VIEW: CARTEIRA & LEADS === */}
              {activeTab === 'clients' && (
                <div key={`view-clients-${activeSubTab}`} className="space-y-6">
                  
                  {/* BARRA DE SUB-ABAS */}
                  <div className="flex items-center gap-2 border-b border-slate-200 pb-3 overflow-x-auto whitespace-nowrap">
                    <button onClick={() => setActiveSubTab('recent')} className={`px-4 py-2 rounded-xl text-xs transition-all ${activeSubTab === 'recent' ? 'bg-blue-600 text-white font-semibold' : 'bg-white text-slate-700 font-medium border border-slate-200 hover:bg-slate-50'}`}>Leads Recentes</button>
                    <button onClick={() => setActiveSubTab('all-clients')} className={`px-4 py-2 rounded-xl text-xs transition-all ${activeSubTab === 'all-clients' ? 'bg-blue-600 text-white font-semibold' : 'bg-white text-slate-700 font-medium border border-slate-200 hover:bg-slate-50'}`}>Clientes (Pessoa/Empresa)</button>
                  </div>

                  {activeSubTab === 'recent' ? (
                    /* 1. TABELA DE LEADS RECENTES (ESTILO PERFORMANCE OF AGENTS) */
                    <div key="subtab-leads-recent" className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
                      
                      {/* HEADER DA TABELA */}
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-2 border-b border-slate-100">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-2xl bg-purple-100 text-purple-600 flex items-center justify-center shrink-0">
                            <Icon name="user-plus" className="w-5 h-5 text-purple-600" />
                          </div>
                          <div>
                            <h3 className="text-base font-semibold text-slate-900">Captação de Leads Recentes</h3>
                            <p className="text-xs text-slate-500 font-normal mt-0.5">O desempenho e qualificação rápida de leads é crucial para o sucesso comercial.</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 bg-slate-100 border border-slate-200 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700 shrink-0">
                          <span>Esta Semana</span>
                          <Icon name="chevron-down" className="w-3.5 h-3.5 text-slate-400" />
                        </div>
                      </div>

                      {/* TABELA DE LEADS */}
                      <div className="overflow-x-auto">
                        <table className="w-full min-w-[650px] text-left text-xs">
                          <thead className="bg-rose-50/40 text-slate-700 font-semibold border-b border-slate-100">
                            <tr>
                              <th className="p-3 font-semibold">ID LEAD <span className="text-[0.65rem] text-slate-400">⇡⇣</span></th>
                              <th className="p-3 font-semibold">LEAD / CONTATO <span className="text-[0.65rem] text-slate-400">⇡⇣</span></th>
                              <th className="p-3 font-semibold">ORIGEM <span className="text-[0.65rem] text-slate-400">⇡⇣</span></th>
                              <th className="p-3 font-semibold">WHATSAPP / TELEFONE <span className="text-[0.65rem] text-slate-400">⇡⇣</span></th>
                              <th className="p-3 font-semibold">STATUS <span className="text-[0.65rem] text-slate-400">⇡⇣</span></th>
                              <th className="p-3 font-semibold min-w-[160px]">LEAD SCORE <span className="text-[0.65rem] text-slate-400">⇡⇣</span></th>
                              <th className="p-3 font-semibold text-right">AÇÕES <span className="text-[0.65rem] text-slate-400">⇡⇣</span></th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 font-normal">
                            {[
                              { id: '#LD-548', name: 'Ana Beatriz Santos Sena', sub: 'Hotel Porto Brasil Lem', origin: 'Mercado Livre', phone: '(66) 99882-2111', status: 'Novo Lead', score: 95, color: 'bg-blue-600' },
                              { id: '#LD-549', name: 'Queila Da Silva Costa', sub: 'Restaurante Sabor Baiano', origin: 'Mercado Livre', phone: '(21) 97766-5544', status: 'Em Contato', score: 88, color: 'bg-cyan-500' },
                              { id: '#LD-550', name: 'Mariana Pinheiro Harnam', sub: 'Cozinha Gourmet Sp', origin: 'Mercado Livre', phone: '(21) 98503-2293', status: 'Novo Lead', score: 72, color: 'bg-emerald-500' },
                              { id: '#LD-551', name: 'Carlos Eduardo Oliveira', sub: 'Buffet Express B2B', origin: 'Formulário B2B', phone: '(11) 99112-3344', status: 'Qualificado', score: 92, color: 'bg-indigo-600' },
                              { id: '#LD-552', name: 'Fernanda Lima Rocha', sub: 'Pousada Sol & Mar', origin: 'Indicação Direct', phone: '(71) 98822-1100', status: 'Em Contato', score: 65, color: 'bg-amber-500' }
                            ].map((lead, idx) => (
                              <tr key={`lead-t-${idx}`} className="hover:bg-slate-50 transition-all">
                                <td className="p-3 font-semibold text-slate-500">{lead.id}</td>
                                <td className="p-3">
                                  <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-semibold flex items-center justify-center text-xs shrink-0">
                                      {lead.name.split(' ').map(n=>n[0]).slice(0,2).join('')}
                                    </div>
                                    <div>
                                      <strong className="text-slate-900 font-semibold block leading-tight">{lead.name}</strong>
                                      <span className="text-[0.7rem] text-slate-400 font-normal block">{lead.sub}</span>
                                    </div>
                                  </div>
                                </td>
                                <td className="p-3"><span className="px-2.5 py-1 bg-amber-50 text-amber-800 border border-amber-200 rounded-lg text-[0.7rem] font-semibold">{lead.origin}</span></td>
                                <td className="p-3 font-semibold text-emerald-600">{lead.phone}</td>
                                <td className="p-3"><span className="px-2.5 py-1 bg-blue-50 text-blue-700 rounded-lg font-semibold text-[0.7rem]">{lead.status}</span></td>
                                <td className="p-3">
                                  <div className="flex items-center gap-2">
                                    <span className="font-semibold text-slate-700 w-8">{lead.score}%</span>
                                    <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                      <div className={`h-full ${lead.color} rounded-full`} style={{ width: `${lead.score}%` }}></div>
                                    </div>
                                  </div>
                                </td>
                                <td className="p-3 text-right">
                                  <div className="flex items-center justify-end gap-2">
                                    <button onClick={() => openDrawer(lead)} className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold text-[0.7rem] transition-all">
                                      Ficha 360°
                                    </button>
                                    <a href={`https://wa.me/557736281000`} target="_blank" className="p-1.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-lg font-semibold text-xs transition-all">
                                      <Icon name="message-circle" className="w-3.5 h-3.5" />
                                    </a>
                                    <button className="text-slate-400 hover:text-slate-600 font-bold p-1">•••</button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {/* RODAPÉ DA TABELA (DENSE TOGGLE + PAGINAÇÃO) */}
                      <div className="flex items-center justify-between pt-4 border-t border-slate-100 text-xs text-slate-500 font-medium">
                        <div className="flex items-center gap-2">
                          <div className="w-9 h-5 bg-blue-600 rounded-full p-0.5 flex items-center cursor-pointer">
                            <div className="w-4 h-4 bg-white rounded-full shadow-md translate-x-4 transition-all"></div>
                          </div>
                          <span>Modo Denso</span>
                        </div>

                        <div className="flex items-center gap-4">
                          <span>Linhas por página:</span>
                          <div className="flex items-center gap-1 bg-slate-100 border border-slate-200 px-2 py-1 rounded-lg font-semibold text-slate-700">
                            <span>7</span>
                            <Icon name="chevron-down" className="w-3 h-3 text-slate-400" />
                          </div>
                          <span>1-5 de 1.000</span>
                          <div className="flex items-center gap-1">
                            <button className="w-7 h-7 rounded-lg bg-slate-100 text-slate-600 font-semibold flex items-center justify-center">‹</button>
                            <button className="w-7 h-7 rounded-lg bg-slate-100 text-slate-600 font-semibold flex items-center justify-center">›</button>
                          </div>
                        </div>
                      </div>

                    </div>
                  ) : (
                    /* 2. TABELA DE CLIENTES (PESSOA/EMPRESA ESTILO PERFORMANCE OF AGENTS) */
                    <div key="subtab-all-clients" className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
                      
                      {/* HEADER DA TABELA */}
                      <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center">
                            <Icon name="building-2" className="w-5 h-5 text-blue-600" />
                          </div>
                          <div>
                            <h3 className="text-base font-semibold text-slate-900">Carteira Geral de Clientes Cadastrados</h3>
                            <p className="text-xs text-slate-500 font-normal mt-0.5">Listagem consolidada de empresas e clientes ativos com faturamento acumulado.</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 bg-slate-100 border border-slate-200 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700">
                          <span>Todos os Mercados</span>
                          <Icon name="chevron-down" className="w-3.5 h-3.5 text-slate-400" />
                        </div>
                      </div>

                      {/* TABELA DE CLIENTES */}
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-amber-50/40 text-slate-700 font-semibold border-b border-slate-100">
                            <tr>
                              <th className="p-3 font-semibold">ID CLIENTE <span className="text-[0.65rem] text-slate-400">⇡⇣</span></th>
                              <th className="p-3 font-semibold">RAZÃO SOCIAL / CLIENTE <span className="text-[0.65rem] text-slate-400">⇡⇣</span></th>
                              <th className="p-3 font-semibold">CNPJ / CPF <span className="text-[0.65rem] text-slate-400">⇡⇣</span></th>
                              <th className="p-3 font-semibold">CIDADE / UF <span className="text-[0.65rem] text-slate-400">⇡⇣</span></th>
                              <th className="p-3 font-semibold">FATURAMENTO <span className="text-[0.65rem] text-slate-400">⇡⇣</span></th>
                              <th className="p-3 font-semibold min-w-[160px]">FIDELIDADE B2B <span className="text-[0.65rem] text-slate-400">⇡⇣</span></th>
                              <th className="p-3 font-semibold text-right">AÇÕES <span className="text-[0.65rem] text-slate-400">⇡⇣</span></th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 font-normal">
                            {[
                              { id: '#CLI-182', name: 'Hotel Porto Brasil Lem Ltda', vendor: 'Antonio Carlos (Vendedor Direct)', doc: '07.579.140/0001-05', city: 'Luís Eduardo Magalhães/BA', val: 'R$ 15.373,79', fidelity: 98, color: 'bg-emerald-500' },
                              { id: '#CLI-264', name: 'Lf Alves Restaurante Ltda', vendor: 'Juliana Paes (Vendedora SP/RJ)', doc: '40.403.085/0001-73', city: 'São Paulo/SP', val: 'R$ 8.400,00', fidelity: 85, color: 'bg-blue-600' },
                              { id: '#CLI-183', name: 'Antonio Carlos Moreira Figueiredo', vendor: 'Antonio Carlos (Vendedor Direct)', doc: '797.093.895-72', city: 'Lauro De Freitas/BA', val: 'R$ 12.450,00', fidelity: 92, color: 'bg-indigo-600' },
                              { id: '#CLI-184', name: 'Ayumi Foods Alimentícia Ltda', vendor: 'Antonio Carlos (Vendedor Direct)', doc: '12.345.678/0001-90', city: 'Salvador/BA', val: 'R$ 6.780,00', fidelity: 78, color: 'bg-amber-500' }
                            ].map((cli, idx) => (
                              <tr key={`client-t-${idx}`} className="hover:bg-slate-50 transition-all">
                                <td className="p-3 font-semibold text-slate-500">{cli.id}</td>
                                <td className="p-3">
                                  <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 font-semibold flex items-center justify-center text-xs shrink-0">
                                      {cli.name.split(' ').map(n=>n[0]).slice(0,2).join('')}
                                    </div>
                                    <div>
                                      <strong className="text-slate-900 font-semibold block leading-tight">{cli.name}</strong>
                                      <span className="text-[0.7rem] text-blue-600 font-medium block">{cli.vendor}</span>
                                    </div>
                                  </div>
                                </td>
                                <td className="p-3 font-medium text-slate-700">{cli.doc}</td>
                                <td className="p-3 font-semibold text-slate-800">{cli.city}</td>
                                <td className="p-3 font-semibold text-emerald-600">{cli.val}</td>
                                <td className="p-3">
                                  <div className="flex items-center gap-2">
                                    <span className="font-semibold text-slate-700 w-8">{cli.fidelity}%</span>
                                    <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                      <div className={`h-full ${cli.color} rounded-full`} style={{ width: `${cli.fidelity}%` }}></div>
                                    </div>
                                  </div>
                                </td>
                                <td className="p-3 text-right">
                                  <div className="flex items-center justify-end gap-2">
                                    <button onClick={() => openDrawer(cli)} className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold text-[0.7rem] transition-all">
                                      Ficha 360°
                                    </button>
                                    <button className="text-slate-400 hover:text-slate-600 font-bold p-1">•••</button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {/* RODAPÉ DA TABELA (DENSE TOGGLE + PAGINAÇÃO) */}
                      <div className="flex items-center justify-between pt-4 border-t border-slate-100 text-xs text-slate-500 font-medium">
                        <div className="flex items-center gap-2">
                          <div className="w-9 h-5 bg-blue-600 rounded-full p-0.5 flex items-center cursor-pointer">
                            <div className="w-4 h-4 bg-white rounded-full shadow-md translate-x-4 transition-all"></div>
                          </div>
                          <span>Modo Denso</span>
                        </div>

                        <div className="flex items-center gap-4">
                          <span>Linhas por página:</span>
                          <div className="flex items-center gap-1 bg-slate-100 border border-slate-200 px-2 py-1 rounded-lg font-semibold text-slate-700">
                            <span>7</span>
                            <Icon name="chevron-down" className="w-3 h-3 text-slate-400" />
                          </div>
                          <span>1-4 de 1.000</span>
                          <div className="flex items-center gap-1">
                            <button className="w-7 h-7 rounded-lg bg-slate-100 text-slate-600 font-semibold flex items-center justify-center">‹</button>
                            <button className="w-7 h-7 rounded-lg bg-slate-100 text-slate-600 font-semibold flex items-center justify-center">›</button>
                          </div>
                        </div>
                      </div>

                    </div>
                  )}

                </div>
              )}

              {/* === VIEW: AGENDA & ATIVIDADES === */}
              {activeTab === 'agenda' && (
                <div key={`view-agenda-${activeSubTab}`} className="space-y-6">
                  <div className="flex items-center gap-2 border-b border-slate-200 pb-3 overflow-x-auto whitespace-nowrap">
                    <button onClick={() => setActiveSubTab('my-agenda')} className={`px-4 py-2 rounded-xl text-xs transition-all ${activeSubTab === 'my-agenda' ? 'bg-blue-600 text-white font-semibold' : 'bg-white text-slate-700 font-medium border border-slate-200 hover:bg-slate-50'}`}>Minha Agenda</button>
                    <button onClick={() => setActiveSubTab('visits')} className={`px-4 py-2 rounded-xl text-xs transition-all ${activeSubTab === 'visits' ? 'bg-blue-600 text-white font-semibold' : 'bg-white text-slate-700 font-medium border border-slate-200 hover:bg-slate-50'}`}>Visitas Comerciais</button>
                    <button onClick={() => setActiveSubTab('trainings')} className={`px-4 py-2 rounded-xl text-xs transition-all ${activeSubTab === 'trainings' ? 'bg-blue-600 text-white font-semibold' : 'bg-white text-slate-700 font-medium border border-slate-200 hover:bg-slate-50'}`}>Treinamentos Pós-Venda</button>
                  </div>

                  {activeSubTab === 'my-agenda' ? (
                    <div key="subtab-my-agenda" className="space-y-6">
                      
                      {/* LAYOUT EM 2 COLUNAS: PAINEL LATERAL DE COMPROMISSOS + QUADRO DO CALENDÁRIO MENSAL */}
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                        
                        {/* 1. PAINEL LATERAL DE PRÓXIMOS COMPROMISSOS (4 COLUNAS) */}
                        <div className="col-span-1 lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
                          
                          {/* BOTÃO PRIMÁRIO: ADICIONAR COMPROMISSO */}
                          <button onClick={() => window.showToast && window.showToast('Novo Evento', 'Abertura do formulário de agendamento.', 'info')} className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-xl flex items-center justify-center gap-2 shadow-sm transition-all">
                            <Icon name="plus-circle" className="w-4 h-4" />
                            <span>+ Adicionar Evento / Compromisso</span>
                          </button>

                          {/* LISTA DE COMPROMISSOS DA SEMANA */}
                          <div className="space-y-4">
                            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                              <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Próximas Atividades</h4>
                              <span className="px-2 py-0.5 bg-blue-50 text-blue-700 font-semibold text-[0.7rem] rounded-md">{commitments.length} Atividades</span>
                            </div>

                            <div className="space-y-3">
                              {commitments.map((c, idx) => {
                                const colors = [
                                  { dot: 'bg-amber-400', badge: 'text-amber-800 bg-amber-50' },
                                  { dot: 'bg-emerald-500', badge: 'text-emerald-800 bg-emerald-50' },
                                  { dot: 'bg-blue-500', badge: 'text-blue-800 bg-blue-50' }
                                ];
                                const style = colors[idx % colors.length];
                                return (
                                  <div key={`side-c-${c.id}`} className="p-4 bg-slate-50 border border-slate-200/80 rounded-xl space-y-2 hover:border-blue-300 transition-all">
                                    <div className="flex items-center justify-between">
                                      <div className="flex items-center gap-2">
                                        <span className={`w-2.5 h-2.5 rounded-full ${style.dot}`}></span>
                                        <span className={`text-[0.7rem] font-semibold ${style.badge} px-2 py-0.5 rounded`}>
                                          {c.date === 'today' ? 'Hoje' : 'Ontem'}, {c.time}
                                        </span>
                                      </div>
                                      <button className="text-slate-400 hover:text-slate-600 text-xs">•••</button>
                                    </div>
                                    <h4 className="text-xs font-semibold text-slate-900 leading-snug">{c.title}</h4>
                                    <p className="text-[0.72rem] text-slate-500 font-normal truncate">{c.desc}</p>
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                        </div>

                        {/* 2. QUADRO DO CALENDÁRIO MENSAL (8 COLUNAS) */}
                        <div className="col-span-1 lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                          
                          {/* HEADER DO CALENDÁRIO COM BARRA DE CONTROLE */}
                          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                            <div>
                              <h3 className="text-xl font-semibold text-slate-900 tracking-tight">Julho 2026</h3>
                              <span className="text-xs font-normal text-slate-400">Visão Mensal de Eventos e Treinamentos B2B</span>
                            </div>

                            <div className="flex items-center gap-3 flex-wrap">
                              {/* TOGGLE DIA / SEMANA / MÊS */}
                              <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-semibold">
                                <button className="px-3 py-1 text-slate-600 font-medium rounded-lg hover:bg-white">Dia</button>
                                <button className="px-3 py-1 text-slate-600 font-medium rounded-lg hover:bg-white">Semana</button>
                                <button className="px-3 py-1 bg-blue-600 text-white font-semibold rounded-lg shadow-sm">Mês</button>
                              </div>

                              {/* CONTROLES NAVEGAÇÃO DE MÊS */}
                              <div className="flex items-center gap-1">
                                <button className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold flex items-center justify-center">‹</button>
                                <button className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold flex items-center justify-center">›</button>
                                <button className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700">Hoje</button>
                              </div>
                            </div>
                          </div>

                          {/* NOME DOS DIAS DA SEMANA */}
                          <div className="grid grid-cols-7 text-center text-xs font-semibold text-slate-400 py-2 border-b border-slate-100">
                            <span>Seg</span>
                            <span>Ter</span>
                            <span>Qua</span>
                            <span>Qui</span>
                            <span>Sex</span>
                            <span>Sáb</span>
                            <span>Dom</span>
                          </div>

                          {/* GRID 7x5 DOS DIAS DO MÊS DE JULHO DE 2026 */}
                          <div className="grid grid-cols-7 grid-rows-5 gap-px bg-slate-200 rounded-xl overflow-hidden text-xs">
                            
                            {/* LINHA 1 */}
                            <div className="bg-slate-50 p-2 min-h-[75px] text-slate-300 font-medium">29</div>
                            <div className="bg-slate-50 p-2 min-h-[75px] text-slate-300 font-medium">30</div>
                            <div className="bg-white p-2 min-h-[75px] text-slate-700 font-semibold space-y-1">
                              <div>1</div>
                              <div className="px-1.5 py-0.5 bg-purple-100 text-purple-800 text-[0.65rem] font-semibold rounded truncate">Dia Todo Feira</div>
                            </div>
                            <div className="bg-white p-2 min-h-[75px] text-slate-700 font-semibold">2</div>
                            <div className="bg-white p-2 min-h-[75px] text-slate-700 font-semibold">3</div>
                            <div className="bg-white p-2 min-h-[75px] text-slate-700 font-semibold">4</div>
                            <div className="bg-white p-2 min-h-[75px] text-slate-700 font-semibold">5</div>

                            {/* LINHA 2 */}
                            <div className="bg-white p-2 min-h-[75px] text-slate-700 font-semibold">6</div>
                            <div className="bg-white p-2 min-h-[75px] text-slate-700 font-semibold">7</div>
                            <div className="bg-white p-2 min-h-[75px] text-slate-700 font-semibold">8</div>
                            <div className="bg-white p-2 min-h-[75px] text-slate-700 font-semibold">9</div>
                            <div className="bg-white p-2 min-h-[75px] text-slate-700 font-semibold">10</div>
                            <div className="bg-white p-2 min-h-[75px] text-slate-700 font-semibold">11</div>
                            <div className="bg-white p-2 min-h-[75px] text-slate-700 font-semibold">12</div>

                            {/* LINHA 3 */}
                            <div className="bg-white p-2 min-h-[75px] text-slate-700 font-semibold">13</div>
                            <div className="bg-white p-2 min-h-[75px] text-slate-700 font-semibold">14</div>
                            <div className="bg-white p-2 min-h-[75px] text-slate-700 font-semibold">15</div>
                            <div className="bg-white p-2 min-h-[75px] text-slate-700 font-semibold">16</div>
                            <div className="bg-white p-2 min-h-[75px] text-slate-700 font-semibold">17</div>
                            <div className="bg-white p-2 min-h-[75px] text-slate-700 font-semibold">18</div>
                            <div className="bg-white p-2 min-h-[75px] text-slate-700 font-semibold">19</div>

                            {/* LINHA 4 */}
                            <div className="bg-white p-2 min-h-[75px] text-slate-700 font-semibold">20</div>
                            <div className="bg-white p-2 min-h-[75px] text-slate-700 font-semibold">21</div>
                            <div className="bg-white p-2 min-h-[75px] text-slate-700 font-semibold">22</div>
                            <div className="bg-white p-2 min-h-[75px] text-slate-700 font-semibold">23</div>
                            <div className="bg-white p-2 min-h-[75px] text-slate-700 font-semibold space-y-1">
                              <div>24</div>
                              <div className="px-1.5 py-0.5 bg-purple-100 text-purple-800 text-[0.65rem] font-semibold rounded truncate">16h Reunião Visita</div>
                            </div>
                            <div className="bg-white p-2 min-h-[75px] text-slate-700 font-semibold">25</div>
                            <div className="bg-white p-2 min-h-[75px] text-slate-700 font-semibold">26</div>

                            {/* LINHA 5 (DIA ATUAL 27 DESTACADO EM AZUL) */}
                            <div className="bg-blue-50/40 p-2 min-h-[75px] text-slate-700 font-semibold space-y-1">
                              <div className="w-6 h-6 rounded-full bg-blue-600 text-white font-semibold flex items-center justify-center text-[0.75rem]">27</div>
                              <div className="px-1.5 py-0.5 bg-rose-100 text-rose-800 text-[0.65rem] font-semibold rounded truncate">14:30h Follow-up</div>
                              <div className="px-1.5 py-0.5 bg-purple-100 text-purple-800 text-[0.65rem] font-semibold rounded truncate">17:15h Treinamento</div>
                            </div>
                            <div className="bg-white p-2 min-h-[75px] text-slate-700 font-semibold space-y-1">
                              <div>28</div>
                              <div className="px-1.5 py-0.5 bg-blue-100 text-blue-800 text-[0.65rem] font-semibold rounded truncate">10:30h Mixer Prof</div>
                              <div className="px-1.5 py-0.5 bg-purple-100 text-purple-800 text-[0.65rem] font-semibold rounded truncate">19h Jantar Comercial</div>
                            </div>
                            <div className="bg-white p-2 min-h-[75px] text-slate-700 font-semibold">29</div>
                            <div className="bg-white p-2 min-h-[75px] text-slate-700 font-semibold">30</div>
                            <div className="bg-white p-2 min-h-[75px] text-slate-700 font-semibold space-y-1">
                              <div>31</div>
                              <div className="px-1.5 py-0.5 bg-purple-100 text-purple-800 text-[0.65rem] font-semibold rounded truncate">16h Fechamento</div>
                            </div>
                            <div className="bg-slate-50 p-2 min-h-[75px] text-slate-300 font-medium">1</div>
                            <div className="bg-slate-50 p-2 min-h-[75px] text-slate-300 font-medium">2</div>

                          </div>

                        </div>

                      </div>

                    </div>
                  ) : activeSubTab === 'visits' ? (
                    /* 1. TABELA MODERNA ENTERPRISE: VISITAS COMERCIAIS A CAMPO */
                    <div key="subtab-visits" className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
                      
                      {/* HEADER COM CARDS KPIS DE CAMPO */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="p-4 bg-emerald-50/70 border border-emerald-200/80 rounded-2xl space-y-1">
                          <span className="text-xs font-semibold text-slate-500 block">Total de Visitas Agendadas</span>
                          <h4 className="text-2xl font-semibold text-slate-900">48 Visitas</h4>
                          <span className="text-[0.68rem] font-semibold text-emerald-600 block">↑ +14% este mês</span>
                        </div>
                        <div className="p-4 bg-blue-50/70 border border-blue-200/80 rounded-2xl space-y-1">
                          <span className="text-xs font-semibold text-slate-500 block">Check-ins GPS Confirmados</span>
                          <h4 className="text-2xl font-semibold text-slate-900">42 Check-ins</h4>
                          <span className="text-[0.68rem] font-semibold text-blue-600 block">92% de precisão em campo</span>
                        </div>
                        <div className="p-4 bg-amber-50/70 border border-amber-200/80 rounded-2xl space-y-1">
                          <span className="text-xs font-semibold text-slate-500 block">Taxa de Sucesso Comercial</span>
                          <h4 className="text-2xl font-semibold text-slate-900">88%</h4>
                          <span className="text-[0.68rem] font-semibold text-amber-600 block">Conversão pós-visita</span>
                        </div>
                        <div className="p-4 bg-purple-50/70 border border-purple-200/80 rounded-2xl space-y-1">
                          <span className="text-xs font-semibold text-slate-500 block">Deslocamento Total</span>
                          <h4 className="text-2xl font-semibold text-slate-900">1.240 km</h4>
                          <span className="text-[0.68rem] font-semibold text-purple-600 block">Rota otimizada via GPS</span>
                        </div>
                      </div>

                      {/* BARRA SUPERIOR DE CONTROLES: EXIBIR, PESQUISAR, FILTRO E BOTÃO NOVO AGENDAMENTO */}
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-2 border-b border-slate-100">
                        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 w-full sm:w-auto">
                          <div className="flex items-center gap-2 text-xs text-slate-500 font-semibold">
                            <span>Exibir:</span>
                            <div className="flex items-center gap-1 bg-slate-100 border border-slate-200 px-2.5 py-1.5 rounded-xl text-slate-700">
                              <span>10</span>
                              <Icon name="chevron-down" className="w-3 h-3 text-slate-400" />
                            </div>
                          </div>

                          <div className="relative w-full sm:w-72">
                            <Icon name="search" className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                            <input type="text" placeholder="Buscar por cliente, endereço ou vendedor..." className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:bg-white" />
                          </div>
                        </div>

                        <div className="flex items-center gap-3 flex-wrap">
                          <div className="flex items-center gap-1 bg-slate-100 border border-slate-200 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700">
                            <span>Status: Todas</span>
                            <Icon name="chevron-down" className="w-3.5 h-3.5 text-slate-400" />
                          </div>

                          <button onClick={() => window.showToast && window.showToast('Nova Visita', 'Abertura do formulário de agendamento presencial.', 'info')} className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-xl flex items-center gap-2 shadow-sm transition-all">
                            <Icon name="navigation" className="w-4 h-4" />
                            <span>+ Agendar Nova Visita</span>
                          </button>
                        </div>
                      </div>

                      {/* TABELA ENTERPRISE DE VISITAS COMERCIAIS */}
                      <div className="overflow-x-auto">
                        <table className="w-full min-w-[650px] text-left text-xs">
                          <thead className="bg-emerald-50/50 text-slate-700 font-semibold border-b border-slate-200">
                            <tr>
                              <th className="p-3 w-10"><input type="checkbox" className="rounded border-slate-300 text-emerald-600" /></th>
                              <th className="p-3 font-semibold">ID VISITA <span className="text-[0.65rem] text-slate-400">⇡⇣</span></th>
                              <th className="p-3 font-semibold">CLIENTE / RAZÃO SOCIAL <span className="text-[0.65rem] text-slate-400">⇡⇣</span></th>
                              <th className="p-3 font-semibold">VENDEDOR / RESPONSÁVEL <span className="text-[0.65rem] text-slate-400">⇡⇣</span></th>
                              <th className="p-3 font-semibold">DATA & HORA <span className="text-[0.65rem] text-slate-400">⇡⇣</span></th>
                              <th className="p-3 font-semibold">ENDEREÇO / CIDADE <span className="text-[0.65rem] text-slate-400">⇡⇣</span></th>
                              <th className="p-3 font-semibold">STATUS GPS <span className="text-[0.65rem] text-slate-400">⇡⇣</span></th>
                              <th className="p-3 font-semibold text-center">AÇÕES</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 font-normal">
                            {[
                              { id: '#VST-101', name: 'Hotel Porto Brasil Lem Ltda', vendor: 'Antonio Carlos (Vendedor Direct)', time: '27 Jul, 2026 às 14:00', address: 'Rua Castro Alves, 450 - LEM/BA', status: 'GPS Confirmado', statusColor: 'bg-emerald-100 text-emerald-800' },
                              { id: '#VST-102', name: 'Lf Alves Restaurante Ltda', vendor: 'Juliana Paes (Executiva SP)', time: '28 Jul, 2026 às 10:30', address: 'Av. Paulista, 1200 - São Paulo/SP', status: 'Agendada', statusColor: 'bg-blue-100 text-blue-800' },
                              { id: '#VST-103', name: 'Antonio Carlos Moreira Figueiredo', vendor: 'Antonio Carlos (Vendedor Direct)', time: '29 Jul, 2026 às 16:00', address: 'Lauro de Freitas/BA', status: 'Agendada', statusColor: 'bg-blue-100 text-blue-800' },
                              { id: '#VST-104', name: 'Ayumi Foods Alimentícia Ltda', vendor: 'Antonio Carlos (Vendedor Direct)', time: '30 Jul, 2026 às 09:00', address: 'Salvador/BA', status: 'Em Rota', statusColor: 'bg-amber-100 text-amber-800' }
                            ].map((v, idx) => (
                              <tr key={`visit-row-${idx}`} className="hover:bg-slate-50 transition-all">
                                <td className="p-3"><input type="checkbox" className="rounded border-slate-300 text-emerald-600" /></td>
                                <td className="p-3 font-semibold text-slate-500">{v.id}</td>
                                <td className="p-3 font-semibold text-slate-900">{v.name}</td>
                                <td className="p-3 font-medium text-blue-600">{v.vendor}</td>
                                <td className="p-3 font-semibold text-slate-700">{v.time}</td>
                                <td className="p-3 font-normal text-slate-600">{v.address}</td>
                                <td className="p-3">
                                  <span className={`px-2.5 py-1 rounded-full text-[0.68rem] font-semibold ${v.statusColor}`}>
                                    {v.status}
                                  </span>
                                </td>
                                <td className="p-3 text-center">
                                  <div className="flex items-center justify-center gap-2">
                                    <button onClick={() => window.showToast && window.showToast('Check-in Realizado!', 'Localização GPS confirmada no local da visita.', 'success')} className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[0.7rem] font-semibold flex items-center gap-1 transition-all">
                                      <Icon name="navigation" className="w-3 h-3" /> Check-in GPS
                                    </button>
                                    <a href={`https://wa.me/557736281000`} target="_blank" className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[0.7rem] font-semibold transition-all">
                                      <Icon name="map" className="w-3.5 h-3.5" />
                                    </a>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {/* RODAPÉ DA TABELA */}
                      <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs text-slate-500 font-medium">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-4 bg-emerald-600 rounded-full p-0.5 flex items-center cursor-pointer">
                            <div className="w-3.5 h-3.5 bg-white rounded-full shadow-md translate-x-3.5 transition-all"></div>
                          </div>
                          <span>Modo Denso</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span>Linhas por página: 10 ▾</span>
                          <span>1-4 de 1.000</span>
                          <div className="flex items-center gap-1">
                            <button className="w-6 h-6 rounded bg-slate-100 flex items-center justify-center font-semibold text-slate-600">‹</button>
                            <button className="w-6 h-6 rounded bg-slate-100 flex items-center justify-center font-semibold text-slate-600">›</button>
                          </div>
                        </div>
                      </div>

                    </div>
                  ) : (
                    /* 2. TABELA MODERNA ENTERPRISE: TREINAMENTOS PÓS-VENDA */
                    <div key="subtab-trainings" className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
                      
                      {/* HEADER COM CARDS KPIS DE PÓS-VENDA */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="p-4 bg-purple-50/70 border border-purple-200/80 rounded-2xl space-y-1">
                          <span className="text-xs font-semibold text-slate-500 block">Treinamentos Concluídos</span>
                          <h4 className="text-2xl font-semibold text-slate-900">34 Entregas</h4>
                          <span className="text-[0.68rem] font-semibold text-purple-600 block">100% de conformidade técnica</span>
                        </div>
                        <div className="p-4 bg-blue-50/70 border border-blue-200/80 rounded-2xl space-y-1">
                          <span className="text-xs font-semibold text-slate-500 block">Operadores Capacitados</span>
                          <h4 className="text-2xl font-semibold text-slate-900">128 Pessoas</h4>
                          <span className="text-[0.68rem] font-semibold text-blue-600 block">Equipes de cozinha treinadas</span>
                        </div>
                        <div className="p-4 bg-amber-50/70 border border-amber-200/80 rounded-2xl space-y-1">
                          <span className="text-xs font-semibold text-slate-500 block">Nota de Satisfação Pós-Venda</span>
                          <h4 className="text-2xl font-semibold text-slate-900">4,95 / 5,00</h4>
                          <span className="text-[0.68rem] font-semibold text-amber-600 block">⭐⭐⭐⭐⭐ Excelente</span>
                        </div>
                        <div className="p-4 bg-emerald-50/70 border border-emerald-200/80 rounded-2xl space-y-1">
                          <span className="text-xs font-semibold text-slate-500 block">Certificados Emitidos</span>
                          <h4 className="text-2xl font-semibold text-slate-900">34 Emitidos</h4>
                          <span className="text-[0.68rem] font-semibold text-emerald-600 block">Certificação técnica Bling</span>
                        </div>
                      </div>

                      {/* BARRA SUPERIOR DE CONTROLES: EXIBIR, PESQUISAR, FILTRO E BOTÃO NOVO TREINAMENTO */}
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-2 border-b border-slate-100">
                        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 w-full sm:w-auto">
                          <div className="flex items-center gap-2 text-xs text-slate-500 font-semibold">
                            <span>Exibir:</span>
                            <div className="flex items-center gap-1 bg-slate-100 border border-slate-200 px-2.5 py-1.5 rounded-xl text-slate-700">
                              <span>10</span>
                              <Icon name="chevron-down" className="w-3 h-3 text-slate-400" />
                            </div>
                          </div>

                          <div className="relative w-full sm:w-72">
                            <Icon name="search" className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                            <input type="text" placeholder="Buscar treinamento, cliente ou equipamento..." className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:bg-white" />
                          </div>
                        </div>

                        <div className="flex items-center gap-3 flex-wrap">
                          <div className="flex items-center gap-1 bg-slate-100 border border-slate-200 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700">
                            <span>Status: Todos</span>
                            <Icon name="chevron-down" className="w-3.5 h-3.5 text-slate-400" />
                          </div>

                          <button onClick={() => window.showToast && window.showToast('Novo Treinamento', 'Abertura do formulário de treinamento técnico.', 'info')} className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white font-semibold text-xs rounded-xl flex items-center gap-2 shadow-sm transition-all">
                            <Icon name="graduation-cap" className="w-4 h-4" />
                            <span>+ Agendar Treinamento Pós-Venda</span>
                          </button>
                        </div>
                      </div>

                      {/* TABELA ENTERPRISE DE TREINAMENTOS */}
                      <div className="overflow-x-auto">
                        <table className="w-full min-w-[650px] text-left text-xs">
                          <thead className="bg-purple-50/50 text-slate-700 font-semibold border-b border-slate-200">
                            <tr>
                              <th className="p-3 w-10"><input type="checkbox" className="rounded border-slate-300 text-purple-600" /></th>
                              <th className="p-3 font-semibold">ID TREINAMENTO <span className="text-[0.65rem] text-slate-400">⇡⇣</span></th>
                              <th className="p-3 font-semibold">CLIENTE / EMPRESA <span className="text-[0.65rem] text-slate-400">⇡⇣</span></th>
                              <th className="p-3 font-semibold">EQUIPAMENTO / SKU <span className="text-[0.65rem] text-slate-400">⇡⇣</span></th>
                              <th className="p-3 font-semibold">INSTRUTOR TÉCNICO <span className="text-[0.65rem] text-slate-400">⇡⇣</span></th>
                              <th className="p-3 font-semibold">DATA DA ENTREGA <span className="text-[0.65rem] text-slate-400">⇡⇣</span></th>
                              <th className="p-3 font-semibold">CERTIFICADO N° <span className="text-[0.65rem] text-slate-400">⇡⇣</span></th>
                              <th className="p-3 font-semibold text-center">AÇÕES</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 font-normal">
                            {[
                              { id: '#TRN-201', name: 'Hotel Porto Brasil Lem Ltda', item: 'Forno Combinado Inox 10G', tech: 'Eng. Roberto Silva', date: '28 Jul, 2026', cert: 'CERT-8841', status: 'Concluído', statusColor: 'bg-emerald-100 text-emerald-800' },
                              { id: '#TRN-202', name: 'Lf Alves Restaurante Ltda', item: 'Processador Industrial 5L', tech: 'Téc. Carlos Eduardo', date: '30 Jul, 2026', cert: 'CERT-8842', status: 'Agendado', statusColor: 'bg-purple-100 text-purple-800' }
                            ].map((t, idx) => (
                              <tr key={`train-row-${idx}`} className="hover:bg-slate-50 transition-all">
                                <td className="p-3"><input type="checkbox" className="rounded border-slate-300 text-purple-600" /></td>
                                <td className="p-3 font-semibold text-slate-500">{t.id}</td>
                                <td className="p-3 font-semibold text-slate-900">{t.name}</td>
                                <td className="p-3 font-semibold text-blue-600">{t.item}</td>
                                <td className="p-3 font-medium text-slate-700">{t.tech}</td>
                                <td className="p-3 font-semibold text-slate-800">{t.date}</td>
                                <td className="p-3 font-semibold text-purple-700 bg-purple-50 px-2 py-0.5 rounded border border-purple-200 inline-block my-2">{t.cert}</td>
                                <td className="p-3 text-center">
                                  <div className="flex items-center justify-center gap-2">
                                    <button onClick={() => window.showToast && window.showToast('Certificado Emitido!', `Download do Certificado ${t.cert} gerado com sucesso.`, 'success')} className="px-3 py-1 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-[0.7rem] font-semibold flex items-center gap-1 transition-all">
                                      <Icon name="file-badge" className="w-3.5 h-3.5" /> Gerar Certificado PDF
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {/* RODAPÉ DA TABELA */}
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 pt-3 border-t border-slate-100 text-xs text-slate-500 font-medium">
                        <div className="flex items-center gap-2 shrink-0">
                          <div className="w-8 h-4 bg-purple-600 rounded-full p-0.5 flex items-center cursor-pointer">
                            <div className="w-3.5 h-3.5 bg-white rounded-full shadow-md translate-x-3.5 transition-all"></div>
                          </div>
                          <span>Modo Denso</span>
                        </div>
                        <div className="flex items-center gap-3 flex-wrap">
                          <span>Linhas por página: 10 ▾</span>
                          <span>1-2 de 1.000</span>
                          <div className="flex items-center gap-1">
                            <button className="w-6 h-6 rounded bg-slate-100 flex items-center justify-center font-semibold text-slate-600">‹</button>
                            <button className="w-6 h-6 rounded bg-slate-100 flex items-center justify-center font-semibold text-slate-600">›</button>
                          </div>
                        </div>
                      </div>

                    </div>
                  )}

                </div>
              )}

              {/* === VIEW: PROJETOS DE COZINHA 3D === */}
              {activeTab === 'kitchen-projects' && (
                <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
                  {/* KPIS DE PROJETOS 3D */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="p-4 bg-blue-50/70 border border-blue-200/80 rounded-2xl space-y-1">
                      <span className="text-xs font-semibold text-slate-500 block">Total de Projetos 3D</span>
                      <h4 className="text-2xl font-semibold text-slate-900">24 Projetos</h4>
                      <span className="text-[0.68rem] font-semibold text-blue-600 block">↑ +18% este mês</span>
                    </div>
                    <div className="p-4 bg-purple-50/70 border border-purple-200/80 rounded-2xl space-y-1">
                      <span className="text-xs font-semibold text-slate-500 block">Área Dimensionada</span>
                      <h4 className="text-2xl font-semibold text-slate-900">4.850 m²</h4>
                      <span className="text-[0.68rem] font-semibold text-purple-600 block">Projetos Industriais Inox</span>
                    </div>
                    <div className="p-4 bg-emerald-50/70 border border-emerald-200/80 rounded-2xl space-y-1">
                      <span className="text-xs font-semibold text-slate-500 block">Projetos 3D Concluídos</span>
                      <h4 className="text-2xl font-semibold text-slate-900">19 Aprovados</h4>
                      <span className="text-[0.68rem] font-semibold text-emerald-600 block">Taxa de aprovação 94%</span>
                    </div>
                    <div className="p-4 bg-amber-50/70 border border-amber-200/80 rounded-2xl space-y-1">
                      <span className="text-xs font-semibold text-slate-500 block">Arquiteta Responsável</span>
                      <h4 className="text-2xl font-semibold text-slate-900">Arq. Sofia Lima</h4>
                      <span className="text-[0.68rem] font-semibold text-amber-600 block">Atendimento Direct USA</span>
                    </div>
                  </div>

                  {/* BARRA SUPERIOR DE CONTROLES */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-2 border-b border-slate-100">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 w-full sm:w-auto">
                      <div className="flex items-center gap-2 text-xs text-slate-500 font-semibold">
                        <span>Exibir:</span>
                        <div className="flex items-center gap-1 bg-slate-100 border border-slate-200 px-2.5 py-1.5 rounded-xl text-slate-700">
                          <span>10</span>
                          <Icon name="chevron-down" className="w-3 h-3 text-slate-400" />
                        </div>
                      </div>

                      <div className="relative w-full sm:w-72">
                        <Icon name="search" className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input type="text" placeholder="Buscar projeto 3D, cliente ou segmento..." className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:bg-white" />
                      </div>
                    </div>

                    <div className="flex items-center gap-3 flex-wrap">
                      <div className="flex items-center gap-1 bg-slate-100 border border-slate-200 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700">
                        <span>Status: Todos</span>
                        <Icon name="chevron-down" className="w-3.5 h-3.5 text-slate-400" />
                      </div>

                      <button onClick={() => window.showToast && window.showToast('Novo Projeto 3D', 'Abertura do formulário de solicitação de arquitetura.', 'info')} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-xl flex items-center gap-2 shadow-sm transition-all">
                        <Icon name="box" className="w-4 h-4" />
                        <span>+ Solicitar Projeto 3D</span>
                      </button>
                    </div>
                  </div>

                  {/* TABELA ENTERPRISE DE PROJETOS 3D */}
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[650px] text-left text-xs">
                      <thead className="bg-blue-50/50 text-slate-700 font-semibold border-b border-slate-200">
                        <tr>
                          <th className="p-3 w-10"><input type="checkbox" className="rounded border-slate-300 text-blue-600" /></th>
                          <th className="p-3 font-semibold">ID PROJETO <span className="text-[0.65rem] text-slate-400">⇡⇣</span></th>
                          <th className="p-3 font-semibold">NOME DO PROJETO 3D <span className="text-[0.65rem] text-slate-400">⇡⇣</span></th>
                          <th className="p-3 font-semibold">CLIENTE / RAZÃO SOCIAL <span className="text-[0.65rem] text-slate-400">⇡⇣</span></th>
                          <th className="p-3 font-semibold">SEGMENTO <span className="text-[0.65rem] text-slate-400">⇡⇣</span></th>
                          <th className="p-3 font-semibold">DIMENSÕES <span className="text-[0.65rem] text-slate-400">⇡⇣</span></th>
                          <th className="p-3 font-semibold">STATUS 3D <span className="text-[0.65rem] text-slate-400">⇡⇣</span></th>
                          <th className="p-3 font-semibold text-center">AÇÕES</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-normal">
                        {kitchenProjects.map((p, idx) => (
                          <tr key={`proj-row-${idx}`} className="hover:bg-slate-50 transition-all">
                            <td className="p-3"><input type="checkbox" className="rounded border-slate-300 text-blue-600" /></td>
                            <td className="p-3 font-semibold text-slate-500">#{p.id}</td>
                            <td className="p-3 font-semibold text-slate-900">{p.title}</td>
                            <td className="p-3 font-medium text-blue-600">{p.client}</td>
                            <td className="p-3 font-semibold text-slate-700"><span className="px-2 py-0.5 bg-slate-100 rounded text-[0.7rem]">{p.segment}</span></td>
                            <td className="p-3 font-semibold text-slate-800">{p.dimensions}</td>
                            <td className="p-3"><span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded-full text-[0.68rem] font-semibold">Concluído & Aprovado</span></td>
                            <td className="p-3 text-center">
                              <div className="flex items-center justify-center gap-2">
                                <a href={`https://wa.me/5571998412030?text=${encodeURIComponent(`Olá! Seu Projeto 3D (${p.title}) foi concluído!`)}`} target="_blank" className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[0.7rem] font-semibold flex items-center gap-1 transition-all">
                                  <Icon name="send" className="w-3 h-3" /> Enviar WhatsApp
                                </a>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* RODAPÉ DA TABELA */}
                  <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs text-slate-500 font-medium">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-4 bg-blue-600 rounded-full p-0.5 flex items-center cursor-pointer">
                        <div className="w-3.5 h-3.5 bg-white rounded-full shadow-md translate-x-3.5 transition-all"></div>
                      </div>
                      <span>Modo Denso</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span>Linhas por página: 10 ▾</span>
                      <span>1-2 de 1.000</span>
                      <div className="flex items-center gap-1">
                        <button className="w-6 h-6 rounded bg-slate-100 flex items-center justify-center font-semibold text-slate-600">‹</button>
                        <button className="w-6 h-6 rounded bg-slate-100 flex items-center justify-center font-semibold text-slate-600">›</button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* === VIEW: PRÉ-VENDA === */}
              {activeTab === 'pre-sale' && (
                <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center max-w-xl mx-auto space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center mx-auto"><Icon name="sparkles" className="w-6 h-6" /></div>
                  <h4 className="text-base font-semibold text-slate-900">Central de Pré-Venda & Dúvidas Frequentes</h4>
                  <p className="text-xs font-normal text-slate-500">Módulo preparado e ativo no menu lateral para a sua operação comercial.</p>
                </div>
              )}

              {/* === VIEW: BI & RELATÓRIOS DE VENDAS === */}
              {activeTab === 'bi' && (
                <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
                  {/* KPIS DE BI */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="p-4 bg-blue-50/70 border border-blue-200/80 rounded-2xl space-y-1">
                      <span className="text-xs font-semibold text-slate-500 block">Faturamento Auditado</span>
                      <h4 className="text-2xl font-semibold text-slate-900">R$ 5.630.000</h4>
                      <span className="text-[0.68rem] font-semibold text-blue-600 block">↑ +24,8% este ano</span>
                    </div>
                    <div className="p-4 bg-emerald-50/70 border border-emerald-200/80 rounded-2xl space-y-1">
                      <span className="text-xs font-semibold text-slate-500 block">Margem de Lucro Médio</span>
                      <h4 className="text-2xl font-semibold text-slate-900">38,5%</h4>
                      <span className="text-[0.68rem] font-semibold text-emerald-600 block">Lucratividade mantida</span>
                    </div>
                    <div className="p-4 bg-amber-50/70 border border-amber-200/80 rounded-2xl space-y-1">
                      <span className="text-xs font-semibold text-slate-500 block">Ticket Médio Geral</span>
                      <h4 className="text-2xl font-semibold text-slate-900">R$ 3.850,00</h4>
                      <span className="text-[0.68rem] font-semibold text-amber-600 block">Ticket B2B verificado</span>
                    </div>
                    <div className="p-4 bg-purple-50/70 border border-purple-200/80 rounded-2xl space-y-1">
                      <span className="text-xs font-semibold text-slate-500 block">Comissões da Equipe</span>
                      <h4 className="text-2xl font-semibold text-slate-900">R$ 142.800</h4>
                      <span className="text-[0.68rem] font-semibold text-purple-600 block">Comissionamento automatizado</span>
                    </div>
                  </div>

                  {/* BARRA DE FERRAMENTAS BI */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-2 border-b border-slate-100">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 w-full sm:w-auto">
                      <div className="flex items-center gap-2 text-xs text-slate-500 font-semibold">
                        <span>Exibir:</span>
                        <div className="flex items-center gap-1 bg-slate-100 border border-slate-200 px-2.5 py-1.5 rounded-xl text-slate-700">
                          <span>10</span>
                          <Icon name="chevron-down" className="w-3 h-3 text-slate-400" />
                        </div>
                      </div>

                      <div className="relative w-full sm:w-72">
                        <Icon name="search" className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input type="text" placeholder="Buscar no histórico de relatórios..." className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:bg-white" />
                      </div>
                    </div>

                    <div className="flex items-center gap-3 flex-wrap">
                      <button onClick={() => window.showToast && window.showToast('Relatório PDF Gerado', 'Relatório impresso com sucesso.', 'success')} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-xl flex items-center gap-2 shadow-sm transition-all">
                        <Icon name="file-text" className="w-4 h-4" />
                        <span>+ Exportar Relatório PDF</span>
                      </button>
                    </div>
                  </div>

                  {/* TABELA DE BI RELATÓRIOS */}
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[650px] text-left text-xs">
                      <thead className="bg-blue-50/50 text-slate-700 font-semibold border-b border-slate-200">
                        <tr>
                          <th className="p-3 w-10"><input type="checkbox" className="rounded border-slate-300 text-blue-600" /></th>
                          <th className="p-3 font-semibold">CANAL / REGIONAL</th>
                          <th className="p-3 font-semibold">VENDEDOR LÍDER</th>
                          <th className="p-3 font-semibold">TOTAL DE VENDAS</th>
                          <th className="p-3 font-semibold">FATURAMENTO</th>
                          <th className="p-3 font-semibold">TICKET MÉDIO</th>
                          <th className="p-3 font-semibold">STATUS DO CANAL</th>
                          <th className="p-3 font-semibold text-center">AÇÕES</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-normal">
                        {[
                          { channel: 'Vendas Diretas B2B', vendor: 'Antonio Carlos', count: '1.250 Pedidos', val: 'R$ 2.450.000', avg: 'R$ 4.200', status: 'Alta Performance', statusColor: 'bg-emerald-100 text-emerald-800' },
                          { channel: 'Mercado Livre Oficial', vendor: 'Juliana Paes', count: '850 Pedidos', val: 'R$ 1.820.000', avg: 'R$ 3.100', status: 'Estável', statusColor: 'bg-blue-100 text-blue-800' },
                          { channel: 'Amazon B2B Direct', vendor: 'Rafael Lima', count: '420 Pedidos', val: 'R$ 1.360.000', avg: 'R$ 5.800', status: 'Crescimento', statusColor: 'bg-purple-100 text-purple-800' }
                        ].map((r, idx) => (
                          <tr key={`bi-row-${idx}`} className="hover:bg-slate-50 transition-all">
                            <td className="p-3"><input type="checkbox" className="rounded border-slate-300 text-blue-600" /></td>
                            <td className="p-3 font-semibold text-slate-900">{r.channel}</td>
                            <td className="p-3 font-semibold text-blue-600">{r.vendor}</td>
                            <td className="p-3 font-semibold text-slate-700">{r.count}</td>
                            <td className="p-3 font-semibold text-emerald-600">{r.val}</td>
                            <td className="p-3 font-semibold text-slate-800">{r.avg}</td>
                            <td className="p-3"><span className={`px-2.5 py-1 rounded-full text-[0.68rem] font-semibold ${r.statusColor}`}>{r.status}</span></td>
                            <td className="p-3 text-center">
                              <button onClick={() => window.showToast && window.showToast('Relatório Canal', `Detalhamento de ${r.channel}`, 'info')} className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[0.7rem] font-semibold transition-all">
                                Ver Detalhes
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* RODAPÉ */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 pt-3 border-t border-slate-100 text-xs text-slate-500 font-medium">
                    <div className="flex items-center gap-2 shrink-0">
                      <div className="w-8 h-4 bg-blue-600 rounded-full p-0.5 flex items-center cursor-pointer">
                        <div className="w-3.5 h-3.5 bg-white rounded-full shadow-md translate-x-3.5 transition-all"></div>
                      </div>
                      <span>Modo Denso</span>
                    </div>
                    <div className="flex items-center gap-3 flex-wrap">
                      <span>Linhas por página: 10 ▾</span>
                      <span>1-3 de 1.000</span>
                      <div className="flex items-center gap-1">
                        <button className="w-6 h-6 rounded bg-slate-100 flex items-center justify-center font-semibold text-slate-600">‹</button>
                        <button className="w-6 h-6 rounded bg-slate-100 flex items-center justify-center font-semibold text-slate-600">›</button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* === VIEW: AUTOMATIONS & WORKFLOWS === */}
              {activeTab === 'automations' && (
                <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
                  {/* KPIS DE AUTOMAÇÃO */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="p-4 bg-amber-50/70 border border-amber-200/80 rounded-2xl space-y-1">
                      <span className="text-xs font-semibold text-slate-500 block">Automações Ativas</span>
                      <h4 className="text-2xl font-semibold text-slate-900">12 Regras</h4>
                      <span className="text-[0.68rem] font-semibold text-amber-600 block">100% ativas no sistema</span>
                    </div>
                    <div className="p-4 bg-emerald-50/70 border border-emerald-200/80 rounded-2xl space-y-1">
                      <span className="text-xs font-semibold text-slate-500 block">Disparos WhatsApp Mês</span>
                      <h4 className="text-2xl font-semibold text-slate-900">14.820 Disparos</h4>
                      <span className="text-[0.68rem] font-semibold text-emerald-600 block">API Z-API conectada</span>
                    </div>
                    <div className="p-4 bg-blue-50/70 border border-blue-200/80 rounded-2xl space-y-1">
                      <span className="text-xs font-semibold text-slate-500 block">Tempo Economizado</span>
                      <h4 className="text-2xl font-semibold text-slate-900">320 Horas/mês</h4>
                      <span className="text-[0.68rem] font-semibold text-blue-600 block">Produtividade da equipe</span>
                    </div>
                    <div className="p-4 bg-purple-50/70 border border-purple-200/80 rounded-2xl space-y-1">
                      <span className="text-xs font-semibold text-slate-500 block">Gatilhos de Etapa</span>
                      <h4 className="text-2xl font-semibold text-slate-900">5 Eventos Funil</h4>
                      <span className="text-[0.68rem] font-semibold text-purple-600 block">Sincronização imediata</span>
                    </div>
                  </div>

                  {/* BARRA DE FERRAMENTAS WORKFLOWS */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-2 border-b border-slate-100">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 w-full sm:w-auto">
                      <div className="flex items-center gap-2 text-xs text-slate-500 font-semibold">
                        <span>Exibir:</span>
                        <div className="flex items-center gap-1 bg-slate-100 border border-slate-200 px-2.5 py-1.5 rounded-xl text-slate-700">
                          <span>10</span>
                          <Icon name="chevron-down" className="w-3 h-3 text-slate-400" />
                        </div>
                      </div>

                      <div className="relative w-full sm:w-72">
                        <Icon name="search" className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input type="text" placeholder="Buscar por regra ou gatilho..." className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:bg-white" />
                      </div>
                    </div>

                    <div className="flex items-center gap-3 flex-wrap">
                      <button onClick={() => window.showToast && window.showToast('Nova Automação', 'Abertura do construtor de regras.', 'info')} className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs rounded-xl flex items-center gap-2 shadow-sm transition-all">
                        <Icon name="zap" className="w-4 h-4" />
                        <span>+ Criar Nova Automação</span>
                      </button>
                    </div>
                  </div>

                  {/* TABELA DE WORKFLOWS */}
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[650px] text-left text-xs">
                      <thead className="bg-amber-50/50 text-slate-700 font-semibold border-b border-slate-200">
                        <tr>
                          <th className="p-3 w-10"><input type="checkbox" className="rounded border-slate-300 text-amber-600" /></th>
                          <th className="p-3 font-semibold">ID REGRA</th>
                          <th className="p-3 font-semibold">NOME DA AUTOMAÇÃO</th>
                          <th className="p-3 font-semibold">GATILHO / EVENTO</th>
                          <th className="p-3 font-semibold">AÇÃO AUTOMÁTICA</th>
                          <th className="p-3 font-semibold">DISPAROS HOJE</th>
                          <th className="p-3 font-semibold">STATUS</th>
                          <th className="p-3 font-semibold text-center">AÇÕES</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-normal">
                        {[
                          { id: '#AUT-01', name: 'Mensagem WhatsApp ao Agendar Visita', trigger: 'Card movido para Visita Agendada', action: 'Envio WhatsApp de confirmação com mapa', fired: '142 Disparos', status: 'Ativa', statusColor: 'bg-emerald-100 text-emerald-800' },
                          { id: '#AUT-02', name: 'Alerta de Lead Sem Contato +24h', trigger: 'Lead sem atualização por 24h', action: 'Alerta no celular do vendedor', fired: '28 Alertas', status: 'Ativa', statusColor: 'bg-emerald-100 text-emerald-800' },
                          { id: '#AUT-03', name: 'Pesquisa Pós-Venda Automática', trigger: 'Nota Fiscal emitida no Bling', action: 'Envio de formulário NPS no WhatsApp', fired: '85 Enviados', status: 'Ativa', statusColor: 'bg-emerald-100 text-emerald-800' }
                        ].map((w, idx) => (
                          <tr key={`aut-row-${idx}`} className="hover:bg-slate-50 transition-all">
                            <td className="p-3"><input type="checkbox" className="rounded border-slate-300 text-amber-600" /></td>
                            <td className="p-3 font-semibold text-slate-500">{w.id}</td>
                            <td className="p-3 font-semibold text-slate-900">{w.name}</td>
                            <td className="p-3 font-medium text-blue-600">{w.trigger}</td>
                            <td className="p-3 font-normal text-slate-700">{w.action}</td>
                            <td className="p-3 font-semibold text-slate-800">{w.fired}</td>
                            <td className="p-3"><span className={`px-2.5 py-1 rounded-full text-[0.68rem] font-semibold ${w.statusColor}`}>{w.status}</span></td>
                            <td className="p-3 text-center">
                              <button onClick={() => window.showToast && window.showToast('Regra Testada!', 'Teste de disparo executado com sucesso.', 'success')} className="px-2.5 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-[0.7rem] font-semibold flex items-center gap-1 transition-all mx-auto">
                                <Icon name="zap" className="w-3 h-3" /> Testar Regra
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* RODAPÉ */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 pt-3 border-t border-slate-100 text-xs text-slate-500 font-medium">
                    <div className="flex items-center gap-2 shrink-0">
                      <div className="w-8 h-4 bg-amber-600 rounded-full p-0.5 flex items-center cursor-pointer">
                        <div className="w-3.5 h-3.5 bg-white rounded-full shadow-md translate-x-3.5 transition-all"></div>
                      </div>
                      <span>Modo Denso</span>
                    </div>
                    <div className="flex items-center gap-3 flex-wrap">
                      <span>Linhas por página: 10 ▾</span>
                      <span>1-3 de 1.000</span>
                      <div className="flex items-center gap-1">
                        <button className="w-6 h-6 rounded bg-slate-100 flex items-center justify-center font-semibold text-slate-600">‹</button>
                        <button className="w-6 h-6 rounded bg-slate-100 flex items-center justify-center font-semibold text-slate-600">›</button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* === VIEW: CONTRACTS & DOCUMENTOS === */}
              {activeTab === 'contracts' && (
                <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
                  {/* KPIS DE CONTRATOS */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="p-4 bg-blue-50/70 border border-blue-200/80 rounded-2xl space-y-1">
                      <span className="text-xs font-semibold text-slate-500 block">Contratos Assinados</span>
                      <h4 className="text-2xl font-semibold text-slate-900">42 Contratos</h4>
                      <span className="text-[0.68rem] font-semibold text-blue-600 block">↑ +12% este mês</span>
                    </div>
                    <div className="p-4 bg-amber-50/70 border border-amber-200/80 rounded-2xl space-y-1">
                      <span className="text-xs font-semibold text-slate-500 block">Aguardando Assinatura</span>
                      <h4 className="text-2xl font-semibold text-slate-900">5 Pendentes</h4>
                      <span className="text-[0.68rem] font-semibold text-amber-600 block">Enviados via Clicksign</span>
                    </div>
                    <div className="p-4 bg-emerald-50/70 border border-emerald-200/80 rounded-2xl space-y-1">
                      <span className="text-xs font-semibold text-slate-500 block">Valor dos Contratos</span>
                      <h4 className="text-2xl font-semibold text-slate-900">R$ 1.840.000</h4>
                      <span className="text-[0.68rem] font-semibold text-emerald-600 block">Garantia comercial B2B</span>
                    </div>
                    <div className="p-4 bg-purple-50/70 border border-purple-200/80 rounded-2xl space-y-1">
                      <span className="text-xs font-semibold text-slate-500 block">Validade Jurídica Digital</span>
                      <h4 className="text-2xl font-semibold text-slate-900">100% Válidos</h4>
                      <span className="text-[0.68rem] font-semibold text-purple-600 block">Assinatura ICP-Brasil</span>
                    </div>
                  </div>

                  {/* BARRA SUPERIOR CONTRATOS */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-2 border-b border-slate-100">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 w-full sm:w-auto">
                      <div className="flex items-center gap-2 text-xs text-slate-500 font-semibold">
                        <span>Exibir:</span>
                        <div className="flex items-center gap-1 bg-slate-100 border border-slate-200 px-2.5 py-1.5 rounded-xl text-slate-700">
                          <span>10</span>
                          <Icon name="chevron-down" className="w-3 h-3 text-slate-400" />
                        </div>
                      </div>

                      <div className="relative w-full sm:w-72">
                        <Icon name="search" className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input type="text" placeholder="Pesquisar contrato ou CNPJ..." className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:bg-white" />
                      </div>
                    </div>

                    <div className="flex items-center gap-3 flex-wrap">
                      <button onClick={() => window.showToast && window.showToast('Novo Contrato', 'Formulário de elaboração contratual.', 'info')} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-xl flex items-center gap-2 shadow-sm transition-all">
                        <Icon name="file-check-2" className="w-4 h-4" />
                        <span>+ Gerar Novo Contrato</span>
                      </button>
                    </div>
                  </div>

                  {/* TABELA DE CONTRATOS */}
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[650px] text-left text-xs">
                      <thead className="bg-blue-50/50 text-slate-700 font-semibold border-b border-slate-200">
                        <tr>
                          <th className="p-3 w-10"><input type="checkbox" className="rounded border-slate-300 text-blue-600" /></th>
                          <th className="p-3 font-semibold">ID CONTRATO</th>
                          <th className="p-3 font-semibold">CLIENTE / CNPJ</th>
                          <th className="p-3 font-semibold">TIPO DE CONTRATO</th>
                          <th className="p-3 font-semibold">VALOR TOTAL</th>
                          <th className="p-3 font-semibold">STATUS ASSINATURA</th>
                          <th className="p-3 font-semibold">DATA ASSINATURA</th>
                          <th className="p-3 font-semibold text-center">AÇÕES</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-normal">
                        {[
                          { id: '#CTR-501', client: 'Hotel Porto Brasil Lem Ltda (07.579.140/0001-05)', type: 'Fornecimento Equipamentos', val: 'R$ 15.373,79', status: 'Assinado Clicksign', statusColor: 'bg-emerald-100 text-emerald-800', date: '25 Jan 2026' },
                          { id: '#CTR-502', client: 'Lf Alves Restaurante Ltda (40.403.085/0001-73)', type: 'Fornecimento & Garantia 2 Anos', val: 'R$ 8.400,00', status: 'Assinado Clicksign', statusColor: 'bg-emerald-100 text-emerald-800', date: '10 Fev 2026' },
                          { id: '#CTR-503', client: 'Ayumi Foods Alimentícia Ltda (12.345.678/0001-90)', type: 'Projeto 3D & Instalação Inox', val: 'R$ 6.780,00', status: 'Pendente Assinatura', statusColor: 'bg-amber-100 text-amber-800', date: 'Pendente' }
                        ].map((c, idx) => (
                          <tr key={`ctr-row-${idx}`} className="hover:bg-slate-50 transition-all">
                            <td className="p-3"><input type="checkbox" className="rounded border-slate-300 text-blue-600" /></td>
                            <td className="p-3 font-semibold text-slate-500">{c.id}</td>
                            <td className="p-3 font-semibold text-slate-900">{c.client}</td>
                            <td className="p-3 font-medium text-blue-600">{c.type}</td>
                            <td className="p-3 font-semibold text-emerald-600">{c.val}</td>
                            <td className="p-3"><span className={`px-2.5 py-1 rounded-full text-[0.68rem] font-semibold ${c.statusColor}`}>{c.status}</span></td>
                            <td className="p-3 font-medium text-slate-700">{c.date}</td>
                            <td className="p-3 text-center">
                              <div className="flex items-center justify-center gap-2">
                                <button onClick={() => window.showToast && window.showToast('Download Contrato PDF', `Baixando contrato ${c.id}`, 'success')} className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[0.7rem] font-semibold flex items-center gap-1 transition-all">
                                  <Icon name="file-text" className="w-3 h-3" /> Baixar PDF Assinado
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* RODAPÉ */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 pt-3 border-t border-slate-100 text-xs text-slate-500 font-medium">
                    <div className="flex items-center gap-2 shrink-0">
                      <div className="w-8 h-4 bg-blue-600 rounded-full p-0.5 flex items-center cursor-pointer">
                        <div className="w-3.5 h-3.5 bg-white rounded-full shadow-md translate-x-3.5 transition-all"></div>
                      </div>
                      <span>Modo Denso</span>
                    </div>
                    <div className="flex items-center gap-3 flex-wrap">
                      <span>Linhas por página: 10 ▾</span>
                      <span>1-3 de 1.000</span>
                      <div className="flex items-center gap-1">
                        <button className="w-6 h-6 rounded bg-slate-100 flex items-center justify-center font-semibold text-slate-600">‹</button>
                        <button className="w-6 h-6 rounded bg-slate-100 flex items-center justify-center font-semibold text-slate-600">›</button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* === VIEW: GAMIFICATION & RANKING DA EQUIPE === */}
              {activeTab === 'gamification' && (
                <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
                  {/* PÓDIO DOS CAMPEÕES DE VENDAS */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 items-end pb-4 border-b border-slate-100">
                    
                    {/* 2º LUGAR: JULIANA PAES */}
                    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 text-center space-y-2 relative">
                      <span className="absolute -top-3 left-1/2 -translate-x-1/2 text-2xl">🥈</span>
                      <div className="w-12 h-12 rounded-full bg-purple-100 text-purple-700 font-semibold flex items-center justify-center text-sm mx-auto shadow-sm">JP</div>
                      <h4 className="text-sm font-semibold text-slate-900">Juliana Paes</h4>
                      <span className="text-[0.68rem] text-slate-400 block font-normal">Executiva SP/RJ</span>
                      <div className="p-2 bg-purple-50 rounded-xl"><strong className="text-sm font-semibold text-purple-700">R$ 21.300,00</strong></div>
                    </div>

                    {/* 1º LUGAR: ANTONIO CARLOS (CAMPEÃO) */}
                    <div className="bg-gradient-to-b from-amber-50 to-white border-2 border-amber-300 rounded-2xl p-6 text-center space-y-2 relative shadow-md">
                      <span className="absolute -top-4 left-1/2 -translate-x-1/2 text-3xl">🥇</span>
                      <div className="w-16 h-16 rounded-full bg-amber-400 text-white font-semibold flex items-center justify-center text-base mx-auto shadow-md border-2 border-white">AC</div>
                      <h4 className="text-base font-semibold text-slate-900">Antonio Carlos</h4>
                      <span className="text-xs text-amber-700 block font-semibold">🏆 Campeão Comercial</span>
                      <div className="p-2.5 bg-amber-500 text-white rounded-xl shadow-sm"><strong className="text-base font-semibold">R$ 26.549,36</strong></div>
                    </div>

                    {/* 3º LUGAR: RAFAEL LIMA */}
                    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 text-center space-y-2 relative">
                      <span className="absolute -top-3 left-1/2 -translate-x-1/2 text-2xl">🥉</span>
                      <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 font-semibold flex items-center justify-center text-sm mx-auto shadow-sm">RL</div>
                      <h4 className="text-sm font-semibold text-slate-900">Rafael Lima</h4>
                      <span className="text-[0.68rem] text-slate-400 block font-normal">Executivo Nordeste</span>
                      <div className="p-2 bg-emerald-50 rounded-xl"><strong className="text-sm font-semibold text-emerald-700">R$ 18.900,00</strong></div>
                    </div>

                  </div>

                  {/* TABELA DE RANKING COMPLETO DA EQUIPE */}
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[650px] text-left text-xs">
                      <thead className="bg-amber-50/50 text-slate-700 font-semibold border-b border-slate-200">
                        <tr>
                          <th className="p-3 font-semibold">POSIÇÃO</th>
                          <th className="p-3 font-semibold">VENDEDOR / MATRÍCULA</th>
                          <th className="p-3 font-semibold">VENDAS NO MÊS (R$)</th>
                          <th className="p-3 font-semibold">PEDIDOS FECHADOS</th>
                          <th className="p-3 font-semibold">TICKET MÉDIO</th>
                          <th className="p-3 font-semibold">NPS ATENDIMENTO</th>
                          <th className="p-3 font-semibold">STATUS DA META</th>
                          <th className="p-3 font-semibold text-center">AÇÕES</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-normal">
                        {[
                          { pos: '1º 🥇', name: 'Antonio Carlos', id: 'Matrícula #76431', val: 'R$ 26.549,36', orders: '42 Pedidos', avg: 'R$ 632,00', nps: '5.0 / 5.0 ⭐', meta: '135% Batida', metaColor: 'bg-emerald-100 text-emerald-800' },
                          { pos: '2º 🥈', name: 'Juliana Paes', id: 'Matrícula #76432', val: 'R$ 21.300,00', orders: '35 Pedidos', avg: 'R$ 608,00', nps: '4.9 / 5.0 ⭐', meta: '118% Batida', metaColor: 'bg-emerald-100 text-emerald-800' },
                          { pos: '3º 🥉', name: 'Rafael Lima', id: 'Matrícula #76433', val: 'R$ 18.900,00', orders: '29 Pedidos', avg: 'R$ 651,00', nps: '4.9 / 5.0 ⭐', meta: '105% Batida', metaColor: 'bg-emerald-100 text-emerald-800' },
                          { pos: '4º', name: 'Camila Vasconcelos', id: 'Matrícula #76434', val: 'R$ 14.500,00', orders: '22 Pedidos', avg: 'R$ 659,00', nps: '4.8 / 5.0 ⭐', meta: '92% Na Meta', metaColor: 'bg-amber-100 text-amber-800' }
                        ].map((rk, idx) => (
                          <tr key={`rk-row-${idx}`} className="hover:bg-slate-50 transition-all">
                            <td className="p-3 font-semibold text-slate-900">{rk.pos}</td>
                            <td className="p-3">
                              <strong className="text-slate-900 font-semibold block">{rk.name}</strong>
                              <span className="text-[0.68rem] text-slate-400 font-normal">{rk.id}</span>
                            </td>
                            <td className="p-3 font-semibold text-emerald-600">{rk.val}</td>
                            <td className="p-3 font-semibold text-slate-700">{rk.orders}</td>
                            <td className="p-3 font-semibold text-slate-800">{rk.avg}</td>
                            <td className="p-3 font-semibold text-amber-600">{rk.nps}</td>
                            <td className="p-3"><span className={`px-2.5 py-1 rounded-full text-[0.68rem] font-semibold ${rk.metaColor}`}>{rk.meta}</span></td>
                            <td className="p-3 text-center">
                              <button onClick={() => window.showToast && window.showToast('Bônus de Performance', `Concedido prêmio para ${rk.name}`, 'success')} className="px-2.5 py-1 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-[0.7rem] font-semibold transition-all">
                                🏆 Bônus Meta
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* RODAPÉ */}
                  <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs text-slate-500 font-medium">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-4 bg-amber-500 rounded-full p-0.5 flex items-center cursor-pointer">
                        <div className="w-3.5 h-3.5 bg-white rounded-full shadow-md translate-x-3.5 transition-all"></div>
                      </div>
                      <span>Modo Denso</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span>Linhas por página: 10 ▾</span>
                      <span>1-4 de 1.000</span>
                      <div className="flex items-center gap-1">
                        <button className="w-6 h-6 rounded bg-slate-100 flex items-center justify-center font-semibold text-slate-600">‹</button>
                        <button className="w-6 h-6 rounded bg-slate-100 flex items-center justify-center font-semibold text-slate-600">›</button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* === VIEW: CONFIGURAÇÕES DO SISTEMA (3 SUB-ABAS) === */}
              {activeTab === 'settings' && (
                <div className="space-y-6">
                  {/* BARRA DE NAVEGAÇÃO DE SUB-ABAS DE CONFIGURAÇÃO */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                        <Icon name="settings" className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="text-base font-semibold text-slate-900">Central de Configurações do Sistema</h3>
                        <p className="text-xs text-slate-500 font-normal mt-0.5">Gerencie os parâmetros globais da empresa, integração com Bling ERP v3 e controle de acesso.</p>
                      </div>
                    </div>

                    {/* BOTÕES DE NAVEGAÇÃO ENTRE SUB-ABAS */}
                    <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl overflow-x-auto w-full lg:w-auto whitespace-nowrap">
                      <button onClick={() => setActiveSubTab('general-settings')} className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${activeSubTab === 'general-settings' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}>
                        🏢 Geral & Empresa
                      </button>
                      <button onClick={() => setActiveSubTab('integrations')} className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${activeSubTab === 'integrations' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}>
                        🔌 Integrações Bling ERP
                      </button>
                      <button onClick={() => {
                        setActiveSubTab('users-roles');
                        setTimeout(() => window.teamManager && window.teamManager.loadAll(), 50);
                      }} className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${activeSubTab === 'users-roles' ? 'bg-white text-purple-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}>
                        👥 Equipe & Permissões
                      </button>
                    </div>
                  </div>

                  {/* 1. SUB-ABA: GERAL & EMPRESA */}
                  {activeSubTab === 'general-settings' && (
                    <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                        <div>
                          <h4 className="text-sm font-semibold text-slate-900">Dados Cadastrais da Empresa</h4>
                          <p className="text-xs text-slate-500 font-normal mt-0.5">Informações fiscais e operacionais que constam nos orçamentos e faturas.</p>
                        </div>
                        <button onClick={() => window.showToast && window.showToast('Dados Salvos', 'Informações da empresa salvas com sucesso.', 'success')} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-xl flex items-center gap-2 shadow-sm transition-all shrink-0">
                          <Icon name="save" className="w-4 h-4" /> Salvar Alterações
                        </button>
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
                        <div className="space-y-4">
                          <div>
                            <label className="text-slate-700 font-semibold block mb-1">Razão Social Oficial</label>
                            <input type="text" defaultValue="USA COMMERCE EQUIPAMENTOS B2B LTDA" className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:outline-none focus:bg-white focus:border-blue-500" />
                          </div>
                          <div>
                            <label className="text-slate-700 font-semibold block mb-1">Nome Fantasia Comercial</label>
                            <input type="text" defaultValue="NAVIGATOR USA COMMERCE ENGINE" className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:outline-none focus:bg-white focus:border-blue-500" />
                          </div>
                          <div>
                            <label className="text-slate-700 font-semibold block mb-1">CNPJ Matriz</label>
                            <input type="text" defaultValue="07.579.140/0001-05" className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:outline-none focus:bg-white focus:border-blue-500" />
                          </div>
                        </div>

                        <div className="space-y-4">
                          <div>
                            <label className="text-slate-700 font-semibold block mb-1">E-mail de Contato Comercial</label>
                            <input type="text" defaultValue="contato@navigatorusa.com.br" className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:outline-none focus:bg-white focus:border-blue-500" />
                          </div>
                          <div>
                            <label className="text-slate-700 font-semibold block mb-1">Telefone / WhatsApp Suporte Direct</label>
                            <input type="text" defaultValue="+55 (71) 99841-2030" className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:outline-none focus:bg-white focus:border-blue-500" />
                          </div>
                          <div>
                            <label className="text-slate-700 font-semibold block mb-1">Endereço da Sede Principal</label>
                            <input type="text" defaultValue="Rua Castro Alves, 450 - Luís Eduardo Magalhães/BA" className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:outline-none focus:bg-white focus:border-blue-500" />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 2. SUB-ABA: INTEGRAÇÕES BLING ERP V3 */}
                  {activeSubTab === 'integrations' && (
                    <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
                      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center font-semibold">
                            <Icon name="database" className="w-5 h-5 text-emerald-600" />
                          </div>
                          <div>
                            <h4 className="text-sm font-semibold text-slate-900">Integração Nativa Bling ERP v3 (API Rest & OAuth 2.0)</h4>
                            <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1 mt-0.5">
                              🟢 Conexão Ativa & Operacional (Latência: 12ms)
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <button onClick={() => window.showToast && window.showToast('Conexão Bling Verificada!', 'Status 200 OK da API v3 retornado com sucesso.', 'success')} className="px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 font-semibold text-xs rounded-xl flex items-center gap-2 transition-all">
                            <Icon name="refresh-cw" className="w-4 h-4 text-emerald-600" /> Testar API Bling v3
                          </button>
                          <button onClick={() => window.showToast && window.showToast('Sincronização Iniciada', 'Sincronizando faturamento, estoque e clientes.', 'info')} className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-xl flex items-center gap-2 shadow-sm transition-all">
                            <Icon name="zap" className="w-4 h-4" /> Sincronizar Agora
                          </button>
                        </div>
                      </div>

                      {/* CONFIGURAÇÃO DE APIS E KEYS */}
                      <div className="grid grid-cols-3 gap-5 text-xs">
                        <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                          <label className="font-semibold text-slate-700 block">Client ID (OAuth 2.0)</label>
                          <input type="text" defaultValue="bling_client_id_984120398" className="w-full p-2 bg-white border border-slate-200 rounded-lg font-mono text-slate-800" />
                        </div>
                        <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                          <label className="font-semibold text-slate-700 block">Client Secret (Segredo API)</label>
                          <input type="password" defaultValue="secret_key_bling_v3_991823" className="w-full p-2 bg-white border border-slate-200 rounded-lg font-mono text-slate-800" />
                        </div>
                        <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                          <label className="font-semibold text-slate-700 block">Frequência de Sincronização</label>
                          <select className="w-full p-2 bg-white border border-slate-200 rounded-lg font-semibold text-slate-800">
                            <option>A cada 5 minutos (Recomendado)</option>
                            <option>A cada 15 minutos</option>
                            <option>Manual</option>
                          </select>
                        </div>
                      </div>

                      {/* LOGS DE INTEGRAÇÃO BLING */}
                      <div className="space-y-3">
                        <h5 className="text-xs font-semibold text-slate-700 uppercase tracking-wider">Histórico Recente de Webhooks & Requisições Bling ERP</h5>
                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-xs">
                            <thead className="bg-slate-100 text-slate-700 font-semibold border-b border-slate-200">
                              <tr>
                                <th className="p-2.5 font-semibold">DATA & HORA</th>
                                <th className="p-2.5 font-semibold">EVENTO BLING</th>
                                <th className="p-2.5 font-semibold">CÓDIGO RETORNO</th>
                                <th className="p-2.5 font-semibold">TEMPO RESPOSTA</th>
                                <th className="p-2.5 font-semibold">STATUS</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 font-normal text-slate-700">
                              {[
                                { time: '27 Jul, 2026 às 11:02:15', event: 'pedidos.sales.update', code: 'HTTP 200 OK', lat: '14 ms', status: 'Sucesso', color: 'bg-emerald-100 text-emerald-800' },
                                { time: '27 Jul, 2026 às 10:55:00', event: 'contacts.clients.sync', code: 'HTTP 200 OK', lat: '18 ms', status: 'Sucesso', color: 'bg-emerald-100 text-emerald-800' },
                                { time: '27 Jul, 2026 às 10:40:30', event: 'invoices.danfe.generate', code: 'HTTP 200 OK', lat: '22 ms', status: 'Sucesso', color: 'bg-emerald-100 text-emerald-800' }
                              ].map((l, idx) => (
                                <tr key={`log-${idx}`} className="hover:bg-slate-50">
                                  <td className="p-2.5 font-semibold text-slate-600">{l.time}</td>
                                  <td className="p-2.5 font-mono text-blue-600 font-semibold">{l.event}</td>
                                  <td className="p-2.5 font-semibold text-emerald-600">{l.code}</td>
                                  <td className="p-2.5 font-semibold text-slate-700">{l.lat}</td>
                                  <td className="p-2.5"><span className={`px-2 py-0.5 rounded text-[0.68rem] font-semibold ${l.color}`}>{l.status}</span></td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 3. SUB-ABA: EQUIPE & PERMISSÕES */}
                  {activeSubTab === 'users-roles' && (
                    <div ref={(node) => { if (node && window.teamManager) { window.teamManager.loadAll(); } }} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
                      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center font-semibold">
                            <Icon name="users" className="w-5 h-5 text-purple-600" />
                          </div>
                          <div>
                            <h4 className="text-sm font-semibold text-slate-900">Gestão da Equipe & Permissões de Acesso</h4>
                            <p className="text-xs text-slate-500 font-normal mt-0.5">Cadastre vendedores, gerentes e defina níveis de visibilidade no sistema.</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button id="btn-open-create-team-modal" onClick={() => setModalCreateTeamOpen(true)} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl flex items-center gap-2 shadow-sm transition-all cursor-pointer">
                            <Icon name="users" className="w-4 h-4" />
                            <span>+ Criar Nova Equipe</span>
                          </button>
                          <button id="btn-add-user-team" onClick={() => setModalCreateUserOpen(true)} className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white font-semibold text-xs rounded-xl flex items-center gap-2 shadow-sm transition-all cursor-pointer">
                            <Icon name="user-plus" className="w-4 h-4" />
                            <span>+ Adicionar Usuário à Equipe</span>
                          </button>
                        </div>
                      </div>


                      {/* SEÇÃO DE EQUIPES CADASTRADAS (CARDS) */}
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <h5 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                            <Icon name="shield" className="w-4 h-4 text-indigo-600" />
                            <span>Equipes Comerciais Ativas</span>
                          </h5>
                        </div>
                        <div id="teams-cards-grid" className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {systemTeams.length === 0 ? (
                            <p className="text-xs text-slate-400 p-4 col-span-2 text-center">Nenhuma equipe cadastrada.</p>
                          ) : (
                            systemTeams.map(t => (
                              <div key={t.id} className="p-4 bg-white border border-slate-200 rounded-2xl shadow-sm space-y-3">
                                <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                                  <div>
                                    <h4 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                                      <span>{t.name}</span>
                                      <span className="px-2 py-0.5 bg-slate-100 text-slate-600 font-bold text-[0.68rem] rounded-md">
                                        Máx: {t.max_sellers || 10} vendedores
                                      </span>
                                    </h4>
                                    <span className="text-xs font-bold text-blue-600 flex items-center gap-1 mt-0.5">
                                      <Icon name="user-check" className="w-3.5 h-3.5 text-blue-600" />
                                      <span>Supervisor: {t.supervisor || 'Não atribuído'}</span>
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-1.5">
                                    <span className={`px-2.5 py-1 font-bold text-[0.7rem] rounded-full ${
                                      (t.sellersCount || (t.sellers ? t.sellers.length : 0)) >= (t.max_sellers || 10)
                                        ? 'bg-amber-100 text-amber-800'
                                        : 'bg-indigo-50 text-indigo-700'
                                    }`}>
                                      {t.sellersCount || (t.sellers ? t.sellers.length : 0)}/{t.max_sellers || 10} Vendedor(es)
                                    </span>
                                    {['MASTER', 'GERENTE'].includes(currentUser.role) && (
                                      <div className="flex items-center gap-1">
                                        <button onClick={() => { setSelectedEditTeam(t); setModalEditTeamOpen(true); }} className="flex items-center gap-1 px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-lg cursor-pointer" title="Editar Equipe">
                                          <Icon name="edit-3" className="w-3.5 h-3.5 text-slate-600" />
                                          <span>Editar</span>
                                        </button>
                                        <button onClick={() => { setTeamToDelete(t); setModalDeleteTeamOpen(true); }} className="flex items-center gap-1 px-2 py-1 bg-red-50 hover:bg-red-100 text-red-600 font-semibold text-xs rounded-lg cursor-pointer" title="Excluir Equipe">
                                          <Icon name="trash-2" className="w-3.5 h-3.5 text-red-500" />
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                </div>
                                <div>
                                  <span className="text-[0.72rem] font-bold text-slate-500 block mb-1.5">Vendedores Integrantes:</span>
                                  <div className="flex flex-wrap gap-1.5">
                                    {t.sellers && t.sellers.length > 0 ? (
                                      t.sellers.map((s, idx) => (
                                        <span key={idx} className="flex items-center gap-1 px-2 py-0.5 bg-blue-50 text-blue-700 font-semibold text-[0.7rem] rounded-lg">
                                          <Icon name="user" className="w-3 h-3 text-blue-600" />
                                          <span>{s}</span>
                                        </span>
                                      ))
                                    ) : (
                                      <span className="text-[0.7rem] text-slate-400">Nenhum vendedor vinculado</span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      </div>

                      <div className="border-t border-slate-100 pt-4">
                        <h5 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-3 flex items-center gap-2">
                          <Icon name="users" className="w-4 h-4 text-purple-600" />
                          <span>Todos os Membros e Permissões do Sistema</span>
                        </h5>
                        {/* TABELA ENTERPRISE DE MEMBROS DA EQUIPE (DINÂMICA VIA REACT STATE) */}
                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-xs">
                            <thead className="bg-purple-50/50 text-slate-700 font-semibold border-b border-slate-200">
                              <tr>
                                <th className="p-3 font-semibold">MEMBRO DA EQUIPE</th>
                                <th className="p-3 font-semibold">E-MAIL DE ACESSO</th>
                                <th className="p-3 font-semibold">CARGO / PERFIL</th>
                                <th className="p-3 font-semibold">EQUIPE VINCULADA</th>
                                <th className="p-3 font-semibold">STATUS</th>
                                <th className="p-3 font-semibold text-center">AÇÕES (ADMIN)</th>
                              </tr>
                            </thead>
                            <tbody id="users-roles-table-body" className="divide-y divide-slate-100 font-normal">
                              {systemUsers.length === 0 ? (
                                <tr>
                                  <td colSpan="6" className="p-6 text-center text-slate-400">Carregando membros da equipe...</td>
                                </tr>
                              ) : (
                                systemUsers.map(u => {
                                  const roleBadges = {
                                    MASTER:     'bg-purple-100 text-purple-800',
                                    GERENTE:    'bg-amber-100 text-amber-800',
                                    SUPERVISOR: 'bg-indigo-100 text-indigo-800',
                                    VENDEDOR:   'bg-blue-100 text-blue-800',
                                  };
                                  const badgeCls = roleBadges[u.role] || 'bg-slate-100 text-slate-800';
                                  const avatarStr = u.avatar || (u.name ? u.name.charAt(0).toUpperCase() : 'U');

                                  return (
                                    <tr key={u.id} className="hover:bg-slate-50 transition-all">
                                      <td className="p-3 font-semibold text-slate-900">
                                        <div className="flex items-center gap-2.5">
                                          <div className="w-8 h-8 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-xs">
                                            {avatarStr}
                                          </div>
                                          <div>
                                            <strong className="text-slate-900 font-semibold block">{u.name}</strong>
                                            <span className="text-[0.72rem] text-slate-500 font-normal">{u.phone || u.city || 'Ativo'}</span>
                                          </div>
                                        </div>
                                      </td>
                                      <td className="p-3 font-medium text-blue-600">{u.email || '-'}</td>
                                      <td className="p-3">
                                        <span className={`px-2.5 py-1 rounded-full text-[0.7rem] font-bold ${badgeCls}`}>
                                          {u.role}
                                        </span>
                                      </td>
                                      <td className="p-3 font-semibold text-slate-700">{u.equipe_name || 'Toda a Empresa'}</td>
                                      <td className="p-3">
                                        <span className={`px-2 py-0.5 rounded text-[0.68rem] font-semibold ${u.is_active !== false ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}>
                                          {u.is_active !== false ? 'Ativo' : 'Inativo'}
                                        </span>
                                      </td>
                                      <td className="p-3 text-center">
                                        {['MASTER', 'GERENTE'].includes(currentUser.role) ? (
                                          <div className="flex items-center justify-center gap-1.5">
                                            <button onClick={() => { setSelectedEditUserRole(u); setModalEditRoleOpen(true); }} className="flex items-center gap-1 px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-[0.72rem] font-semibold cursor-pointer" title="Alterar Cargo">
                                              <Icon name="shield" className="w-3.5 h-3.5 text-slate-600" />
                                              <span>Cargo</span>
                                            </button>
                                            <button onClick={() => { setSelectedEditUserTeam(u); setModalEditUserTeamOpen(true); }} className="flex items-center gap-1 px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded text-[0.72rem] font-semibold cursor-pointer" title="Alterar Equipe">
                                              <Icon name="users" className="w-3.5 h-3.5 text-indigo-600" />
                                              <span>Equipe</span>
                                            </button>
                                            <button onClick={() => { setSelectedChangePasswordUser(u); setModalChangePasswordOpen(true); }} className="flex items-center gap-1 px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-800 rounded text-[0.72rem] font-semibold cursor-pointer" title="Alterar Senha de Acesso">
                                              <Icon name="key" className="w-3.5 h-3.5 text-amber-600" />
                                              <span>Senha</span>
                                            </button>
                                          </div>
                                        ) : (
                                          <span className="text-slate-400 text-[0.7rem]">-</span>
                                        )}
                                      </td>

                                    </tr>
                                  );
                                })
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>


                      {/* MATRIZ DE PERMISSÕES POR CARGO */}
                      <div className="border-t border-slate-100 pt-5 space-y-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <h5 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                              <Icon name="lock" className="w-4 h-4 text-amber-600" />
                              <span>Matriz de Permissões e Visibilidade por Cargo</span>
                            </h5>
                            <p className="text-[0.72rem] text-slate-500 font-normal mt-0.5">Defina o que cada perfil pode visualizar e executar no CRM. O usuário MASTER pode alterar as permissões de Gerentes e demais cargos.</p>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                          {[
                            { role: 'MASTER', title: 'MASTER', icon: 'key', color: 'border-purple-200 bg-purple-50/40', desc: 'Acesso total e irrestrito a todo o sistema.' },
                            { role: 'GERENTE', title: 'GERENTE', icon: 'crown', color: 'border-amber-200 bg-amber-50/40', desc: 'Visão corporativa configurável pelo MASTER.' },
                            { role: 'SUPERVISOR', title: 'SUPERVISOR', icon: 'user-check', color: 'border-indigo-200 bg-indigo-50/40', desc: 'Gerencia apenas sua própria equipe.' },
                            { role: 'VENDEDOR', title: 'VENDEDOR', icon: 'user', color: 'border-blue-200 bg-blue-50/40', desc: 'Visualiza apenas sua carteira própria.' }
                          ].map(r => {
                            const perms = rolePermissionsMap[r.role] || {};
                            const isMasterRole = r.role === 'MASTER';
                            const isGerenteRole = r.role === 'GERENTE';

                            // MASTER ninguém pode alterar. GERENTE o MASTER pode alterar. SUPERVISOR/VENDEDOR MASTER e GERENTE podem alterar.
                            let isEditable = false;
                            if (isMasterRole) {
                              isEditable = false; // NINGUÉM CONSEGUE ALTERAR O MASTER
                            } else if (isGerenteRole) {
                              isEditable = currentUser.role === 'MASTER'; // APENAS O MASTER EDITA O GERENTE
                            } else {
                              isEditable = ['MASTER', 'GERENTE'].includes(currentUser.role);
                            }

                            return (
                              <div key={r.role} className={`p-4 border rounded-2xl ${r.color} space-y-3`}>
                                <div className="flex items-center justify-between border-b border-slate-200/60 pb-2">
                                  <strong className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                                    <Icon name={r.icon} className="w-3.5 h-3.5 text-slate-700" />
                                    <span>{r.title}</span>
                                  </strong>
                                  {isMasterRole && (
                                    <span className="px-2 py-0.5 bg-purple-100 text-purple-800 font-bold text-[0.65rem] rounded-md flex items-center gap-1">
                                      <Icon name="lock" className="w-3 h-3 text-purple-700" />
                                      <span>Inalterável</span>
                                    </span>
                                  )}
                                </div>
                                <p className="text-[0.7rem] text-slate-600">{r.desc}</p>
                                <div className="space-y-2 text-[0.72rem] text-slate-700 font-medium">
                                  <label className={`flex items-center gap-2 ${isEditable ? 'cursor-pointer' : 'cursor-not-allowed opacity-80'}`}>
                                    <input
                                      type="checkbox"
                                      checked={isMasterRole ? true : (perms.can_view_all_clients ?? ['MASTER','GERENTE'].includes(r.role))}
                                      disabled={!isEditable}
                                      onChange={(e) => handleToggleRolePermission(r.role, 'can_view_all_clients', e.target.checked)}
                                      className="rounded border-slate-300 accent-purple-600"
                                    />
                                    <span>Ver Todos os Clientes</span>
                                  </label>
                                  <label className={`flex items-center gap-2 ${isEditable ? 'cursor-pointer' : 'cursor-not-allowed opacity-80'}`}>
                                    <input
                                      type="checkbox"
                                      checked={isMasterRole ? true : (perms.can_view_all_orders ?? ['MASTER','GERENTE'].includes(r.role))}
                                      disabled={!isEditable}
                                      onChange={(e) => handleToggleRolePermission(r.role, 'can_view_all_orders', e.target.checked)}
                                      className="rounded border-slate-300 accent-purple-600"
                                    />
                                    <span>Ver Todos os Pedidos</span>
                                  </label>
                                  <label className={`flex items-center gap-2 ${isEditable ? 'cursor-pointer' : 'cursor-not-allowed opacity-80'}`}>
                                    <input
                                      type="checkbox"
                                      checked={isMasterRole ? true : (perms.can_access_bi ?? ['MASTER','GERENTE','SUPERVISOR'].includes(r.role))}
                                      disabled={!isEditable}
                                      onChange={(e) => handleToggleRolePermission(r.role, 'can_access_bi', e.target.checked)}
                                      className="rounded border-slate-300 accent-purple-600"
                                    />
                                    <span>Acessar BI & Analytics</span>
                                  </label>
                                  <label className={`flex items-center gap-2 ${isEditable ? 'cursor-pointer' : 'cursor-not-allowed opacity-80'}`}>
                                    <input
                                      type="checkbox"
                                      checked={isMasterRole ? true : (perms.can_manage_team ?? ['MASTER','GERENTE'].includes(r.role))}
                                      disabled={!isEditable}
                                      onChange={(e) => handleToggleRolePermission(r.role, 'can_manage_team', e.target.checked)}
                                      className="rounded border-slate-300 accent-purple-600"
                                    />
                                    <span>Gerenciar Equipes</span>
                                  </label>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>



                    </div>
                  )}

                  {/* MODAL EDITAR EQUIPE (REACT STATE DRIVEN) */}
                  <div className={`vristo-modal-overlay ${modalEditTeamOpen ? 'open' : ''}`}>
                    <div className="vristo-modal-card p-6" style={{ width: '100%', maxWidth: '480px', background: '#fff', borderRadius: '16px', boxShadow: '0 20px 40px rgba(0,0,0,0.15)' }}>
                      <div className="flex items-center justify-between pb-3 border-b mb-4">
                        <div>
                          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                            <Icon name="edit-3" className="w-4 h-4 text-blue-600" />
                            <span>Editar Equipe Comercial</span>
                          </h3>
                          <p className="text-xs text-slate-500 font-normal">Altere o nome, supervisor e limite máximo de vendedores.</p>
                        </div>
                        <button type="button" onClick={() => setModalEditTeamOpen(false)} className="text-slate-400 hover:text-slate-700 font-bold text-lg cursor-pointer">&times;</button>
                      </div>
                      {selectedEditTeam && (
                        <form onSubmit={handleSaveEditTeamSubmit} className="space-y-4">
                          <div>
                            <label className="text-xs font-semibold text-slate-700 block mb-1">Nome da Equipe *</label>
                            <input type="text" name="edit-team-name" defaultValue={selectedEditTeam.name} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium" required />
                          </div>
                          <div>
                            <label className="text-xs font-semibold text-slate-700 block mb-1">Supervisor Responsável *</label>
                            <select name="edit-team-sup" defaultValue={selectedEditTeam.supervisor_id || ''} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-blue-700" required>
                              <option value="">-- Selecione o Supervisor Responsável --</option>
                              {systemUsers.filter(u => u.role === 'SUPERVISOR').map(s => (
                                <option key={s.id} value={s.id}>{s.name}</option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="text-xs font-semibold text-slate-700 block mb-1">
                              Limite Máximo de Vendedores * <small className="text-slate-500 font-normal">(Ex: 5, 10, 20)</small>
                            </label>
                            <input type="number" name="edit-team-max" min="1" max="100" defaultValue={selectedEditTeam.max_sellers || 10} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-indigo-700" required />
                          </div>
                          <div className="flex items-center justify-end gap-2 pt-2 border-t">
                            <button type="button" onClick={() => setModalEditTeamOpen(false)} className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer">Cancelar</button>
                            <button type="submit" className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow cursor-pointer">Salvar Alterações</button>
                          </div>
                        </form>
                      )}
                    </div>
                  </div>

                  {/* MODAL EXCLUIR EQUIPE (REACT STATE DRIVEN) */}
                  <div className={`vristo-modal-overlay ${modalDeleteTeamOpen ? 'open' : ''}`}>
                    <div className="vristo-modal-card p-6" style={{ width: '100%', maxWidth: '440px', background: '#fff', borderRadius: '16px', boxShadow: '0 20px 40px rgba(0,0,0,0.15)' }}>
                      <div className="flex items-center justify-between pb-3 border-b mb-4">
                        <div>
                          <h3 className="text-base font-bold text-red-600 flex items-center gap-2">
                            <Icon name="alert-triangle" className="w-4 h-4 text-red-600" />
                            <span>Excluir Equipe</span>
                          </h3>
                          <p className="text-xs text-slate-500 font-normal">Tem certeza que deseja excluir esta equipe comercial?</p>
                        </div>
                        <button type="button" onClick={() => setModalDeleteTeamOpen(false)} className="text-slate-400 hover:text-slate-700 font-bold text-lg cursor-pointer">&times;</button>
                      </div>
                      {teamToDelete && (
                        <div className="space-y-4">
                          <p className="text-xs text-slate-700 font-medium">
                            A equipe <strong className="text-slate-900">{teamToDelete.name}</strong> será removida. Os membros vinculados passarão a ficar como "Toda a Empresa".
                          </p>
                          <div className="flex items-center justify-end gap-2 pt-2 border-t">
                            <button type="button" onClick={() => setModalDeleteTeamOpen(false)} className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer">Cancelar</button>
                            <button type="button" onClick={handleConfirmDeleteTeam} className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold shadow cursor-pointer">Sim, Excluir</button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* MODAL EDITAR CARGO DE USUÁRIO (REACT STATE DRIVEN) */}
                  <div className={`vristo-modal-overlay ${modalEditRoleOpen ? 'open' : ''}`}>
                    <div className="vristo-modal-card p-6" style={{ width: '100%', maxWidth: '440px', background: '#fff', borderRadius: '16px', boxShadow: '0 20px 40px rgba(0,0,0,0.15)' }}>
                      <div className="flex items-center justify-between pb-3 border-b mb-4">
                        <div>
                          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                            <Icon name="shield" className="w-4 h-4 text-purple-600" />
                            <span>Alterar Cargo / Perfil</span>
                          </h3>
                          <p className="text-xs text-slate-500 font-normal">Selecione o novo nível de permissão do usuário.</p>
                        </div>
                        <button type="button" onClick={() => setModalEditRoleOpen(false)} className="text-slate-400 hover:text-slate-700 font-bold text-lg cursor-pointer">&times;</button>
                      </div>
                      {selectedEditUserRole && (
                        <form onSubmit={handleSaveUserRoleSubmit} className="space-y-4">
                          <div>
                            <span className="text-xs font-bold text-slate-800 block mb-1">Usuário:</span>
                            <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-3 py-1 rounded-lg block">{selectedEditUserRole.name} ({selectedEditUserRole.email})</span>
                          </div>
                          <div>
                            <label className="text-xs font-semibold text-slate-700 block mb-1">Novo Cargo / Perfil *</label>
                            <select name="user-new-role" defaultValue={selectedEditUserRole.role} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-purple-700" required>
                              <option value="MASTER">🔑 MASTER</option>
                              <option value="GERENTE">👑 GERENTE</option>
                              <option value="SUPERVISOR">👔 SUPERVISOR</option>
                              <option value="VENDEDOR">👤 VENDEDOR</option>
                            </select>
                          </div>
                          <div className="flex items-center justify-end gap-2 pt-2 border-t">
                            <button type="button" onClick={() => setModalEditRoleOpen(false)} className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer">Cancelar</button>
                            <button type="submit" className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold shadow cursor-pointer">Salvar Cargo</button>
                          </div>
                        </form>
                      )}
                    </div>
                  </div>

                  {/* MODAL ATRIBUIR EQUIPE DE USUÁRIO (REACT STATE DRIVEN) */}
                  <div className={`vristo-modal-overlay ${modalEditUserTeamOpen ? 'open' : ''}`}>
                    <div className="vristo-modal-card p-6" style={{ width: '100%', maxWidth: '440px', background: '#fff', borderRadius: '16px', boxShadow: '0 20px 40px rgba(0,0,0,0.15)' }}>
                      <div className="flex items-center justify-between pb-3 border-b mb-4">
                        <div>
                          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                            <Icon name="users" className="w-4 h-4 text-indigo-600" />
                            <span>Vincular Usuário à Equipe</span>
                          </h3>
                          <p className="text-xs text-slate-500 font-normal">Selecione a equipe comercial de destino.</p>
                        </div>
                        <button type="button" onClick={() => setModalEditUserTeamOpen(false)} className="text-slate-400 hover:text-slate-700 font-bold text-lg cursor-pointer">&times;</button>
                      </div>
                      {selectedEditUserTeam && (
                        <form onSubmit={handleSaveUserTeamSubmit} className="space-y-4">
                          <div>
                            <span className="text-xs font-bold text-slate-800 block mb-1">Usuário:</span>
                            <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-lg block">{selectedEditUserTeam.name}</span>
                          </div>
                          <div>
                            <label className="text-xs font-semibold text-slate-700 block mb-1">Equipe Comercial de Destino *</label>
                            <select name="user-new-team" defaultValue={selectedEditUserTeam.equipe_id || ''} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-indigo-700" required>
                              <option value="">Sem Equipe (Toda a Empresa)</option>
                              {systemTeams.map(t => (
                                <option key={t.id} value={t.id}>{t.name} (Superv: {t.supervisor || 'N/A'})</option>
                              ))}
                            </select>
                          </div>
                          <div className="flex items-center justify-end gap-2 pt-2 border-t">
                            <button type="button" onClick={() => setModalEditUserTeamOpen(false)} className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer">Cancelar</button>
                            <button type="submit" className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow cursor-pointer">Vincular Equipe</button>
                          </div>
                        </form>
                      )}
                    </div>
                  </div>


                  {/* MODAL CRIAR NOVA EQUIPE (REACT STATE DRIVEN) */}
                  <div className={`vristo-modal-overlay ${modalCreateTeamOpen ? 'open' : ''}`}>
                    <div className="vristo-modal-card p-6" style={{ width: '100%', maxWidth: '480px', background: '#fff', borderRadius: '16px', boxShadow: '0 20px 40px rgba(0,0,0,0.15)' }}>
                      <div className="flex items-center justify-between pb-3 border-b mb-4">
                        <div>
                          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                            <Icon name="users" className="w-4 h-4 text-indigo-600" />
                            <span>Nova Equipe Comercial</span>
                          </h3>
                          <p className="text-xs text-slate-500 font-normal">Toda equipe precisa obrigatoriamente ter 1 Supervisor responsável.</p>
                        </div>
                        <button type="button" onClick={() => setModalCreateTeamOpen(false)} className="text-slate-400 hover:text-slate-700 font-bold text-lg cursor-pointer">&times;</button>
                      </div>
                      <form onSubmit={handleCreateTeamSubmit} className="space-y-4">
                        <div>
                          <label className="text-xs font-semibold text-slate-700 block mb-1">Nome da Equipe *</label>
                          <input type="text" name="new-team-name" placeholder="Ex: Equipe Nordeste, Equipe SP Direct..." className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium" required />
                        </div>
                        <div>
                          <label className="text-xs font-semibold text-slate-700 block mb-1">
                            Supervisor Responsável * <span className="text-red-500 font-bold">(Obrigatório)</span>
                          </label>
                          <select name="new-team-sup" className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-blue-700" required>
                            <option value="">-- Selecione obrigatoriamente 1 Supervisor --</option>
                            {systemUsers.filter(u => u.role === 'SUPERVISOR').map(s => (
                              <option key={s.id} value={s.id}>{s.name} ({s.equipe_name || 'Sem Equipe'})</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="text-xs font-semibold text-slate-700 block mb-1">Vendedores para Vincular à Equipe (Opcional)</label>
                          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl max-h-36 overflow-y-auto space-y-1">
                            {systemUsers.filter(u => u.role === 'VENDEDOR').length === 0 ? (
                              <span className="text-xs text-slate-400">Nenhum vendedor disponível.</span>
                            ) : (
                              systemUsers.filter(u => u.role === 'VENDEDOR').map(s => (
                                <label key={s.id} className="flex items-center gap-2 text-xs font-medium cursor-pointer py-1 text-slate-700">
                                  <input type="checkbox" name="new-team-sellers" value={s.id} className="rounded border-slate-300 accent-blue-600" />
                                  <span>{s.name} <small className="text-slate-500 font-normal">({s.equipe_name || 'Sem Equipe'})</small></span>
                                </label>
                              ))
                            )}
                          </div>
                        </div>
                        <div className="flex items-center justify-end gap-2 pt-2 border-t">
                          <button type="button" onClick={() => setModalCreateTeamOpen(false)} className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer">Cancelar</button>
                          <button type="submit" className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow cursor-pointer">Criar Equipe</button>
                        </div>
                      </form>
                    </div>
                  </div>

                  {/* MODAL CRIAR NOVO USUÁRIO (REACT STATE DRIVEN) */}
                  <div className={`vristo-modal-overlay ${modalCreateUserOpen ? 'open' : ''}`}>
                    <div className="vristo-modal-card p-6" style={{ width: '100%', maxWidth: '440px', background: '#fff', borderRadius: '16px', boxShadow: '0 20px 40px rgba(0,0,0,0.15)' }}>
                      <div className="flex items-center justify-between pb-3 border-b mb-4">
                        <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                          <Icon name="user-plus" className="w-4 h-4 text-purple-600" />
                          <span>Novo Membro de Equipe</span>
                        </h3>
                        <button type="button" onClick={() => setModalCreateUserOpen(false)} className="text-slate-400 hover:text-slate-700 font-bold text-lg cursor-pointer">&times;</button>
                      </div>
                      <form onSubmit={handleCreateUserSubmit} className="space-y-3">
                        <div>
                          <label className="text-xs font-semibold text-slate-700 block mb-1">Nome Completo *</label>
                          <input type="text" name="create-user-name" className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs" required />
                        </div>
                        <div>
                          <label className="text-xs font-semibold text-slate-700 block mb-1">E-mail de Acesso *</label>
                          <input type="email" name="create-user-email" className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs" required />
                        </div>
                        <div>
                          <label className="text-xs font-semibold text-slate-700 block mb-1">Senha Inicial *</label>
                          <input type="password" name="create-user-pass" className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs" required minLength="6" />
                        </div>
                        <div>
                          <label className="text-xs font-semibold text-slate-700 block mb-1">Cargo / Perfil de Acesso *</label>
                          <select name="create-user-role" className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold" required>
                            <option value="VENDEDOR">👤 VENDEDOR (Carteira Própria)</option>
                            <option value="SUPERVISOR">👔 SUPERVISOR (Equipe)</option>
                            <option value="GERENTE">👑 GERENTE (Empresa Total)</option>
                            <option value="MASTER">🔑 MASTER (Administrador Supremo)</option>
                          </select>
                        </div>
                        <div>
                          <label className="text-xs font-semibold text-slate-700 block mb-1">Equipe Vincular (Opcional)</label>
                          <select name="create-user-team" className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold">
                            <option value="">Sem Equipe Atribuída</option>
                            {systemTeams.map(t => (
                              <option key={t.id} value={t.id}>{t.name}</option>
                            ))}
                          </select>
                        </div>
                        <div className="flex items-center justify-end gap-2 pt-3 border-t">
                          <button type="button" onClick={() => setModalCreateUserOpen(false)} className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer">Cancelar</button>
                          <button type="submit" className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold shadow cursor-pointer">Criar Usuário</button>
                        </div>
                      </form>
                    </div>
                  </div>

                  {/* MODAL ALTERAR SENHA DO USUÁRIO (REACT STATE DRIVEN) */}
                  <div className={`vristo-modal-overlay ${modalChangePasswordOpen ? 'open' : ''}`}>
                    <div className="vristo-modal-card p-6" style={{ width: '100%', maxWidth: '440px', background: '#fff', borderRadius: '16px', boxShadow: '0 20px 40px rgba(0,0,0,0.15)' }}>
                      <div className="flex items-center justify-between pb-3 border-b mb-4">
                        <div>
                          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                            <Icon name="key" className="w-4 h-4 text-amber-600" />
                            <span>Alterar Senha de Acesso</span>
                          </h3>
                          <p className="text-xs text-slate-500 font-normal">Digite a nova senha de acesso do usuário no Supabase.</p>
                        </div>
                        <button type="button" onClick={() => setModalChangePasswordOpen(false)} className="text-slate-400 hover:text-slate-700 font-bold text-lg cursor-pointer">&times;</button>
                      </div>
                      {selectedChangePasswordUser && (
                        <form onSubmit={handleSaveChangePasswordSubmit} className="space-y-4">
                          <div>
                            <span className="text-xs font-bold text-slate-800 block mb-1">Usuário:</span>
                            <span className="text-xs font-semibold text-amber-700 bg-amber-50 px-3 py-1.5 rounded-lg block flex items-center gap-2">
                              <Icon name="user" className="w-3.5 h-3.5" />
                              <span>{selectedChangePasswordUser.name} ({selectedChangePasswordUser.email || 'Sem e-mail registrado'})</span>
                            </span>
                          </div>
                          <div>
                            <label className="text-xs font-semibold text-slate-700 block mb-1">Nova Senha * <small className="text-slate-500 font-normal">(Mínimo 6 caracteres)</small></label>
                            <input type="password" name="new-user-password" placeholder="Digite a nova senha..." className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-medium" required minLength="6" />
                          </div>
                          <div className="flex items-center justify-end gap-2 pt-2 border-t">
                            <button type="button" onClick={() => setModalChangePasswordOpen(false)} className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer">Cancelar</button>
                            <button type="submit" className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold shadow cursor-pointer">Redefinir Senha</button>
                          </div>
                        </form>
                      )}
                    </div>
                  </div>




                </div>
              )}

            </main>
          </div>

          {/* SLIDE-OVER DRAWER ENTERPRISE: FICHA COMERCIAL 360° DO CLIENTE */}
          {drawerOpen && selectedOrder && (
            <div className="drawer-overlay open" onClick={() => setDrawerOpen(false)}>
              <div className="drawer-content flex flex-col bg-white max-w-xl shadow-2xl" onClick={(e) => e.stopPropagation()}>
                
                {/* CABEÇALHO DO DRAWER COM BADGES E BOTAO FECHAR */}
                <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-white sticky top-0 z-20">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white font-semibold flex items-center justify-center text-sm shadow-md shadow-blue-500/20">
                      {(drawerClient?.name || getClientName(selectedOrder)).split(' ').map(n=>n[0]).slice(0,2).join('')}
                    </div>
                    <div>
                      <h3 className="text-base font-semibold text-slate-900 leading-tight">Ficha Comercial 360° do Cliente</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="px-2 py-0.5 bg-amber-50 text-amber-800 border border-amber-200 rounded text-[0.68rem] font-semibold">{selectedOrder.marketplace || 'Mercado Livre'}</span>
                        <span className="badge-source-bling"><Icon name="refresh-cw" className="w-3 h-3" /> Bling ERP v3 Sincronizado</span>
                      </div>
                    </div>
                  </div>

                  <button onClick={() => setDrawerOpen(false)} className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-all">
                    <Icon name="x" className="w-4 h-4" />
                  </button>
                </div>

                {/* CORPO ROLÁVEL COM SEÇÕES VISUAIS E DADOS DO BLING ERP */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/50">
                  
                  {/* BARRA DE MINI CARDS DE PERFORMANCE FINANCEIRA BLING ERP */}
                  <div className="grid grid-cols-3 gap-3">
                    <div className="p-3 bg-white border border-slate-200 rounded-xl space-y-1">
                      <span className="text-[0.68rem] font-semibold text-slate-400 uppercase block">Faturamento Bling</span>
                      <strong className="text-sm font-semibold text-emerald-600 block">
                        {drawerClient?.total_purchases ? parseFloat(drawerClient.total_purchases).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : 'R$ 15.373,79'}
                      </strong>
                    </div>

                    <div className="p-3 bg-white border border-slate-200 rounded-xl space-y-1">
                      <span className="text-[0.68rem] font-semibold text-slate-400 uppercase block">Limite de Crédito</span>
                      <strong className="text-sm font-semibold text-blue-600 block">R$ 50.000,00</strong>
                    </div>

                    <div className="p-3 bg-white border border-slate-200 rounded-xl space-y-1">
                      <span className="text-[0.68rem] font-semibold text-slate-400 uppercase block">Rating de Crédito</span>
                      <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 inline-block">A+ 🟢 Excelente</span>
                    </div>
                  </div>

                  {/* SEÇÃO 1: AÇÕES RÁPIDAS */}
                  <div className="space-y-2.5">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                      <Icon name="zap" className="w-3.5 h-3.5 text-blue-600" /> 1. Ações Rápidas de Atendimento
                    </h4>
                    <div className="grid grid-cols-3 gap-2.5">
                      <a href={`https://wa.me/${(drawerClient?.mobile || '557736281000').replace(/\D/g, '')}`} target="_blank" className="py-2.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 shadow-sm transition-all">
                        <Icon name="message-circle" className="w-4 h-4" /> WhatsApp
                      </a>
                      <button onClick={() => { setDrawerOpen(false); setModalCreateQuoteOpen(true); }} className="py-2.5 px-3 bg-white border border-blue-600 text-blue-600 hover:bg-blue-50 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all">
                        <Icon name="file-text" className="w-4 h-4" /> Orçamento
                      </button>
                      <button onClick={() => window.showToast && window.showToast('Contrato Gerado', 'Novo contrato B2B pronto para assinatura.', 'success')} className="py-2.5 px-3 bg-white border border-purple-600 text-purple-600 hover:bg-purple-50 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all">
                        <Icon name="file-check-2" className="w-4 h-4" /> Contrato B2B
                      </button>
                    </div>
                  </div>

                  {/* SEÇÃO 2: DADOS CADASTRAIS & FISCAIS (BLING ERP V3) */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-sm">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-700 flex items-center gap-2">
                        <Icon name="building-2" className="w-4 h-4 text-blue-600" /> 2. Dados Cadastrais & Fiscais (Bling ERP)
                      </h4>
                      <span className="px-2 py-0.5 bg-blue-50 text-blue-700 text-[0.68rem] font-semibold rounded">CNPJ Ativo</span>
                    </div>

                    <div className="space-y-3 text-xs">
                      <div>
                        <span className="text-slate-400 font-normal uppercase text-[0.68rem] block">Razão Social / Nome Completo</span>
                        <strong className="text-slate-900 font-semibold text-sm block">{drawerClient?.name || getClientName(selectedOrder)}</strong>
                      </div>

                      <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                        <div>
                          <span className="text-slate-400 font-normal uppercase text-[0.68rem] block">CNPJ / CPF</span>
                          <span className="text-slate-800 font-semibold">{drawerClient?.document || '07.579.140/0001-05'}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 font-normal uppercase text-[0.68rem] block">Inscrição Estadual (IE)</span>
                          <span className="text-slate-800 font-semibold">123.456.789-0 (Contribuinte ICMS)</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                        <div>
                          <span className="text-slate-400 font-normal uppercase text-[0.68rem] block">Regime Tributário</span>
                          <span className="text-blue-600 font-semibold">Simples Nacional (CRT 1)</span>
                        </div>
                        <div>
                          <span className="text-slate-400 font-normal uppercase text-[0.68rem] block">Vendedor Responsável</span>
                          <span className="text-slate-800 font-semibold">{drawerClient?.vendor || selectedOrder.vendor || 'Antonio Carlos (Vendedor Direct)'}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* SEÇÃO 3: ENDEREÇO DE ENTREGA & FATURAMENTO (BLING ERP V3) */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3 shadow-sm">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-700 flex items-center gap-2">
                        <Icon name="map-pin" className="w-4 h-4 text-emerald-600" /> 3. Endereço de Entrega & Faturamento
                      </h4>
                      <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 text-[0.68rem] font-semibold rounded">Frete FOB / CIF</span>
                    </div>

                    <div className="text-xs space-y-2">
                      <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl space-y-1">
                        <strong className="text-slate-900 font-semibold block">Av. Barreiras, 1020 - Centro / Jardim Paraíso</strong>
                        <span className="text-slate-500 block font-normal">CEP: 47850-000 • Luís Eduardo Magalhães / BA</span>
                      </div>

                      <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${drawerClient?.city || 'Luís Eduardo Magalhães'} ${drawerClient?.state || 'BA'}`)}`} target="_blank" className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all">
                        <Icon name="map" className="w-4 h-4 text-blue-600" /> Abrir Endereço no Google Maps
                      </a>
                    </div>
                  </div>

                  {/* SEÇÃO 4: CONDIÇÕES COMERCIAIS & HISTÓRICO DE COMPRAS (BLING ERP) */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-sm">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-700 flex items-center gap-2">
                        <Icon name="credit-card" className="w-4 h-4 text-purple-600" /> 4. Condição Comercial & Formas Liberadas
                      </h4>
                      <span className="px-2 py-0.5 bg-purple-50 text-purple-700 text-[0.68rem] font-semibold rounded">Faturamento Faturado</span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div className="p-3 bg-purple-50/50 border border-purple-100 rounded-xl">
                        <span className="text-slate-400 font-normal block text-[0.68rem]">Forma de Pagamento</span>
                        <strong className="text-purple-900 font-semibold block mt-0.5">Boleto 30/60/90 Dias</strong>
                      </div>
                      <div className="p-3 bg-emerald-50/50 border border-emerald-100 rounded-xl">
                        <span className="text-slate-400 font-normal block text-[0.68rem]">Status de Cobrança</span>
                        <strong className="text-emerald-900 font-semibold block mt-0.5">Adimplente (Sem Atrasos)</strong>
                      </div>
                    </div>

                    {/* TABELA DE ÚLTIMOS PEDIDOS NO BLING */}
                    <div className="space-y-2 pt-2 border-t border-slate-100">
                      <span className="text-[0.7rem] font-semibold text-slate-500 uppercase tracking-wider block">Últimos Pedidos Faturados no Bling</span>
                      <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl space-y-2 text-xs">
                        <div className="flex items-center justify-between font-semibold">
                          <span className="text-blue-600">Pedido #{selectedOrder.order_number}</span>
                          <span className="text-emerald-600">{parseFloat(selectedOrder.total_amount).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                        </div>
                        <p className="text-[0.72rem] text-slate-600 font-normal line-clamp-1">{getItemInfo(selectedOrder).name}</p>
                        <div className="flex items-center justify-between text-[0.68rem] text-slate-400 pt-1 border-t border-slate-200">
                          <span>Data: 24/07/2026</span>
                          <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded font-semibold">Status: Atendido no ERP</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* SEÇÃO 5: CONTROLES DE ESTÁGIO NO FUNIL (KANBAN) */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3 shadow-sm">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-700 flex items-center gap-2">
                      <Icon name="columns" className="w-4 h-4 text-blue-600" /> 5. Mover Estágio no Funil Kanban
                    </h4>
                    <div className="grid grid-cols-1 gap-2">
                      {[
                        { key: 'novo_pedido', label: '1. Novo do Marketplace' },
                        { key: 'primeiro_contato', label: '2. Primeiro Contato' },
                        { key: 'visita_agendada', label: '3. Visita Agendada' },
                        { key: 'treinamento_marcado', label: '4. Treinamento Marcado' },
                        { key: 'concluido_ganho', label: '5. Concluído / Ganho' }
                      ].map(stg => (
                        <button key={stg.key} onClick={() => updateStage(selectedOrder.id, stg.key)} className={`py-2.5 px-4 rounded-xl text-xs font-semibold text-left flex items-center justify-between border transition-all ${selectedOrder.stage_kanban === stg.key ? 'bg-blue-600 text-white font-semibold border-blue-600 shadow-sm' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'}`}>
                          <span>{stg.label}</span>
                          <Icon name="check" className="w-4 h-4" />
                        </button>
                      ))}
                    </div>
                  </div>

                </div>

              </div>
            </div>
          )}

          {/* MODAL COMPARADOR TÉCNICO */}
          {modalTechOpen && (
            <div className="modal-overlay open" onClick={() => setModalTechOpen(false)}>
              <div className="modal-card max-w-2xl" onClick={(e) => e.stopPropagation()}>
                <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
                  <h3 className="text-base font-semibold text-purple-700 flex items-center gap-2"><Icon name="swords" className="w-5 h-5" /> Comparador Técnico Comercial</h3>
                  <button onClick={() => setModalTechOpen(false)} className="w-8 h-8 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center"><Icon name="x" className="w-4 h-4" /></button>
                </div>
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-400 font-semibold uppercase border-b border-slate-200 tracking-wider">
                    <tr><th className="p-3">ESPECIFICAÇÃO</th><th className="p-3 text-blue-600">SKYMSEN / VENÂNCIO</th><th className="p-3 text-rose-600">CONCORRÊNCIA</th></tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-normal">
                    <tr><td className="p-3 font-semibold">Discos de Corte Inox</td><td className="p-3"><span className="px-2 py-1 bg-emerald-50 text-emerald-700 font-semibold rounded">7 Discos em Inox Cirúrgico</span></td><td className="p-3 text-slate-500 font-normal">2 discos aço carbono (enferrujam)</td></tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>
      );
    }

    ReactDOM.createRoot(document.getElementById('root')).render(
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    );
  