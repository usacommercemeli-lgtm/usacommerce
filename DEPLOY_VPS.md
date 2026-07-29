# 🖥️ Guia Oficial de Implantação em Servidor VPS (Linux Ubuntu / Debian)
## NavigatorUSA CRM - React 18 SPA + Node.js Express + Bling ERP v3

Este documento fornece as instruções passo a passo para implantar e executar o **NavigatorUSA CRM** em qualquer servidor **VPS (Virtual Private Server)** com alta disponibilidade (24/7), proxy reverso Nginx e certificado SSL HTTPS gratuito via Certbot.

---

## 🛠️ Requisitos Prévios do Servidor VPS
- **Sistema Operacional**: Ubuntu 22.04 LTS ou Ubuntu 24.04 LTS (Recomendado).
- **Recursos Mínimos**: 1 CPU vCore, 1GB RAM, 15GB SSD.
- **Acesso**: Terminal SSH com usuário `root` ou permissões `sudo`.

---

## 🚀 Passo 1: Atualizar o Sistema e Instalar o Node.js v20 LTS

Conecte-se ao seu servidor VPS via SSH e execute os seguintes comandos:

```bash
# 1. Atualizar repositórios do sistema
sudo apt update && sudo apt upgrade -y

# 2. Instalar dependências básicas
sudo apt install -y curl git build-essential nginx

# 3. Adicionar o repositório oficial do Node.js 20 LTS
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -

# 4. Instalar o Node.js e o npm
sudo apt install -y nodejs

# 5. Verificar a versão instalada (Deve ser v20.x.x)
node -v
npm -v
```

---

## 📦 Passo 2: Clonar ou Enviar o Projeto para a VPS

No servidor VPS, crie o diretório da aplicação e baixe/envie os arquivos do projeto:

```bash
# 1. Criar o diretório da aplicação
mkdir -p /var/www/navigator-usa
cd /var/www/navigator-usa

# 2. Clonar seu repositório Git (ou enviar via SFTP/SCP)
# git clone https://github.com/SEU_USUARIO/NavigatorUSA.git .

# 3. Instalar as dependências do Node.js
npm install
```

---

## 🔐 Passo 3: Configurar o Arquivo de Variáveis de Ambiente (`.env`)

Crie o arquivo `.env` na raiz do projeto (`/var/www/navigator-usa/.env`):

```bash
nano .env
```

Cole o seguinte conteúdo e ajuste suas chaves de API:

```env
PORT=3000
NODE_ENV=production
JWT_SECRET=SuaChaveSecretaSuperSegura2026USACommerce

# INTEGRAÇÃO BLING ERP v3
BLING_CLIENT_ID=087da4346136632ae6f7a2b34d0025911a17f087
BLING_CLIENT_SECRET=fc6b8ac100a36b30a0244ecee39d5cd973b2e12093beecbe9097b5ae9b21
BLING_ACCESS_TOKEN=fbe2453020ee4797b075a21ba401025e275223f4
BLING_REFRESH_TOKEN=062eb30cce2a09090c286515fe78f5062df183b5
```

Pressione `Ctrl + O` e depois `Enter` para salvar, e `Ctrl + X` para sair.

---

## ⚙️ Passo 4: Instalar e Configurar o PM2 (Process Manager)

O PM2 garante que sua aplicação continue rodando em segundo plano e reinicie automaticamente caso a VPS seja reiniciada.

```bash
# 1. Instalar o PM2 globalmente
sudo npm install -g pm2

# 2. Iniciar o servidor Node.js com o PM2
cd /var/www/navigator-usa
pm2 start backend/server.js --name "navigator-usa"

# 3. Configurar a inicialização automática do PM2 com o sistema
pm2 startup
# (Execute o comando indicado na tela pelo PM2)

# 4. Salvar o estado do PM2
pm2 save
```

Verifique o status do servidor executando:
```bash
pm2 status
```

---

## 🌐 Passo 5: Configurar o Nginx como Proxy Reverso

Para mapear seu domínio (ex: `crm.usacommerce.com.br`) ou IP da VPS para a aplicação na porta `3000`:

```bash
sudo nano /etc/nginx/sites-available/navigator-usa
```

Cole a configuração abaixo (substitua `seu-dominio.com.br` pelo seu domínio ou IP da VPS):

```nginx
server {
    listen 80;
    server_name seu-dominio.com.br www.seu-dominio.com.br;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

Ative o site no Nginx e reinicie o serviço:

```bash
sudo ln -s /etc/nginx/sites-available/navigator-usa /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

---

## 🔒 Passo 6: Instalar Certificado SSL HTTPS Gratuito (Certbot)

```bash
# 1. Instalar o Certbot e o plugin do Nginx
sudo apt install -y certbot python3-certbot-nginx

# 2. Emitir o certificado SSL automático para o seu domínio
sudo certbot --nginx -d seu-dominio.com.br
```

Siga as instruções na tela. O Certbot configurará o HTTPS automaticamente com renovação automática a cada 90 dias!

---

## 🎯 Conclusão & Comandos Úteis

Seu **NavigatorUSA CRM em React 18 SPA** está 100% ativo e rodando na VPS!

### Comandos de Manutenção Rápidos:
- **Ver logs da aplicação**: `pm2 logs navigator-usa`
- **Reiniciar o servidor**: `pm2 restart navigator-usa`
- **Ver status dos processos**: `pm2 status`
