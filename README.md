# NavigatorUSA - CRM Comercial & Integração Bling ERP v3
**Sistema sob medida para a USA COMMERCE (Otimizado para Tablet Android em Vendas de Marketplace)**

---

## 📌 Visão Geral da Arquitetura

O **NavigatorUSA** é uma plataforma CRM Comercial desenvolvida sob medida para a operação de campo e pós-venda da **USA COMMERCE**. O sistema integra-se diretamente ao **Bling ERP (API v3)** para capturar pedidos e contatos vindos de marketplaces (Mercado Livre, Amazon, Shopee, Magalu) e fornece uma experiência fluida para os operadores em **tablets Android em orientação Landscape (Horizontal)**.

---

## 🏛️ 1. Arquitetura Técnica Recomendada

```
                                +-----------------------+
                                |  Marketplaces (ML,    |
                                |  Amazon, Shopee, etc.)|
                                +-----------+-----------+
                                            |
                                            v
                                +-----------------------+
                                |    Bling ERP (v3)     |
                                +-----------+-----------+
                                            |  Webhooks / REST API v3
                                            v
+---------------------------------------------------------------------------------+
|                                 NavigatorUSA                                    |
|                                                                                 |
|  +------------------------+      +--------------------+      +---------------+  |
|  | Webhook Receiver &     | <--> | SQLite / Postgres  | <--> | Push Service  |  |
|  | Bling API v3 Worker    |      | Database (Prisma)  |      | (VAPID / Web) |  |
|  +-----------+------------+      +---------+----------+      +-------+-------+  |
|              |                             |                         |          |
|              +-----------------------------+-------------------------+          |
|                                            | API REST / WebSockets              |
|                                            v                                    |
|                       +-----------------------------------------+               |
|                       |    App Frontend (Tablet Android UI)     |               |
|                       |  - Pipeline Kanban (5 Estágios)         |               |
|                       |  - Agenda (Dia/Semana/Mês)              |               |
|                       |  - Suporte Offline (IndexedDB / PWA)    |               |
|                       +-----------------------------------------+               |
+---------------------------------------------------------------------------------+
```

### Componentes Chave:
- **Frontend App (Tablet Android)**:
  - **Interface Touch-friendly**: Orientação Landscape, alvos de toque com no mínimo `48px`, tipografia escalada e layout sem necessidade de zoom.
  - **Estilo & UX**: Tema escuro corporativo com Glassmorphism, badges coloridos para marketplaces e badges de urgência de pós-venda.
  - **Offline First**: Cache local em `IndexedDB`/`LocalStorage` com reconexão automática e sincronização transparente de alterações efetuadas em campo.
- **Backend API**:
  - **Node.js / Express**: REST API performática com suporte a renovação de tokens OAuth2 do Bling v3 (`refresh_token`).
  - **Webhook Listener**: Endpoint seguro para processar eventos do Bling (`pedido.adicionado`, `pedido.alterado`).
- **Banco de Dados**:
  - Modelagem relacional otimizada para `clients`, `orders`, `commitments` e `sync_logs`.

---

## 🗄️ 2. Estrutura do Banco de Dados (Schema SQL)

O schema relacional está disponível em `backend/database/schema.sql`.

---

## 🔌 3. Endpoints da API

### **Integração Bling v3**
| Método | Endpoint | Descrição |
| :--- | :--- | :--- |
| `POST` | `/api/v1/webhooks/bling` | Receiver de eventos de pedidos/clientes enviados pelo Bling |
| `POST` | `/api/v1/bling/sync` | Força sincronização manual por Polling |
| `GET` | `/api/v1/bling/status` | Retorna o estado da conexão OAuth2 e estatísticas de sync |

### **Pipeline & Clientes**
| Método | Endpoint | Descrição |
| :--- | :--- | :--- |
| `GET` | `/api/v1/clients` | Consulta clientes com filtros por busca, marketplace e período |
| `GET` | `/api/v1/pipeline` | Retorna pedidos agrupados por colunas do Kanban |
| `PATCH` | `/api/v1/pipeline/orders/:id/stage` | Atualiza o estágio do pedido no Kanban |

### **Agenda & Notificações**
| Método | Endpoint | Descrição |
| :--- | :--- | :--- |
| `GET` | `/api/v1/commitments` | Lista compromissos filtrando por data ou cliente |
| `POST` | `/api/v1/commitments` | Cria lembrete, chamada ou mensagem de acompanhamento |
| `PATCH` | `/api/v1/commitments/:id/status` | Altera status do compromisso (Concluído/Pendente) |

---

## 🚀 4. Como Executar o Projeto

1. **Abrir a Aplicação Web (Frontend)**:
   - Abra o arquivo `frontend/index.html` em qualquer navegador web ou no browser do Tablet Android.
   - Utilize a simulação interativa de Webhooks do Bling para gerar e sincronizar novos pedidos em tempo real.

2. **Iniciar o Servidor Node.js (Backend)**:
   ```bash
   npm install
   npm start
   ```
