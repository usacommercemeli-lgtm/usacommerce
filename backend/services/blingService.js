/**
 * Bling Service (API v3) - NavigatorUSA
 * USA COMMERCE - Extração Completa: Pedido ERP, Pedido Canal, SKU, Frete, CEP, CPF/CNPJ, E-mail, Telefone, Celular, Vendedor
 */

const https = require('https');
const db = require('./databaseService');

class BlingService {
  constructor() {
    this.apiBaseUrl = 'https://www.bling.com.br/Api/v3';
    this.clientId = process.env.BLING_CLIENT_ID || '087da4346136632ae6f7a2b34d0025911a17f087';
    this.clientSecret = process.env.BLING_CLIENT_SECRET || 'fc6b8ac100a36b30a0244ecee39d5cd973b2e12093beecbe9097b5ae9b21';
    
    this.accessToken = process.env.BLING_ACCESS_TOKEN || 'fbe2453020ee4797b075a21ba401025e275223f4';
    this.refreshToken = process.env.BLING_REFRESH_TOKEN || '062eb30cce2a09090c286515fe78f5062df183b5';
    this.tokenExpiresAt = new Date(Date.now() + 21600 * 1000);
    this.lastSync = new Date();
  }

  detectMarketplace(item, detailData = null) {
    const cnpjIntermediador = detailData?.intermediador?.cnpj || item.intermediador?.cnpj || '';
    const storeId = item.loja?.id || detailData?.loja?.id || 0;
    const storeName = (item.loja?.nome || detailData?.loja?.nome || '').toLowerCase();
    const canalVenda = (item.canalVenda || '').toLowerCase();

    if (cnpjIntermediador === '03.007.331/0001-41' || cnpjIntermediador.includes('03007331')) return 'Mercado Livre';
    if (cnpjIntermediador === '15.436.940/0001-03' || cnpjIntermediador.includes('15436940')) return 'Amazon';
    if (cnpjIntermediador === '35.635.824/0001-12' || cnpjIntermediador.includes('35635824')) return 'Shopee';
    if (cnpjIntermediador === '47.960.950/0001-21' || cnpjIntermediador.includes('47960950')) return 'Magalu';

    if (storeId === 204937830 || storeId === 205489174) return 'Mercado Livre';

    if (storeName.includes('amazon') || canalVenda.includes('amazon')) return 'Amazon';
    if (storeName.includes('shopee') || canalVenda.includes('shopee')) return 'Shopee';
    if (storeName.includes('magalu') || storeName.includes('magazine') || canalVenda.includes('magalu')) return 'Magalu';
    
    return 'Mercado Livre';
  }



  async getBlingVendorMap() {
    const vendorMap = {};
    try {
      const vendoresRes = await this.fetchFromBling('vendedores');
      const vendores = vendoresRes.data || [];
      vendores.forEach(v => {
        if (v.id && v.contato && v.contato.nome) {
          vendorMap[String(v.id)] = v.contato.nome;
        }
      });
    } catch (e) {
      console.warn('[Bling v3] Nao foi possivel carregar lista de vendedores:', e.message);
    }
    return vendorMap;
  }

  async fetchRealOrdersFromBling() {
    try {
      console.log('[Bling v3] Buscando pedidos, SKUs e campos detalhados do cliente...');
      const vendorMap = await this.getBlingVendorMap();
      const response = await this.fetchFromBling('pedidos/vendas?limite=20');

      if (!response.data || !Array.isArray(response.data)) {
        return [];
      }

      const processedOrders = [];
      for (const item of response.data) {
        let detailData = null;
        let clientDetail = null;

        try {
          const detailRes = await this.fetchFromBling(`pedidos/vendas/${item.id}`);
          detailData = detailRes.data || null;

          if (item.contato && item.contato.id) {
            const clientRes = await this.fetchFromBling(`contatos/${item.contato.id}`);
            clientDetail = clientRes.data || null;
          }
        } catch (e) {}

        const clientName = item.contato ? item.contato.nome : 'Cliente Marketplace';
        const doc = item.contato ? item.contato.numeroDocumento : '';
        const marketplace = this.detectMarketplace(item, detailData);

        const realCity = detailData?.transporte?.etiqueta?.municipio || clientDetail?.endereco?.geral?.municipio || 'São Paulo';
        const realState = detailData?.transporte?.etiqueta?.uf || clientDetail?.endereco?.geral?.uf || 'SP';
        const realCep = detailData?.transporte?.etiqueta?.cep || clientDetail?.endereco?.geral?.cep || '';

        const realEmail = clientDetail?.email || item.contato?.email || null;
        const realPhone = clientDetail?.telefone || item.contato?.telefone || null;
        const realMobile = clientDetail?.celular || item.contato?.celular || null;

        // Extração de vendedor com resolução por ID via vendorMap
        const vendorId = detailData?.vendedor?.id || item.vendedor?.id;
        const rawVendor = detailData?.vendedor?.nome || item.vendedor?.nome || (vendorId ? vendorMap[String(vendorId)] : null);
        const vendorName = rawVendor && String(rawVendor).trim() !== '' ? String(rawVendor).trim() : null;
        const channelOrderNumber = detailData?.numeroLoja || item.numeroLoja || `ML-${item.numero}`;

        const shippingFee = parseFloat(detailData?.transporte?.frete || 0);

        const realItems = detailData?.itens ? detailData.itens.map(i => ({
          sku: i.codigo || `SKU-${i.id || item.numero}`,
          name: i.descricao || `Produto #${i.codigo || item.numero}`,
          qty: i.quantidade || 1,
          unit_price: parseFloat(i.valor || 0)
        })) : [{ sku: `SKU-${item.numero}`, name: `Pedido #${item.numero}`, qty: 1, unit_price: parseFloat(item.total || 0) }];

        const client = await db.upsertClient({
          bling_id: String(item.contato?.id || `BLING-CLI-${item.id}`),
          name: clientName,
          email: realEmail,
          phone: realPhone,
          mobile: realMobile,
          whatsapp: (realMobile || realPhone || '').replace(/\D/g, ''),
          document: doc,
          cep: realCep,
          city: realCity,
          state: realState,
          marketplace_origin: marketplace
        });

        const orderDataToUpsert = {
          bling_id: String(item.id),
          order_number: `${item.numero}`,
          channel_order_number: String(channelOrderNumber),
          client_id: client.id,
          total_amount: parseFloat(item.total || item.totalProdutos || 0),
          shipping_fee: shippingFee,
          status_bling: item.situacao?.valor === 0 ? 'Em Aberto' : (item.situacao?.valor === 9 ? 'Atendido' : 'Em Andamento'),
          stage_kanban: item.situacao?.valor === 0 ? 'novo_pedido' : 'em_acompanhamento',
          marketplace: marketplace,
          items_json: JSON.stringify(realItems),
          order_date: item.data ? `${item.data}T12:00:00.000Z` : new Date().toISOString()
        };

        // Apenas sobrescreve o campo vendedor se for extraído um nome válido
        if (vendorName) {
          orderDataToUpsert.vendor = vendorName;
        }

        const order = await db.upsertOrder(orderDataToUpsert);
        processedOrders.push({ order, client });
      }

      console.log(`[Bling v3] ${processedOrders.length} pedidos reais extraídos!`);
      return processedOrders;
    } catch (e) {
      console.error('[Bling v3 Real Sync Error]', e);
      return [];
    }
  }

  async fetchProductsFromBling() {
    try {
      console.log('[Bling v3] Buscando catálogo completo de produtos no Bling ERP...');
      let page = 1;
      let hasMore = true;
      const allProducts = [];

      while (hasMore && page <= 10) {
        const response = await this.fetchFromBling(`produtos?limite=100&pagina=${page}`);
        if (!response.data || !Array.isArray(response.data) || response.data.length === 0) {
          hasMore = false;
          break;
        }

        for (const item of response.data) {
          const productObj = {
            id: `prod-${item.id}`,
            bling_id: String(item.id),
            sku: item.codigo || `SKU-${item.id}`,
            name: item.nome || 'Produto Sem Nome',
            price: parseFloat(item.preco || 0),
            cost_price: parseFloat(item.precoCusto || 0),
            stock_quantity: parseFloat(item.estoque?.saldoVirtualTotal || 0),
            category: item.categoria?.nome || 'Geral',
            brand: item.marca || 'USA Commerce',
            unit: item.unidade || 'UN',
            image_url: item.imagemURL || '',
            is_active: item.situacao !== 'I',
            updated_at: new Date().toISOString()
          };
          allProducts.push(productObj);
        }

        hasMore = response.data.length === 100;
        page++;
      }

      console.log(`[Bling v3] ${allProducts.length} produtos extraídos do Bling ERP!`);
      const savedCount = await db.upsertProductsBatch(allProducts);
      return { total: allProducts.length, saved: savedCount, data: allProducts };
    } catch (e) {
      console.error('[Bling v3 Product Sync Error]', e.message);
      return { total: 0, saved: 0, error: e.message };
    }
  }

  async triggerManualSync() {
    await this.ensureValidToken();
    this.lastSync = new Date();
    const realOrders = await this.fetchRealOrdersFromBling();
    const vendorResult = await this.fetchOrdersWithVendor();
    return {
      synced_at: this.lastSync.toISOString(),
      orders_processed: realOrders.length,
      vendor_synced: vendorResult.synced || 0,
      results: realOrders
    };
  }

  async processWebhookEvent(webhookData) {
    try {
      const eventType = webhookData.event || webhookData.tipo || 'pedido.adicionado';
      const data = webhookData.data || webhookData;

      console.log(`[Bling Webhook v3] Evento recebido: ${eventType}`);

      let processedClient = null;
      let processedOrder = null;

      const marketplace = this.detectMarketplace(data);

      if (data.contato || data.cliente) {
        const cData = data.contato || data.cliente;
        processedClient = await db.upsertClient({
          bling_id: String(cData.id || `BLING-CLI-${Date.now()}`),
          name: cData.nome || 'Cliente Marketplace',
          email: cData.email || null,
          phone: cData.telefone || null,
          mobile: cData.celular || null,
          whatsapp: cData.celular || cData.telefone || '',
          document: cData.numeroDocumento || '',
          cep: cData.endereco?.geral?.cep || '',
          city: cData.endereco?.geral?.municipio || 'São Paulo',
          state: cData.endereco?.geral?.uf || 'SP',
          marketplace_origin: marketplace
        });
      }

      if (eventType.startsWith('pedido')) {
        const orderBlingId = String(data.id || `BLING-ORD-${Date.now()}`);
        const orderNumber = data.numero ? `${data.numero}` : `${Math.floor(10000 + Math.random() * 90000)}`;
        const total = parseFloat(data.total || data.valorTotal || 0);

        if (!processedClient) {
          processedClient = await db.upsertClient({
            bling_id: `BLING-CLI-${orderBlingId}`,
            name: data.contato?.nome || data.cliente?.nome || `Cliente ${marketplace}`,
            email: data.contato?.email || null,
            phone: data.contato?.telefone || null,
            mobile: data.contato?.celular || null,
            whatsapp: data.contato?.celular || '',
            cep: data.transporte?.etiqueta?.cep || '',
            city: data.transporte?.etiqueta?.municipio || 'São Paulo',
            state: data.transporte?.etiqueta?.uf || 'SP',
            marketplace_origin: marketplace
          });
        }

        const items = data.itens ? data.itens.map(i => ({
          sku: i.codigo || `SKU-${i.id || orderNumber}`,
          name: i.descricao || i.nome || 'Produto Marketplace USA COMMERCE',
          qty: i.quantidade || 1,
          unit_price: parseFloat(i.valorunidade || i.preco || 0)
        })) : [
          { sku: `SKU-${orderNumber}`, name: 'Produto USA COMMERCE', qty: 1, unit_price: total }
        ];

        processedOrder = await db.upsertOrder({
          bling_id: orderBlingId,
          order_number: orderNumber,
          channel_order_number: data.numeroLoja || `ML-${orderNumber}`,
          client_id: processedClient.id,
          total_amount: total,
          shipping_fee: parseFloat(data.transporte?.frete || 0),
          status_bling: data.situacao?.valor || 'Atendido',
          stage_kanban: 'novo_pedido',
          marketplace: marketplace,
          vendor: data.vendedor?.nome && data.vendedor.nome.trim() !== '' ? data.vendedor.nome.trim() : null,
          items_json: JSON.stringify(items),

          order_date: new Date().toISOString()
        });

        await db.createCommitment({
          client_id: processedClient.id,
          order_id: processedOrder.id,
          title: `Primeiro Contato - ${marketplace}`,
          description: `Novo pedido #${orderNumber} recebido via ${marketplace}. Realizar contato inicial.`,
          commitment_type: 'mensagens',
          scheduled_at: new Date(Date.now() + 3600000 * 2).toISOString(),
          priority: 'alta'
        });
      }

      await db.logWebhook(eventType, webhookData, 'processado');

      return {
        success: true,
        eventType,
        client: processedClient,
        order: processedOrder
      };
    } catch (err) {
    }
  }

  saveTokensToEnv(accessToken, refreshToken) {

    try {
      if (accessToken) {
        this.accessToken = accessToken;
        process.env.BLING_ACCESS_TOKEN = accessToken;
      }
      if (refreshToken) {
        this.refreshToken = refreshToken;
        process.env.BLING_REFRESH_TOKEN = refreshToken;
      }
      const fs = require('fs');
      const path = require('path');
      const envPath = path.resolve(process.cwd(), '.env');
      if (fs.existsSync(envPath)) {
        let content = fs.readFileSync(envPath, 'utf8');
        if (accessToken) content = content.replace(/BLING_ACCESS_TOKEN=.*/, `BLING_ACCESS_TOKEN=${accessToken}`);
        if (refreshToken) content = content.replace(/BLING_REFRESH_TOKEN=.*/, `BLING_REFRESH_TOKEN=${refreshToken}`);
        fs.writeFileSync(envPath, content, 'utf8');
        console.log('[Bling v3] Novos Tokens salvos com sucesso no .env!');
      }
    } catch (e) {
      console.error('Erro ao salvar tokens no .env:', e.message);
    }
  }

  async refreshAccessToken() {
    const currentRefreshToken = process.env.BLING_REFRESH_TOKEN || this.refreshToken;
    if (!currentRefreshToken) return false;
    const credentialsBase64 = Buffer.from(`${this.clientId}:${this.clientSecret}`).toString('base64');
    const postData = new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: currentRefreshToken
    }).toString();

    return new Promise((resolve) => {
      const req = https.request('https://www.bling.com.br/Api/v3/oauth/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Authorization': `Basic ${credentialsBase64}`,
          'Content-Length': Buffer.byteLength(postData)
        }
      }, (res) => {
        let body = '';
        res.on('data', chunk => body += chunk);
        res.on('end', () => {
          try {
            const data = JSON.parse(body);
            if (data.access_token) {
              this.saveTokensToEnv(data.access_token, data.refresh_token);
              console.log('[Bling v3] Access Token renovado com sucesso!');
              resolve(true);
            } else {
              console.error('[Bling v3 Refresh error]', data);
              resolve(false);
            }
          } catch (e) {
            resolve(false);
          }
        });
      });
      req.on('error', () => resolve(false));
      req.write(postData);
      req.end();
    });
  }

  async fetchFromBling(endpoint, isRetry = false) {
    const activeToken = process.env.BLING_ACCESS_TOKEN || this.accessToken;
    return new Promise((resolve, reject) => {
      const options = {
        hostname: 'www.bling.com.br',
        path: `/Api/v3/${endpoint}`,
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${activeToken}`,
          'Accept': 'application/json'
        }
      };

      const req = https.request(options, (res) => {
        let body = '';
        res.on('data', chunk => body += chunk);
        res.on('end', async () => {
          try {
            const data = JSON.parse(body);
            if (data?.error?.type === 'invalid_token' && !isRetry) {
              console.log('[Bling v3] Token expirado (invalid_token). Tentando renovacao via Refresh Token...');
              const refreshed = await this.refreshAccessToken();
              if (refreshed) {
                const retryRes = await this.fetchFromBling(endpoint, true);
                return resolve(retryRes);
              }
            }
            resolve(data);
          } catch (e) {
            reject(e);
          }
        });
      });

      req.on('error', err => reject(err));
      req.end();
    });
  }

  async postToBling(endpoint, payload, isRetry = false) {
    const activeToken = process.env.BLING_ACCESS_TOKEN || this.accessToken;
    const postData = JSON.stringify(payload);

    return new Promise((resolve, reject) => {
      const options = {
        hostname: 'www.bling.com.br',
        path: `/Api/v3/${endpoint}`,
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${activeToken}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Content-Length': Buffer.byteLength(postData)
        }
      };

      const req = https.request(options, (res) => {
        let body = '';
        res.on('data', chunk => body += chunk);
        res.on('end', async () => {
          try {
            const data = JSON.parse(body);
            if (data?.error?.type === 'invalid_token' && !isRetry) {
              console.log('[Bling v3] Token expirado durante POST. Renovando token...');
              const refreshed = await this.refreshAccessToken();
              if (refreshed) {
                const retryRes = await this.postToBling(endpoint, payload, true);
                return resolve(retryRes);
              }
            }
            resolve(data);
          } catch (e) {
            reject(new Error(`[Bling POST Parse Error]: ${body}`));
          }
        });
      });

      req.on('error', err => reject(err));
      req.write(postData);
      req.end();
    });
  }

  async putToBling(endpoint, payload, isRetry = false) {
    const activeToken = process.env.BLING_ACCESS_TOKEN || this.accessToken;
    const postData = JSON.stringify(payload);

    return new Promise((resolve, reject) => {
      const options = {
        hostname: 'www.bling.com.br',
        path: `/Api/v3/${endpoint}`,
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${activeToken}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Content-Length': Buffer.byteLength(postData)
        }
      };

      const req = https.request(options, (res) => {
        let body = '';
        res.on('data', chunk => body += chunk);
        res.on('end', async () => {
          try {
            if (res.statusCode === 204 || !body.trim()) {
              return resolve({ success: true, statusCode: res.statusCode });
            }
            const data = JSON.parse(body);
            if (data?.error?.type === 'invalid_token' && !isRetry) {
              console.log('[Bling v3] Token expirado durante PUT. Renovando token...');
              const refreshed = await this.refreshAccessToken();
              if (refreshed) {
                const retryRes = await this.putToBling(endpoint, payload, true);
                return resolve(retryRes);
              }
            }
            resolve(data);
          } catch (e) {
            reject(new Error(`[Bling PUT Parse Error]: ${body}`));
          }
        });
      });

      req.on('error', err => reject(err));
      req.write(postData);
      req.end();
    });
  }

  async createVendorInBling(vendorData) {
    try {
      const name = vendorData.name || vendorData.nome;
      const doc = (vendorData.cpf || vendorData.document || '').replace(/\D/g, '');
      const phone = (vendorData.phone || vendorData.celular || '').replace(/\D/g, '');
      const email = vendorData.email || '';
      const code = vendorData.codigo || vendorData.code || `VEND-${Date.now().toString().slice(-4)}`;

      // 1. Se informou CPF, verifica primeiro se ja existe no Bling ERP
      if (doc && doc.length >= 11) {
        try {
          const existingRes = await this.fetchFromBling(`contatos?numeroDocumento=${doc}`);
          if (existingRes && existingRes.data && existingRes.data.length > 0) {
            const found = existingRes.data[0];
            const blingVendorId = String(found.id);
            console.log(`[Bling v3] Contato "${found.nome}" ja existe no Bling! Adicionando tag Vendedor... ID: ${blingVendorId}`);
            
            // Adiciona a tag Vendedor via PUT /contatos/{id}
            try {
              await this.putToBling(`contatos/${blingVendorId}`, {
                nome: found.nome,
                tipo: 'F',
                situacao: 'A',
                numeroDocumento: doc,
                email: email || found.email || '',
                celular: phone || found.celular || '',
                tiposContato: [{ id: 14577546599 }] // Tag Vendedor
              });
            } catch (e) {
              console.warn('[Bling v3 PUT Contact Warning]', e.message);
            }

            return { success: true, bling_vendor_id: blingVendorId, existing: true, data: found };
          }
        } catch (e) {
          console.warn('[Bling v3] Erro ao verificar CPF existente no Bling:', e.message);
        }
      }

      // 2. Se nao encontrou por CPF, tenta criar novo contato tipo Vendedor
      const payload = {
        nome: name,
        codigo: code,
        tipo: 'F',
        situacao: 'A',
        numeroDocumento: doc,
        email: email,
        celular: phone,
        tiposContato: [{ id: 14577546599 }] // Tipo Vendedor no Bling ERP v3
      };

      console.log(`[Bling v3] Criando Vendedor "${name}" no Bling ERP...`);
      const res = await this.postToBling('contatos', payload);

      if (res && res.data && res.data.id) {
        const blingVendorId = String(res.data.id);
        console.log(`✅ Vendedor "${name}" criado no Bling ERP com sucesso! Bling ID: ${blingVendorId}`);
        return { success: true, bling_vendor_id: blingVendorId, data: res.data };
      } else {
        // Se houver erro de validacao (ex: CPF/CNPJ ja cadastrado), tenta buscar pelo nome
        const fields = res?.error?.fields || [];
        const hasCpfErr = fields.some(f => (f.msg || '').includes('CPF já está cadastrado') || (f.msg || '').includes('CNPJ já está cadastrado'));

        if (hasCpfErr || res?.error?.type === 'VALIDATION_ERROR') {
          try {
            const searchRes = await this.fetchFromBling(`contatos?pesquisa=${encodeURIComponent(name)}`);
            if (searchRes && searchRes.data && searchRes.data.length > 0) {
              const found = searchRes.data[0];
              const blingVendorId = String(found.id);
              console.log(`[Bling v3] Vendedor "${found.nome}" localizado no Bling ERP por nome! Bling ID: ${blingVendorId}`);
              return { success: true, bling_vendor_id: blingVendorId, existing: true, data: found };
            }
          } catch (e) {}
        }

        const errorMsg = fields.map(f => f.msg).join(' | ') || res?.error?.description || res?.error?.message || 'Erro ao criar vendedor no Bling.';
        console.warn('[Bling v3 Vendor Warning]', errorMsg);
        return { success: false, error: errorMsg };
      }
    } catch (err) {
      console.error('[Bling v3 Vendor Error]', err);
      return { success: false, error: err.message };
    }
  }

  async exchangeCodeForToken(authorizationCode) {
    const credentialsBase64 = Buffer.from(`${this.clientId}:${this.clientSecret}`).toString('base64');
    const postData = new URLSearchParams({
      grant_type: 'authorization_code',
      code: authorizationCode,
      redirect_uri: 'http://localhost:3000/api/v1/bling/callback'
    }).toString();


    return new Promise((resolve, reject) => {
      const req = https.request('https://www.bling.com.br/Api/v3/oauth/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Authorization': `Basic ${credentialsBase64}`,
          'Content-Length': Buffer.byteLength(postData)
        }
      }, (res) => {
        let body = '';
        res.on('data', chunk => body += chunk);
        res.on('end', () => {
          try {
            const data = JSON.parse(body);
            if (data.access_token) {
              this.accessToken = data.access_token;
              this.refreshToken = data.refresh_token;
              this.tokenExpiresAt = new Date(Date.now() + (data.expires_in || 21600) * 1000);
              this.saveTokensToEnv(data.access_token, data.refresh_token);
              console.log('[Bling v3] Access Token de Producao OBTIDO COM SUCESSO!');
              resolve(data);
            } else {
              console.error('[Bling v3 OAuth error]', data);
              resolve(data);
            }
          } catch (e) {
            resolve({ error: e.message });
          }
        });
      });
      req.on('error', err => reject(err));
      req.write(postData);
      req.end();
    });
  }


  async ensureValidToken() {
    return this.accessToken;
  }

  async postToBling(endpoint, payload) {
    await this.ensureValidToken();
    return new Promise((resolve, reject) => {
      const url = `https://api.bling.com.br/Api/v3/${endpoint}`;
      const postData = JSON.stringify(payload);
      const parsedUrl = new URL(url);

      const options = {
        hostname: parsedUrl.hostname,
        path: parsedUrl.pathname + parsedUrl.search,
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Content-Length': Buffer.byteLength(postData)
        }
      };

      const req = https.request(options, (res) => {
        let body = '';
        res.on('data', chunk => body += chunk);
        res.on('end', () => {
          try {
            const data = body ? JSON.parse(body) : {};
            resolve(data);
          } catch (e) {
            resolve({ raw: body, statusCode: res.statusCode });
          }
        });
      });
      req.on('error', err => reject(err));
      req.write(postData);
      req.end();
    });
  }

  async createOrderInBling(orderData) {
    try {
      console.log('[Bling v3] Enviando novo pedido para o Bling ERP...', orderData);
      const payload = {
        data: orderData.order_date ? orderData.order_date.split('T')[0] : new Date().toISOString().split('T')[0],
        contato: {
          id: orderData.bling_client_id ? parseInt(orderData.bling_client_id) : 17015586132
        },
        itens: (orderData.items || []).map(i => ({
          codigo: i.sku || 'SKU-001',
          descricao: i.name || 'Produto USA Commerce',
          quantidade: parseFloat(i.qty || 1),
          valor: parseFloat(i.unit_price || 0)
        }))
      };

      if (orderData.bling_vendor_id && !isNaN(parseInt(orderData.bling_vendor_id))) {
        payload.vendedor = { id: parseInt(orderData.bling_vendor_id) };
      }

      const response = await this.postToBling('pedidos/vendas', payload);
      console.log('[Bling v3] Resposta da criação de pedido:', JSON.stringify(response));
      return response;
    } catch (e) {
      console.error('[Bling v3 Create Order Error]', e.message);
      return { error: e.message };
    }
  }

  // Alias para compatibilidade com chamadas legadas
  async syncOrders() {
    return this.triggerManualSync();
  }

  /**
   * Busca especificamente pedidos do Bling que possuem um vendedor vinculado.
   * Itera sobre as páginas de pedidos, filtra os que têm campo "vendedor" preenchido
   * e faz upsert no Supabase.
   */
  async fetchOrdersWithVendor() {
    try {
      console.log('[Bling v3] Buscando pedidos COM vendedor (filtro por idVendedor)...');

      // 1. Buscar lista de vendedores para resolver id → nome
      const vendorMap = {};
      try {
        const vendoresRes = await this.fetchFromBling('vendedores');
        const vendores = vendoresRes.data || [];
        vendores.forEach(v => {
          if (v.id && v.contato && v.contato.nome) {
            vendorMap[String(v.id)] = v.contato.nome;
          }
        });
        console.log(`[Bling v3] Vendedores cadastrados: ${Object.keys(vendorMap).length} → ${JSON.stringify(vendorMap)}`);
      } catch (e) {
        console.warn('[Bling v3] Nao foi possivel carregar lista de vendedores:', e.message);
      }

      if (Object.keys(vendorMap).length === 0) {
        return { synced: 0, skipped: 0, message: 'Nenhum vendedor cadastrado no Bling ERP.' };
      }

      let synced = 0;
      let skipped = 0;

      // 2. Para CADA vendedor, buscar pedidos filtrados por idVendedor (muito mais rápido!)
      for (const [vendorId, vendorName] of Object.entries(vendorMap)) {
        console.log(`[Bling v3] Buscando pedidos do vendedor "${vendorName}" (id: ${vendorId})...`);

        let page = 1;
        let hasMore = true;

        while (hasMore && page <= 10) {
          const response = await this.fetchFromBling(`pedidos/vendas?limite=20&pagina=${page}&idVendedor=${vendorId}`);

          if (!response.data || !Array.isArray(response.data) || response.data.length === 0) {
            hasMore = false;
            break;
          }

          console.log(`  Página ${page}: ${response.data.length} pedido(s) encontrado(s) para ${vendorName}`);

          for (const item of response.data) {
            console.log(`  [Bling v3] Pedido #${item.numero} → Vendedor: ${vendorName} ✓`);

            // Buscar detalhes completos do pedido (items, frete, endereço)
            let detailData = null;
            let clientDetail = null;
            try {
              const detailRes = await this.fetchFromBling(`pedidos/vendas/${item.id}`);
              detailData = detailRes.data || null;

              if (item.contato && item.contato.id) {
                const clientRes = await this.fetchFromBling(`contatos/${item.contato.id}`);
                clientDetail = clientRes.data || null;
              }
            } catch (e) {
              console.warn(`  [Bling] Erro ao buscar detalhes do pedido ${item.id}:`, e.message);
            }

            const clientName = item.contato ? item.contato.nome : 'Cliente Bling';
            const doc = item.contato ? item.contato.numeroDocumento : '';
            const marketplace = this.detectMarketplace(item, detailData);

            const realCity   = detailData?.transporte?.etiqueta?.municipio || clientDetail?.endereco?.geral?.municipio || 'São Paulo';
            const realState  = detailData?.transporte?.etiqueta?.uf         || clientDetail?.endereco?.geral?.uf         || 'SP';
            const realCep    = detailData?.transporte?.etiqueta?.cep         || clientDetail?.endereco?.geral?.cep         || '';
            const realEmail  = clientDetail?.email   || item.contato?.email   || null;
            const realPhone  = clientDetail?.telefone || item.contato?.telefone || null;
            const realMobile = clientDetail?.celular  || item.contato?.celular  || null;

            const channelOrderNumber = detailData?.numeroLoja || item.numeroLoja || `BLING-${item.numero}`;
            const shippingFee = parseFloat(detailData?.transporte?.frete || 0);

            const realItems = detailData?.itens
              ? detailData.itens.map(i => ({
                  sku: i.codigo || `SKU-${i.id || item.numero}`,
                  name: i.descricao || `Produto #${i.codigo || item.numero}`,
                  qty: i.quantidade || 1,
                  unit_price: parseFloat(i.valor || 0)
                }))
              : [{ sku: `SKU-${item.numero}`, name: `Pedido Bling #${item.numero}`, qty: 1, unit_price: parseFloat(item.total || 0) }];

            try {
              const client = await db.upsertClient({
                bling_id: String(item.contato?.id || `BLING-CLI-${item.id}`),
                name: clientName,
                email: realEmail,
                phone: realPhone,
                mobile: realMobile,
                whatsapp: (realMobile || realPhone || '').replace(/\D/g, ''),
                document: doc,
                cep: realCep,
                city: realCity,
                state: realState,
                marketplace_origin: marketplace
              });

              await db.upsertOrder({
                bling_id: String(item.id),
                order_number: `${item.numero}`,
                channel_order_number: String(channelOrderNumber),
                client_id: client.id,
                total_amount: parseFloat(item.total || item.totalProdutos || 0),
                shipping_fee: shippingFee,
                status_bling: item.situacao?.valor === 0 ? 'Em Aberto' : (item.situacao?.valor === 9 ? 'Atendido' : 'Em Andamento'),
                stage_kanban: item.situacao?.valor === 0 ? 'novo_pedido' : 'em_acompanhamento',
                marketplace,
                vendor: vendorName,
                items_json: JSON.stringify(realItems),
                order_date: item.data ? `${item.data}T12:00:00.000Z` : new Date().toISOString()
              });

              synced++;
              console.log(`  ✅ Pedido #${item.numero} salvo com vendedor "${vendorName}"`);
            } catch (upsertErr) {
              console.error(`  ❌ Erro ao salvar pedido ${item.numero}:`, upsertErr.message);
              skipped++;
            }

            await new Promise(r => setTimeout(r, 200)); // Rate limit gentil
          }

          hasMore = response.data.length === 20;
          page++;
          if (hasMore) await new Promise(r => setTimeout(r, 300));
        }
      }

      console.log(`[Bling v3] fetchOrdersWithVendor concluído: ${synced} salvos, ${skipped} com erro.`);
      this.lastSync = new Date();
      return { synced, skipped };

    } catch (e) {
      console.error('[Bling v3 fetchOrdersWithVendor Error]', e);
      return { synced: 0, skipped: 0, error: e.message };
    }
  }


  async getStatus() {
    let logsCount = 0;
    try {
      if (db.getWebhookLogs) {
        const logs = await db.getWebhookLogs();
        logsCount = logs ? logs.length : 0;
      }
    } catch (e) {}

    return {
      connected: true,
      api_version: 'v3',
      client_id: this.clientId,
      last_sync: this.lastSync.toISOString(),
      webhooks_processed_today: logsCount
    };
  }

}

module.exports = new BlingService();
