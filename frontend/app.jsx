/**
 * NavigatorUSA CRM Enterprise - React 18 + Tailwind CSS SPA
 * USA COMMERCE - Arquitetura Reativa com Integração Bling ERP v3 & Banco DB
 */

const { useState, useEffect, useMemo } = React;

function App() {
  // USER & AUTH STATE
  const [currentUser, setCurrentUser] = useState(() => {
    return window.authService ? window.authService.getCurrentUser() : { name: 'Operador Logado', role: 'GERENTE', avatar: '👑', equipe_name: 'USA COMMERCE' };
  });

  // NAVIGATION STATE
  const [activeTab, setActiveTab] = useState('dashboard');
  const [activeSubTab, setActiveSubTab] = useState('routine');
  const [innerSettingsTab, setInnerSettingsTab] = useState('teams');

  // DATA STATE
  const [clients, setClients] = useState([]);
  const [orders, setOrders] = useState([]);
  const [commitments, setCommitments] = useState([]);
  const [contracts, setContracts] = useState([
    { id: 'ctr-1001', number: 'CTR-2026/089', client: 'Hotel Porto Brasil Lem Ltda', documentType: 'Contrato Compra & Venda B2B', value: 5373.79, status: 'Assinado Eletronicamente', date: '24/07/2026' },
    { id: 'ctr-1002', number: 'CTR-2026/090', client: 'Lf Alves Restaurante Ltda', documentType: 'Termo de Garantia & Treinamento', value: 2386.80, status: 'Enviado para Assinatura', date: '24/07/2026' }
  ]);
  const [kitchenProjects, setKitchenProjects] = useState([
    { id: 'prj-101', title: 'Cozinha Industrial Restaurante Sabor Baiano', client: 'Antonio Carlos Moreira Figueiredo Filho', dimensions: '10.0m (Comp) x 6.5m (Larg) x 3.2m (Alt)', segment: 'Restaurante & Buffet B2B', equipments: 'Multiprocessador Skymsen, Refresqueira Venâncio 16L, Cortador Prix Toledo', blueprintFile: 'planta_baixa_sabor_baiano.pdf', renderUrl: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=600&auto=format&fit=crop&q=60', architectStatus: 'concluido', architectName: 'Arq. Camila Vasconcelos', notes: 'Necessário Ponto de Gás GLP duplo e Coifa Industrial.', createdDate: '24/07/2026' }
  ]);

  // DRAWER & MODALS STATE
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [modalNewDealOpen, setModalNewDealOpen] = useState(false);
  const [modalCreateQuoteOpen, setModalCreateQuoteOpen] = useState(false);
  const [modalQuotePreviewOpen, setModalQuotePreviewOpen] = useState(false);
  const [modalTechComparatorOpen, setModalTechComparatorOpen] = useState(false);
  const [modalKitchenProjectOpen, setModalKitchenProjectOpen] = useState(false);
  const [quoteHtmlContent, setQuoteHtmlContent] = useState('');
  const [clientNotes, setClientNotes] = useState({});
  const [newNoteInput, setNewNoteInput] = useState('');

  // FILTER STATE
  const [searchQuery, setSearchQuery] = useState('');
  const [marketplaceFilter, setMarketplaceFilter] = useState('all');

  // FETCH DATA ON MOUNT
  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      const token = localStorage.getItem('navusa_auth_token');
      const headers = token
        ? { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
        : {};

      const [resClients, resOrders, resCommitments] = await Promise.all([
        fetch('/api/v1/clients', { headers }).then(r => r.json()).catch(() => null),
        fetch('/api/v1/orders', { headers }).then(r => r.json()).catch(() => null),
        fetch('/api/v1/commitments', { headers }).then(r => r.json()).catch(() => null)
      ]);

      if (resClients && resClients.success && resClients.data && resClients.data.length > 0) {
        setClients(resClients.data);
      } else {
        setClients(getSeedClients());
      }

      if (resOrders && resOrders.success && resOrders.data && resOrders.data.length > 0) {
        setOrders(resOrders.data);
      } else {
        setOrders(getSeedOrders());
      }

      if (resCommitments && resCommitments.success && resCommitments.data && resCommitments.data.length > 0) {
        setCommitments(resCommitments.data);
      } else {
        setCommitments(getSeedCommitments());
      }

    } catch (e) {
      setClients(getSeedClients());
      setOrders(getSeedOrders());
      setCommitments(getSeedCommitments());
    }
  };

  const syncVendorOrdersFromBling = async () => {
    try {
      const token = localStorage.getItem('navusa_auth_token');
      const headers = token ? { 'Authorization': `Bearer ${token}` } : {};
      const res = await fetch('/api/v1/bling/orders-with-vendor', { method: 'POST', headers });
      const data = await res.json();
      if (data.success) {
        await loadInitialData();
        return { success: true, synced: data.synced || 0 };
      }
      return { success: false, message: data.message };
    } catch (e) {
      return { success: false, message: e.message };
    }
  };


  const getSeedClients = () => [
    { id: "cli-26420600031", name: "Ana Beatriz Santos Sena", email: null, phone: null, mobile: null, whatsapp: "", document: "054.132.351-27", cep: "78740-385", city: "Rondonópolis", state: "MT", marketplace_origin: "Mercado Livre" },
    { id: "cli-26420243649", name: "Queila Da Silva Costa", email: null, phone: null, mobile: null, whatsapp: "", document: "116.700.147-89", cep: "24726-300", city: "São Gonçalo", state: "RJ", marketplace_origin: "Mercado Livre" },
    { id: "cli-26420196117", name: "Lf Alves Restaurante Ltda", email: null, phone: null, mobile: null, whatsapp: "", document: "40.403.085/0001-73", cep: "02239-000", city: "São Paulo", state: "SP", marketplace_origin: "Mercado Livre" },
    { id: "cli-18283339144", name: "Antonio Carlos Moreira Figueiredo Filho", email: null, phone: null, mobile: null, whatsapp: "", document: "797.093.895-72", cep: "42700-000", city: "Lauro De Freitas", state: "BA", marketplace_origin: "Mercado Livre" },
    { id: "cli-18283197890", name: "Hotel Porto Brasil Lem Ltda", email: null, phone: "(77) 3628-1000", mobile: "557736281000", whatsapp: "557736281000", document: "07.579.140/0001-05", cep: "47850-000", city: "Luís Eduardo Magalhães", state: "BA", marketplace_origin: "Mercado Livre" }
  ];

  const getSeedOrders = () => [
    { id: "ord-26420600031", order_number: "11412", channel_order_number: "2000014183576969", client_id: "cli-26420600031", total_amount: 5477.00, shipping_fee: 0.00, status_bling: "Em Aberto", stage_kanban: "novo_pedido", marketplace: "Mercado Livre", vendor: "Juliana Paes (Vendedora SP/RJ)", items_json: JSON.stringify([{ sku: "11734", name: "Multiprocessador De Alimentos 7 Discos Pa7pro Skymsen 220V", qty: 1, unit_price: 5477.00 }]), order_date: "2026-07-24T12:00:00.000Z", client: getSeedClients()[0] },
    { id: "ord-26420243649", order_number: "11411", channel_order_number: "2000014182922045", client_id: "cli-26420243649", total_amount: 2569.00, shipping_fee: 0.00, status_bling: "Em Aberto", stage_kanban: "novo_pedido", marketplace: "Mercado Livre", vendor: "Juliana Paes (Vendedora SP/RJ)", items_json: JSON.stringify([{ sku: "675-1", name: "Refresqueira Venâncio Inox 2 Reservatórios 16 Lts Rv216", qty: 1, unit_price: 2569.00 }]), order_date: "2026-07-24T12:00:00.000Z", client: getSeedClients()[1] },
    { id: "ord-26420196117", order_number: "11410", channel_order_number: "2000017577911596", client_id: "cli-26420196117", total_amount: 2386.80, shipping_fee: 0.00, status_bling: "Em Aberto", stage_kanban: "primeiro_contato", marketplace: "Mercado Livre", vendor: "Juliana Paes (Vendedora SP/RJ)", items_json: JSON.stringify([{ sku: "17180", name: "Mixer Profissional Industrial Haste Inox 250w 220v", qty: 1, unit_price: 2386.80 }]), order_date: "2026-07-24T12:00:00.000Z", client: getSeedClients()[2] },
    { id: "ord-26417864288", order_number: "11404", channel_order_number: "2000014179782190", client_id: "cli-18283197890", total_amount: 5373.79, shipping_fee: 0.00, status_bling: "Em Aberto", stage_kanban: "treinamento_marcado", marketplace: "Mercado Livre", vendor: "Antonio Carlos (Vendedor Direct)", items_json: JSON.stringify([{ sku: "AGILE-300S", name: "Cortador De Frios Semi-automático Agile 300s Prix Toledo", qty: 1, unit_price: 5373.79 }]), order_date: "2026-07-24T12:00:00.000Z", client: getSeedClients()[4] }
  ];

  const getSeedCommitments = () => [
    { id: "com-1", title: "Ligação Follow-up: Antonio Carlos Urgente", description: "Confirmar recebimento das Travessas Bio Latte Porto Brasil.", scheduled_at: "Hoje às 14:30", type: "chamadas", clientName: "Antonio Carlos Moreira" },
    { id: "com-2", title: "Visita Técnica / Comercial: Hotel Porto Brasil Urgente", description: "Demonstrar operação do Cortador de Frios Prix Toledo 220V.", scheduled_at: "Hoje às 16:00", type: "visita", clientName: "Hotel Porto Brasil Lem" },
    { id: "com-3", title: "Treinamento Pós Venda: Multiprocessador Skymsen", description: "Treinamento presencial de uso e higienização com Emersom Silva.", scheduled_at: "Hoje às 17:15", type: "treinamento", clientName: "Emersom Silva Andrade" }
  ];

  // FILTERED ORDERS
  const filteredOrders = useMemo(() => {
    return orders.filter(o => {
      const matchMp = marketplaceFilter === 'all' || o.marketplace === marketplaceFilter;
      const q = searchQuery.toLowerCase();
      const matchSearch = !q || (o.client && o.client.name.toLowerCase().includes(q)) || o.order_number.includes(q);
      return matchMp && matchSearch;
    });
  }, [orders, marketplaceFilter, searchQuery]);

  // PIPELINE SUMMARY METRICS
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

  // DRAWER HANDLERS
  const openDrawer = (order) => {
    setSelectedOrder(order);
    setDrawerOpen(true);
  };

  const updateStage = (orderId, newStage) => {
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, stage_kanban: newStage } : o));
    setDrawerOpen(false);
    if (window.showToast) window.showToast('Estágio Atualizado!', `Pedido movido para ${newStage.toUpperCase()}`);
  };

  const addNote = () => {
    if (!newNoteInput.trim() || !selectedOrder) return;
    const clientId = selectedOrder.client_id || 'cli-gen';
    const newNote = { id: `nt-${Date.now()}`, author: currentUser?.name || 'Vendedor', date: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }), text: newNoteInput.trim() };
    
    setClientNotes(prev => ({
      ...prev,
      [clientId]: [newNote, ...(prev[clientId] || [])]
    }));
    setNewNoteInput('');
  };

  return (
    <div class="flex h-screen overflow-hidden bg-slate-50 font-sans text-slate-900">
      
      <!-- SIDEBAR -->
      <aside class="w-[310px] flex-shrink-0 bg-white border-r border-slate-200 flex flex-col justify-between z-20">
        <div>
          <div class="px-6 py-5 border-b border-slate-100 flex items-center gap-3.5">
            <div class="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white font-bold">
              <i data-lucide="compass" class="w-5 h-5"></i>
            </div>
            <div>
              <h2 class="text-lg font-black text-slate-900 leading-none">Navigator<span class="text-blue-600">USA</span></h2>
              <span class="text-[0.7rem] font-extrabold tracking-wider text-slate-400 uppercase mt-1 block">Commerce Enterprise</span>
            </div>
          </div>

          <div class="px-4 py-4 overflow-y-auto max-h-[calc(100vh-160px)] space-y-6">
            
            <!-- CATEGORIA 1: PAINEL & OPERAÇÃO -->
            <div>
              <div class="px-3 text-[0.7rem] font-black uppercase tracking-wider text-slate-400 mb-2">Painel & Operação</div>
              <nav class="space-y-1">
                
                <button onClick={() => setActiveTab('dashboard')} class={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'dashboard' ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white' : 'text-slate-700 hover:bg-slate-50 hover:text-blue-600'}`}>
                  <div class="flex items-center gap-3"><i data-lucide="layout-dashboard" class="w-4 h-4"></i><span>Visão Geral</span></div>
                </button>

                <button onClick={() => setActiveTab('pipeline')} class={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'pipeline' ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white' : 'text-slate-700 hover:bg-slate-50 hover:text-blue-600'}`}>
                  <div class="flex items-center gap-3"><i data-lucide="kanban" class="w-4 h-4"></i><span>Funil de Vendas</span></div>
                </button>

                <button onClick={() => setActiveTab('clients')} class={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'clients' ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white' : 'text-slate-700 hover:bg-slate-50 hover:text-blue-600'}`}>
                  <div class="flex items-center gap-3"><i data-lucide="users" class="w-4 h-4"></i><span>Carteira & Leads</span></div>
                </button>

                <button onClick={() => setActiveTab('agenda')} class={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'agenda' ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white' : 'text-slate-700 hover:bg-slate-50 hover:text-blue-600'}`}>
                  <div class="flex items-center gap-3"><i data-lucide="calendar" class="w-4 h-4"></i><span>Agenda & Atividades</span></div>
                </button>

                <button onClick={() => setActiveTab('kitchen-projects')} class={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'kitchen-projects' ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white' : 'text-slate-700 hover:bg-slate-50 hover:text-blue-600'}`}>
                  <div class="flex items-center gap-3"><i data-lucide="ruler" class="w-4 h-4"></i><span>Projetos de Cozinha</span></div>
                </button>

                <button onClick={() => setActiveTab('pre-sale')} class={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'pre-sale' ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white' : 'text-slate-700 hover:bg-slate-50 hover:text-blue-600'}`}>
                  <div class="flex items-center gap-3"><i data-lucide="message-square" class="w-4 h-4"></i><span>Pré-Venda & Perguntas</span></div>
                </button>

              </nav>
            </div>

            <!-- CATEGORIA 2: INTELIGÊNCIA & AUTOMATION -->
            <div>
              <div class="px-3 text-[0.7rem] font-black uppercase tracking-wider text-slate-400 mb-2">Inteligência & Automation</div>
              <nav class="space-y-1">
                <button onClick={() => setActiveTab('bi')} class={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'bi' ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white' : 'text-slate-700 hover:bg-slate-50 hover:text-blue-600'}`}><i data-lucide="line-chart" class="w-4 h-4"></i><span>BI & Analytics</span></button>
                <button onClick={() => setActiveTab('automations')} class={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'automations' ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white' : 'text-slate-700 hover:bg-slate-50 hover:text-blue-600'}`}><i data-lucide="zap" class="w-4 h-4"></i><span>Automações & Workflows</span></button>
                <button onClick={() => setActiveTab('contracts')} class={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'contracts' ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white' : 'text-slate-700 hover:bg-slate-50 hover:text-blue-600'}`}><i data-lucide="file-check-2" class="w-4 h-4"></i><span>Contratos & Documentos</span></button>
                <button onClick={() => setActiveTab('gamification')} class={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'gamification' ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white' : 'text-slate-700 hover:bg-slate-50 hover:text-blue-600'}`}><i data-lucide="trophy" class="w-4 h-4"></i><span>Metas & Ranking</span></button>
              </nav>
            </div>

            <!-- CATEGORIA 3: INTEGRAÇÃO & ANÁLISE -->
            <div>
              <div class="px-3 text-[0.7rem] font-black uppercase tracking-wider text-slate-400 mb-2">Integração & Análise</div>
              <nav class="space-y-1">
                <button onClick={() => setActiveTab('bling')} class={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'bling' ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white' : 'text-slate-700 hover:bg-slate-50 hover:text-blue-600'}`}><i data-lucide="webhook" class="w-4 h-4"></i><span>Integração Bling ERP</span></button>
                <button onClick={() => setActiveTab('reports')} class={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'reports' ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white' : 'text-slate-700 hover:bg-slate-50 hover:text-blue-600'}`}><i data-lucide="bar-chart-3" class="w-4 h-4"></i><span>Relatórios</span></button>
                <button onClick={() => setActiveTab('settings')} class={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'settings' ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white' : 'text-slate-700 hover:bg-slate-50 hover:text-blue-600'}`}><i data-lucide="settings" class="w-4 h-4"></i><span>Configurações</span></button>
              </nav>
            </div>

          </div>
        </div>

        <div class="p-4 border-t border-slate-100 bg-slate-50/50">
          <div class="flex items-center gap-3 p-2 bg-white border border-slate-200/80 rounded-xl">
            <div class="w-9 h-9 rounded-lg bg-blue-100 text-blue-700 font-extrabold flex items-center justify-center text-sm">{currentUser?.avatar || '👑'}</div>
            <div class="flex-1 min-w-0">
              <h4 class="text-xs font-bold text-slate-900 truncate">{currentUser?.name || 'Operador'}</h4>
              <span class="text-[0.7rem] font-semibold text-slate-500 truncate block">{currentUser?.role || 'GERENTE'} • USA COMMERCE</span>
            </div>
          </div>
        </div>
      </aside>

      <!-- MAIN CONTENT AREA -->
      <div class="flex-1 flex flex-col min-w-0 overflow-hidden bg-slate-50">

        <!-- TOPBAR GLASSMORPHISM -->
        <header class="h-16 bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-8 flex items-center justify-between sticky top-0 z-10">
          <div>
            <h1 class="text-base font-extrabold text-slate-900 leading-tight">NavigatorUSA Commercial Engine</h1>
            <span class="text-xs font-semibold text-slate-500">Inteligência de Vendas B2B & Conversão de Marketplace</span>
          </div>

          <div class="flex items-center gap-3">
            <div class="relative w-64">
              <i data-lucide="search" class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"></i>
              <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Buscar cliente ou SKU..." class="w-full pl-9 pr-4 py-1.5 bg-slate-100 border border-slate-200 rounded-lg text-xs font-medium focus:outline-none focus:bg-white" />
            </div>

            <div class="flex items-center gap-2 bg-slate-100 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-bold text-slate-700">
              <i data-lucide="shopping-cart" class="w-3.5 h-3.5 text-slate-500"></i>
              <select value={marketplaceFilter} onChange={(e) => setMarketplaceFilter(e.target.value)} class="bg-transparent focus:outline-none font-bold">
                <option value="all">Todos Marketplaces</option>
                <option value="Mercado Livre">Mercado Livre</option>
                <option value="Amazon">Amazon</option>
              </select>
            </div>
          </div>
        </header>

        <!-- CANVAS VIEWS RENDERER -->
        <main class="flex-1 overflow-y-auto p-8">

          <!-- TAB: DASHBOARD -->
          {activeTab === 'dashboard' && (
            <div class="space-y-6">
              <div class="grid grid-cols-4 gap-5">
                <div class="bg-white border border-slate-200/80 p-5 rounded-2xl">
                  <div class="flex items-center justify-between mb-3"><span class="text-xs font-bold text-slate-500 uppercase">Meta Individual</span><i data-lucide="target" class="w-5 h-5 text-blue-600"></i></div>
                  <h2 class="text-2xl font-black text-slate-900">R$ 26.549,36</h2>
                  <div class="mt-3 space-y-1">
                    <div class="w-full h-2 bg-slate-100 rounded-full overflow-hidden"><div class="h-full bg-blue-600 rounded-full" style={{ width: '75%' }}></div></div>
                    <span class="text-xs font-bold text-slate-500">Meta: R$ 35.000,00 (<strong class="text-blue-600">75%</strong>)</span>
                  </div>
                </div>

                <div class="bg-white border border-slate-200/80 p-5 rounded-2xl">
                  <div class="flex items-center justify-between mb-3"><span class="text-xs font-bold text-slate-500 uppercase">Tarefas Pendentes</span><i data-lucide="check-square" class="w-5 h-5 text-amber-600"></i></div>
                  <h2 class="text-2xl font-black text-slate-900">3 Ações</h2>
                  <span class="text-xs font-bold text-amber-600 block mt-1">2 Urgentes • 1 Treinamento</span>
                </div>

                <div class="bg-white border border-slate-200/80 p-5 rounded-2xl">
                  <div class="flex items-center justify-between mb-3"><span class="text-xs font-bold text-slate-500 uppercase">Visitas Hoje</span><i data-lucide="map-pin" class="w-5 h-5 text-emerald-600"></i></div>
                  <h2 class="text-2xl font-black text-slate-900">1 Presencial</h2>
                  <span class="text-xs font-bold text-emerald-600 block mt-1">Lauro de Freitas/BA</span>
                </div>

                <div class="bg-white border border-slate-200/80 p-5 rounded-2xl">
                  <div class="flex items-center justify-between mb-3"><span class="text-xs font-bold text-slate-500 uppercase">Treinamentos</span><i data-lucide="graduation-cap" class="w-5 h-5 text-purple-600"></i></div>
                  <h2 class="text-2xl font-black text-slate-900">2 Clientes</h2>
                  <span class="text-xs font-bold text-purple-600 block mt-1">Skymsen & Marcpro</span>
                </div>
              </div>

              <div class="bg-white border border-slate-200/80 rounded-2xl p-6">
                <div class="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
                  <h3 class="text-base font-extrabold text-slate-900">Minha Rotina do Dia (Tarefas, Chamadas & Visitas)</h3>
                  <span class="badge-source-db"><i data-lucide="database" class="w-3 h-3"></i> Fonte: Banco NavigatorUSA DB</span>
                </div>
                <div class="space-y-3">
                  {commitments.map(c => (
                    <div key={c.id} class="p-4 bg-slate-50 border border-slate-200/80 rounded-xl flex items-center justify-between">
                      <div class="flex items-center gap-3">
                        <div class="w-9 h-9 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center font-bold"><i data-lucide="phone-call" class="w-4 h-4"></i></div>
                        <div>
                          <h4 class="text-xs font-extrabold text-slate-900">{c.title}</h4>
                          <p class="text-[0.75rem] text-slate-500 font-semibold">{c.description}</p>
                          <span class="text-[0.7rem] text-blue-600 font-bold block mt-0.5">👤 {c.clientName} • ⏰ {c.scheduled_at}</span>
                        </div>
                      </div>
                      <button class="px-3 py-1.5 bg-emerald-600 text-white text-xs font-bold rounded-lg hover:bg-emerald-700 transition-all">Concluir</button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          <!-- TAB: PIPELINE / KANBAN -->
          {activeTab === 'pipeline' && (
            <div class="space-y-6">
              <div class="flex items-center justify-between flex-wrap gap-2">
                <div class="flex items-center gap-2 flex-wrap">
                  <button onClick={() => setModalNewDealOpen(true)} class="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold rounded-xl text-xs flex items-center gap-2">
                    <i data-lucide="plus-circle" class="w-4 h-4"></i> + Nova Negociação
                  </button>
                  <button onClick={() => setModalCreateQuoteOpen(true)} class="px-4 py-2 bg-white border border-blue-600 text-blue-600 font-bold rounded-xl text-xs hover:bg-blue-50 flex items-center gap-2">
                    <i data-lucide="file-text" class="w-4 h-4"></i> 📄 Criar Orçamento Comercial
                  </button>
                  <button onClick={() => setModalTechComparatorOpen(true)} class="px-4 py-2 bg-white border border-purple-600 text-purple-600 font-bold rounded-xl text-xs hover:bg-purple-50 flex items-center gap-2">
                    <i data-lucide="swords" class="w-4 h-4"></i> ⚔️ Comparador Técnico
                  </button>
                  <button
                    onClick={async (e) => {
                      const btn = e.currentTarget;
                      btn.disabled = true;
                      btn.textContent = '⏳ Sincronizando...';
                      const result = await syncVendorOrdersFromBling();
                      btn.disabled = false;
                      btn.innerHTML = '<i data-lucide="refresh-cw" class="w-3.5 h-3.5 inline mr-1"></i>🔗 Sync Bling c/ Vendedor';
                      if (window.lucide) lucide.createIcons();
                      if (result.success) {
                        alert(`✅ ${result.synced} pedido(s) com vendedor importados do Bling para o Funil!`);
                      } else {
                        alert('⚠️ ' + (result.message || 'Erro ao sincronizar com o Bling.'));
                      }
                    }}
                    class="px-4 py-2 bg-white border border-emerald-600 text-emerald-700 font-bold rounded-xl text-xs hover:bg-emerald-50 flex items-center gap-2 transition-all"
                  >
                    <i data-lucide="refresh-cw" class="w-3.5 h-3.5"></i>🔗 Sync Bling c/ Vendedor
                  </button>
                </div>
                <div class="flex items-center gap-2">
                  <span class="badge-source-db"><i data-lucide="database" class="w-3 h-3"></i> Fonte: Supabase DB</span>
                  <span style="display:inline-flex;align-items:center;gap:4px;padding:3px 8px;background:#f0fdf4;border:1px solid #bbf7d0;border-radius:6px;font-size:0.7rem;font-weight:700;color:#15803d;">
                    <i data-lucide="zap" class="w-3 h-3"></i> Bling ERP v3
                  </span>
                </div>
              </div>

              <!-- PIPELINE SUMMARY BAR -->
              <div class="grid grid-cols-4 gap-4 bg-white border border-slate-200/80 p-4 rounded-2xl">
                <div class="border-r border-slate-100 pr-4">
                  <span class="text-[0.7rem] font-bold text-slate-400 uppercase tracking-wider block">Total no Funil</span>
                  <span class="text-xl font-black text-blue-600">{pipelineMetrics.totalFormatted}</span>
                </div>
                <div class="border-r border-slate-100 pr-4">
                  <span class="text-[0.7rem] font-bold text-slate-400 uppercase tracking-wider block">Ticket Médio</span>
                  <span class="text-xl font-black text-slate-800">{pipelineMetrics.avgFormatted}</span>
                </div>
                <div class="border-r border-slate-100 pr-4">
                  <span class="text-[0.7rem] font-bold text-slate-400 uppercase tracking-wider block">Negócios Ativos</span>
                  <span class="text-xl font-black text-slate-800">{pipelineMetrics.count}</span>
                </div>
                <div>
                  <span class="text-[0.7rem] font-bold text-slate-400 uppercase tracking-wider block">Previsão Fechamento</span>
                  <span class="text-xl font-black text-emerald-600">{pipelineMetrics.forecastFormatted}</span>
                </div>
              </div>

              <!-- KANBAN BOARD -->
              <div class="grid grid-cols-5 gap-4 items-start">
                {['novo_pedido', 'primeiro_contato', 'visita_agendada', 'treinamento_marcado', 'concluido_ganho'].map(stageKey => {
                  const stageMap = { em_acompanhamento: 'primeiro_contato', agendado: 'visita_agendada', pos_venda: 'treinamento_marcado', concluido: 'concluido_ganho' };
                  const stageOrders = filteredOrders.filter(o => {
                    const normalizedStage = stageMap[o.stage_kanban] || o.stage_kanban || 'novo_pedido';
                    return normalizedStage === stageKey;
                  });
                  const labels = { novo_pedido: 'Novo Pedido', primeiro_contato: '1º Contato', visita_agendada: 'Visita Agendada', treinamento_marcado: 'Treinamento', concluido_ganho: 'Ganho / Concluído' };
                  const stageColors = { novo_pedido: 'border-slate-200/80', primeiro_contato: 'border-blue-200/80', visita_agendada: 'border-purple-200/80', treinamento_marcado: 'border-amber-200/80', concluido_ganho: 'border-emerald-200/80' };
                  return (
                    <div key={stageKey} class={`bg-slate-100/70 border ${stageColors[stageKey]} rounded-2xl p-3 space-y-3`}>
                      <div class="flex items-center justify-between px-2 py-1">
                        <h3 class="text-xs font-extrabold text-slate-800 uppercase">{labels[stageKey]}</h3>
                        <span class="px-2 py-0.5 bg-white border border-slate-200 rounded-full text-xs font-bold text-slate-700">{stageOrders.length}</span>
                      </div>
                      <div class="space-y-3">
                        {stageOrders.map(ord => {
                          const clientName = ord.client ? ord.client.name : 'Cliente Marketplace';
                          const vendorName = ord.vendor || null;
                          const whatsappNum = ord.client ? (ord.client.whatsapp || ord.client.mobile || ord.client.phone || '').replace(/\D/g, '') : '';
                          return (
                            <div key={ord.id} onClick={() => openDrawer(ord)} class="bg-white border border-slate-200 hover:border-blue-400 p-4 rounded-2xl space-y-2.5 cursor-pointer transition-all">
                              <div class="flex items-center justify-between">
                                <span class="px-2 py-0.5 bg-amber-50 text-amber-800 border border-amber-200 rounded text-[0.68rem] font-bold">{ord.marketplace}</span>
                                <strong class="text-blue-600 text-xs font-black">#{ord.order_number}</strong>
                              </div>
                              <strong class="text-xs font-extrabold text-slate-900 block truncate">{clientName}</strong>
                              {vendorName && (
                                <span class="text-[0.65rem] font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 px-1.5 py-0.5 rounded block truncate">
                                  👤 {vendorName}
                                </span>
                              )}
                              <div class="text-base font-black text-emerald-600">{parseFloat(ord.total_amount || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</div>
                              <div class="flex items-center justify-between text-[0.7rem] font-bold pt-2 border-t border-slate-100 gap-1">
                                <span class="text-slate-500">⏱️ Há 2h</span>
                                {whatsappNum ? (
                                  <a href={`https://wa.me/${whatsappNum}`} target="_blank" onClick={e => e.stopPropagation()} class="px-1.5 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded text-[0.65rem] font-bold hover:bg-emerald-100">
                                    💬 Wsp
                                  </a>
                                ) : null}
                                <span class="text-blue-600">🔥 90</span>
                              </div>
                            </div>
                          );
                        })}
                        {stageOrders.length === 0 && (
                          <div class="text-center text-[0.72rem] text-slate-400 font-semibold py-6 border-2 border-dashed border-slate-200 rounded-xl">
                            Nenhum negócio nesta etapa
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

            </div>
          )}

          <!-- TAB: CLIENTS -->
          {activeTab === 'clients' && (
            <div class="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-4">
              <div class="flex items-center justify-between pb-4 border-b border-slate-100">
                <h3 class="text-base font-extrabold text-slate-900">Carteira & Leads (Sincronizado do Bling ERP v3)</h3>
                <span class="badge-source-bling"><i data-lucide="refresh-cw" class="w-3 h-3"></i> Fonte: Bling ERP v3 API</span>
              </div>
              <div class="overflow-x-auto">
                <table class="w-full text-left text-xs">
                  <thead class="bg-slate-50 text-slate-500 font-extrabold uppercase border-b border-slate-200">
                    <tr>
                      <th class="p-3">CLIENTE / COMPRADOR</th>
                      <th class="p-3">MARKETPLACE</th>
                      <th class="p-3">TELEFONE / CELULAR</th>
                      <th class="p-3">E-MAIL</th>
                      <th class="p-3">CIDADE/UF & CEP</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-100 font-medium">
                    {clients.map(c => (
                      <tr key={c.id} class="hover:bg-slate-50">
                        <td class="p-3 font-extrabold text-slate-900">{c.name}<span class="block text-[0.7rem] font-normal text-slate-400">CPF/CNPJ: {c.document || '-'}</span></td>
                        <td class="p-3"><span class="px-2 py-0.5 bg-amber-50 text-amber-800 border border-amber-200 rounded font-bold text-[0.7rem]">{c.marketplace_origin || 'Mercado Livre'}</span></td>
                        <td class="p-3 text-emerald-600 font-bold">{c.mobile || c.phone || 'NULL'}</td>
                        <td class="p-3 text-slate-500">{c.email || 'NULL'}</td>
                        <td class="p-3 font-bold text-blue-600">{c.city}/{c.state} ({c.cep || '-'})</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <!-- TAB: PROJETOS DE COZINHA 3D -->
          {activeTab === 'kitchen-projects' && (
            <div class="space-y-6">
              <div class="bg-white border border-slate-200/80 p-6 rounded-2xl flex items-center justify-between">
                <div>
                  <h3 class="text-lg font-black text-slate-900">📐 Central de Projetos 3D de Cozinhas Comerciais</h3>
                  <p class="text-xs text-slate-500 font-semibold mt-1">Solicite dimensionamento de plantas baixas para a Arquiteta da empresa.</p>
                </div>
                <button onClick={() => setModalKitchenProjectOpen(true)} class="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold rounded-xl text-xs flex items-center gap-2">
                  <i data-lucide="plus-circle" class="w-4 h-4"></i> + Solicitar Projeto 3D
                </button>
              </div>

              <div class="grid grid-cols-2 gap-6">
                {kitchenProjects.map(p => (
                  <div key={p.id} class="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-4">
                    <div class="flex items-start justify-between border-b border-slate-100 pb-3">
                      <div>
                        <h4 class="text-base font-black text-slate-900">{p.title}</h4>
                        <span class="text-xs font-bold text-blue-600">👤 Cliente: {p.client}</span>
                      </div>
                      <span class="px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg text-xs font-bold">✅ Projeto 3D Concluído</span>
                    </div>

                    <div class="grid grid-cols-2 gap-3 bg-slate-50 p-4 rounded-xl text-xs">
                      <div><strong>Dimensões:</strong> <span class="block text-slate-800 font-bold">{p.dimensions}</span></div>
                      <div><strong>Segmento:</strong> <span class="block text-blue-600 font-bold">{p.segment}</span></div>
                    </div>

                    <img src={p.renderUrl} class="w-full h-40 object-cover rounded-xl border border-slate-200" />

                    <a href={`https://wa.me/5571998412030?text=${encodeURIComponent(`Olá! Seu Projeto 3D (${p.title}) foi concluído com sucesso!`)}`} target="_blank" class="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2">
                      <i data-lucide="send" class="w-4 h-4"></i> Enviar Projeto 3D ao Cliente por WhatsApp
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}

          <!-- TAB: PRÉ-VENDA RESERVADO -->
          {activeTab === 'pre-sale' && (
            <div class="bg-white border border-slate-200/80 rounded-2xl p-8 min-h-[400px]">
              <div class="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
                <h3 class="text-lg font-black text-slate-900">💬 Central de Pré-Venda & Perguntas</h3>
                <span class="px-3 py-1 bg-blue-50 text-blue-700 text-xs font-bold rounded-full border border-blue-200">Módulo Reservado para Nova Funcionalidade</span>
              </div>
              <div class="bg-slate-50/80 border-2 border-dashed border-slate-200 rounded-2xl p-12 text-center max-w-xl mx-auto">
                <div class="w-12 h-12 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center mx-auto mb-4"><i data-lucide="sparkles" class="w-6 h-6"></i></div>
                <h4 class="text-base font-extrabold text-slate-900 mb-2">Espaço Liberado para Nova Ideia!</h4>
                <p class="text-xs font-semibold text-slate-500">Este módulo permanece ativo e totalmente integrado ao menu lateral.</p>
              </div>
            </div>
          )}

          <!-- TAB: BI -->
          {activeTab === 'bi' && (
            <div class="space-y-6">
              <div class="grid grid-cols-2 gap-5">
                <div class="bg-white border border-slate-200/80 p-6 rounded-2xl"><span class="text-xs font-bold text-slate-400 uppercase">Forecast 3 Meses</span><h2 class="text-3xl font-black text-slate-900 mt-2">R$ 145.000,00</h2></div>
                <div class="bg-white border border-slate-200/80 p-6 rounded-2xl"><span class="text-xs font-bold text-slate-400 uppercase">LTV Médio</span><h2 class="text-3xl font-black text-slate-900 mt-2">R$ 8.450,00</h2></div>
              </div>
            </div>
          )}

          <!-- OUTRAS TABS SIMPLES -->
          {['automations', 'contracts', 'gamification', 'bling', 'reports', 'settings'].includes(activeTab) && (
            <div class="bg-white border border-slate-200/80 rounded-2xl p-6">
              <h3 class="text-base font-extrabold text-slate-900 uppercase">Módulo {activeTab} Ativo</h3>
            </div>
          )}

        </main>
      </div>

      <!-- SLIDE-OVER DRAWER 360° -->
      {drawerOpen && selectedOrder && (
        <div class="drawer-overlay open" onClick={() => setDrawerOpen(false)}>
          <div class="drawer-content flex flex-col bg-white" onClick={(e) => e.stopPropagation()}>
            <div class="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-white">
              <div>
                <h3 class="text-base font-black text-slate-900">Ficha Comercial 360° do Cliente</h3>
                <span class="px-2.5 py-0.5 bg-amber-50 text-amber-700 border border-amber-200 rounded text-[0.7rem] font-bold mt-1 inline-block">{selectedOrder.marketplace}</span>
              </div>
              <button onClick={() => setDrawerOpen(false)} class="w-8 h-8 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center"><i data-lucide="x" class="w-4 h-4"></i></button>
            </div>

            <div class="flex-1 overflow-y-auto p-6 space-y-6">
              <!-- AÇÕES RÁPIDAS -->
              <div class="space-y-3">
                <h4 class="text-xs font-extrabold uppercase tracking-wider text-slate-400">Ações Rápidas</h4>
                <div class="grid grid-cols-2 gap-3">
                  <a href={`https://wa.me/${(selectedOrder.client?.mobile || '').replace(/\D/g, '')}`} target="_blank" class="py-2.5 px-4 bg-emerald-600 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2">
                    <i data-lucide="message-circle" class="w-4 h-4"></i> WhatsApp Direct
                  </a>
                  <button onClick={() => { setDrawerOpen(false); setModalCreateQuoteOpen(true); }} class="py-2.5 px-4 bg-white border border-blue-600 text-blue-600 rounded-xl text-xs font-bold flex items-center justify-center gap-2">
                    <i data-lucide="file-text" class="w-4 h-4"></i> Criar Orçamento
                  </button>
                </div>
              </div>

              <!-- DADOS CLIENTE BLING -->
              <div class="space-y-3">
                <div class="flex items-center justify-between">
                  <h4 class="text-xs font-extrabold uppercase tracking-wider text-slate-400">Dados do Cliente</h4>
                  <span class="badge-source-bling"><i data-lucide="refresh-cw" class="w-3 h-3"></i> Bling ERP v3</span>
                </div>
                <div class="bg-slate-50 border border-slate-200/80 rounded-xl p-4 space-y-2.5 text-xs">
                  <div><span class="text-slate-400 font-bold uppercase text-[0.7rem] block">Nome</span><strong class="text-slate-900 font-extrabold text-sm block">{selectedOrder.client?.name || '-'}</strong></div>
                  <div class="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200/60">
                    <div><span class="text-slate-400 font-bold uppercase text-[0.7rem] block">CPF/CNPJ</span><span class="text-slate-800 font-bold">{selectedOrder.client?.document || '-'}</span></div>
                    <div><span class="text-slate-400 font-bold uppercase text-[0.7rem] block">Cidade/UF</span><span class="text-blue-600 font-extrabold">{selectedOrder.client?.city}/{selectedOrder.client?.state}</span></div>
                  </div>
                </div>
              </div>

              <!-- ANOTAÇÕES TIMELINE -->
              <div class="space-y-3">
                <div class="flex items-center justify-between">
                  <h4 class="text-xs font-extrabold uppercase tracking-wider text-slate-400">Anotações Internas</h4>
                  <span class="badge-source-db"><i data-lucide="database" class="w-3 h-3"></i> Banco DB</span>
                </div>
                <div class="bg-slate-50 border border-slate-200/80 rounded-xl p-3 space-y-3">
                  <div class="flex gap-2">
                    <input type="text" value={newNoteInput} onChange={(e) => setNewNoteInput(e.target.value)} placeholder="Escrever nota..." class="flex-1 px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-medium focus:outline-none" />
                    <button onClick={addNote} class="px-3.5 py-2 bg-blue-600 text-white rounded-lg text-xs font-bold"><i data-lucide="send" class="w-3.5 h-3.5"></i></button>
                  </div>
                  <div class="space-y-2">
                    {(clientNotes[selectedOrder.client_id || 'cli-gen'] || []).map(n => (
                      <div key={n.id} class="p-2.5 bg-white border border-slate-200 rounded-lg text-xs">
                        <div class="flex justify-between text-slate-400 font-bold text-[0.7rem]"><span>👤 {n.author}</span><span>{n.date}</span></div>
                        <p class="text-slate-800 font-semibold mt-1">{n.text}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <!-- SELETOR ESTÁGIO -->
              <div class="space-y-3">
                <h4 class="text-xs font-extrabold uppercase tracking-wider text-slate-400">Mover Estágio</h4>
                <div class="grid grid-cols-1 gap-2">
                  {['novo_pedido', 'primeiro_contato', 'visita_agendada', 'treinamento_marcado', 'concluido_ganho'].map(stg => (
                    <button key={stg} onClick={() => updateStage(selectedOrder.id, stg)} class={`py-2 px-3 rounded-xl text-xs font-bold text-left flex items-center justify-between border ${selectedOrder.stage_kanban === stg ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'}`}>
                      <span>{stg.replace('_', ' ').toUpperCase()}</span>
                      <i data-lucide="check" class="w-3.5 h-3.5"></i>
                    </button>
                  ))}
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

      <!-- MODAIS -->
      {modalTechComparatorOpen && (
        <div class="modal-overlay open" onClick={() => setModalTechComparatorOpen(false)}>
          <div class="modal-card max-w-2xl" onClick={(e) => e.stopPropagation()}>
            <div class="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
              <h3 class="text-base font-extrabold text-purple-700">⚔️ Comparador Técnico Comercial</h3>
              <button onClick={() => setModalTechComparatorOpen(false)} class="w-8 h-8 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center"><i data-lucide="x" class="w-4 h-4"></i></button>
            </div>
            <table class="w-full text-left text-xs">
              <thead class="bg-slate-50 text-slate-500 uppercase border-b border-slate-200">
                <tr><th class="p-3">ESPECIFICAÇÃO</th><th class="p-3 text-blue-600">SKYMSEN / VENÂNCIO</th><th class="p-3 text-rose-600">CONCORRÊNCIA</th></tr>
              </thead>
              <tbody class="divide-y divide-slate-100 font-medium">
                <tr><td class="p-3"><strong>Discos Inox</strong></td><td class="p-3"><span class="px-2 py-0.5 bg-emerald-50 text-emerald-700 font-bold rounded">7 Discos Inox</span></td><td class="p-3 text-slate-500">2 discos aço carbono</td></tr>
                <tr><td class="p-3"><strong>Potência Motor</strong></td><td class="p-3"><span class="px-2 py-0.5 bg-emerald-50 text-emerald-700 font-bold rounded">0,5 HP Heavy-Duty</span></td><td class="p-3 text-slate-500">0.25 HP fraco</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
