# 📍 MapUsers

**Veja onde seus usuários estão no mundo — mapa interativo com autenticação JWT.**

![MapUsers Preview](https://img.shields.io/badge/Stack-React%20%7C%20Node.js%20%7C%20Leaflet-blue)
![License](https://img.shields.io/badge/License-MIT-green)

---

## ✨ Funcionalidades

- 🔐 **Autenticação** — Registro e login com JWT (token de 7 dias)
- 🗺️ **Mapa interativo** — OpenStreetMap com tema escuro (CartoDB Dark)
- 📌 **Marcar localização** — Clique no mapa ou use GPS do dispositivo
- 👥 **Ver todos os usuários** — Marcadores coloridos com popup de informações
- 🔄 **Atualização automática** — Mapa recarrega a cada 30 segundos
- 🖼️ **Foto de perfil** — Upload de imagem (armazenado em base64)
- 🔍 **Busca de usuários** — Filtre pelo nome na sidebar
- 📱 **Responsivo** — Funciona em mobile e desktop

---

## 🏗️ Estrutura do Projeto

```
mapusers/
├── backend/                  # API Node.js + Express
│   ├── middleware/
│   │   └── auth.js           # JWT middleware
│   ├── models/
│   │   └── db.js             # Banco em memória (substituível por PostgreSQL)
│   ├── routes/
│   │   ├── auth.js           # POST /register, POST /login
│   │   ├── locations.js      # GET/POST/DELETE /locations
│   │   └── users.js          # GET/PUT /users
│   ├── server.js             # Entry point
│   └── package.json
│
└── frontend/                 # React App
    ├── public/
    │   └── index.html
    └── src/
        ├── components/
        │   ├── ProfileModal.js   # Modal de edição de perfil
        │   ├── Toast.js          # Notificações temporárias
        │   └── UserSidebar.js    # Lista de usuários
        ├── contexts/
        │   └── AuthContext.js    # Estado global de autenticação
        ├── pages/
        │   ├── AuthPage.js       # Tela de login/cadastro
        │   └── MapPage.js        # Mapa principal
        ├── services/
        │   └── api.js            # Centraliza chamadas HTTP (axios)
        ├── App.js
        ├── App.css
        └── package.json
```

---

## 🚀 Como Rodar Localmente

### Pré-requisitos

- [Node.js](https://nodejs.org) versão 16 ou superior
- npm (vem com Node.js)

### 1. Clone o repositório

```bash
git clone https://github.com/seu-usuario/mapusers.git
cd mapusers
```

### 2. Instalar e iniciar o Backend

```bash
cd backend
npm install
npm start
```

O servidor iniciará em **http://localhost:3001**

Você verá no terminal:
```
🗺️  MapUsers API iniciada!
📡 Servidor rodando em http://localhost:3001
```

### 3. Instalar e iniciar o Frontend

Em outro terminal:

```bash
cd frontend
npm install
npm start
```

O app abrirá automaticamente em **http://localhost:3000**

---

## 🔌 API REST

### Autenticação

| Método | Endpoint             | Body                          | Descrição         |
|--------|----------------------|-------------------------------|-------------------|
| POST   | `/api/auth/register` | `{nome, email, senha}`        | Cadastrar usuário |
| POST   | `/api/auth/login`    | `{email, senha}`              | Fazer login       |

**Resposta de login/register:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": { "id": "uuid", "nome": "João", "email": "joao@email.com" }
}
```

### Localizações (requer Bearer Token)

| Método | Endpoint          | Body                        | Descrição                     |
|--------|-------------------|-----------------------------|-------------------------------|
| GET    | `/api/locations`  | —                           | Listar todas as localizações  |
| POST   | `/api/locations`  | `{latitude, longitude}`     | Salvar/atualizar localização  |
| DELETE | `/api/locations`  | —                           | Remover localização           |

### Usuários (requer Bearer Token)

| Método | Endpoint        | Body               | Descrição           |
|--------|-----------------|--------------------|---------------------|
| GET    | `/api/users/me` | —                  | Meu perfil          |
| PUT    | `/api/users/me` | `{nome?, avatar?}` | Atualizar perfil    |
| GET    | `/api/users`    | —                  | Listar todos        |

---

## 🗄️ Banco de Dados

Por padrão o projeto usa **banco em memória** (os dados são perdidos ao reiniciar o servidor).

### Migrar para PostgreSQL

1. Instale o PostgreSQL e crie um banco:
```sql
CREATE DATABASE mapusers;
```

2. Execute o schema:
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome VARCHAR(100) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  senha_hash VARCHAR(255) NOT NULL,
  avatar TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  latitude DECIMAL(10, 8) NOT NULL,
  longitude DECIMAL(11, 8) NOT NULL,
  data_atualizacao TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id)
);
```

3. Instale o driver:
```bash
cd backend
npm install pg
```

4. Substitua `models/db.js` por uma conexão com `pg` e atualize as rotas para usar `pool.query(...)` em vez de manipular arrays.

---

## ⚙️ Variáveis de Ambiente

Crie um arquivo `.env` na pasta `backend/`:

```env
PORT=3001
JWT_SECRET=sua_chave_secreta_muito_segura_aqui
# Para PostgreSQL:
# DATABASE_URL=postgresql://usuario:senha@localhost:5432/mapusers
```

---

## 🛠️ Tecnologias Utilizadas

**Frontend:**
- React 18
- React Leaflet + Leaflet.js (mapa interativo)
- Axios (HTTP client)
- CSS puro com variáveis customizadas

**Backend:**
- Node.js + Express
- bcryptjs (hash de senhas)
- jsonwebtoken (autenticação JWT)
- uuid (geração de IDs)

---

## 📋 Próximos Passos (Funcionalidades Extras)

- [ ] Chat entre usuários (WebSocket com Socket.io)
- [ ] Filtro por distância no mapa
- [ ] Notificações push quando usuário atualiza localização
- [ ] Histórico de localizações
- [ ] Migração para PostgreSQL com Prisma ORM
- [ ] Deploy com Docker Compose

---

## 📄 Licença

MIT — sinta-se livre para usar e modificar.
