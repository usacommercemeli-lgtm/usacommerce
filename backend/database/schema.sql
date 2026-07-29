-- ==========================================================================
-- Schema DDL - NavigatorUSA CRM Database
-- Autenticação e Controle de Acesso Baseado em Perfis (RBAC)
-- ==========================================================================

-- Enum Role para Perfis de Acesso
CREATE TYPE user_role AS ENUM ('GERENTE', 'SUPERVISOR', 'VENDEDOR');

-- Tabela de Equipes Comerciais
CREATE TABLE IF NOT EXISTS equipes (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de Usuários / Operadores
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role user_role NOT NULL DEFAULT 'VENDEDOR',
    equipe_id VARCHAR(50) REFERENCES equipes(id) ON DELETE SET NULL,
    avatar_url VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Demais Tabelas Existentes
CREATE TABLE IF NOT EXISTS clients (
    id VARCHAR(50) PRIMARY KEY,
    bling_id VARCHAR(50) UNIQUE,
    name VARCHAR(120) NOT NULL,
    email VARCHAR(150),
    phone VARCHAR(30),
    whatsapp VARCHAR(30),
    document VARCHAR(30),
    cep VARCHAR(15),
    city VARCHAR(80),
    state VARCHAR(10),
    marketplace_origin VARCHAR(50),
    owner_user_id VARCHAR(50) REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS orders (
    id VARCHAR(50) PRIMARY KEY,
    bling_id VARCHAR(50) UNIQUE,
    order_number VARCHAR(30) NOT NULL,
    channel_order_number VARCHAR(50),
    client_id VARCHAR(50) REFERENCES clients(id) ON DELETE CASCADE,
    vendor_user_id VARCHAR(50) REFERENCES users(id),
    total_amount NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    shipping_fee NUMERIC(10, 2) DEFAULT 0.00,
    status_bling VARCHAR(50),
    stage_kanban VARCHAR(50) DEFAULT 'novo_pedido',
    marketplace VARCHAR(50) NOT NULL,
    vendor VARCHAR(100),
    items_json TEXT,
    order_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS commitments (
    id VARCHAR(50) PRIMARY KEY,
    client_id VARCHAR(50) REFERENCES clients(id) ON DELETE CASCADE,
    order_id VARCHAR(50) REFERENCES orders(id) ON DELETE SET NULL,
    assigned_user_id VARCHAR(50) REFERENCES users(id),
    title VARCHAR(150) NOT NULL,
    description TEXT,
    commitment_type VARCHAR(50) DEFAULT 'mensagens',
    scheduled_at TIMESTAMP WITH TIME ZONE NOT NULL,
    status VARCHAR(30) DEFAULT 'pendente',
    priority VARCHAR(20) DEFAULT 'media',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de Produtos / Catálogo Bling ERP
CREATE TABLE IF NOT EXISTS products (
    id VARCHAR(50) PRIMARY KEY,
    bling_id VARCHAR(50) UNIQUE,
    sku VARCHAR(50),
    name VARCHAR(255) NOT NULL,
    price NUMERIC(12, 2) DEFAULT 0.00,
    cost_price NUMERIC(12, 2) DEFAULT 0.00,
    stock_quantity NUMERIC(12, 2) DEFAULT 0.00,
    category VARCHAR(100),
    brand VARCHAR(100),
    unit VARCHAR(20) DEFAULT 'UN',
    image_url TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
