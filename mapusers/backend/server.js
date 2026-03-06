/**
 * MapUsers - Backend API
 * Servidor Express com autenticação JWT e persistência em memória
 * (Para produção, substituir por PostgreSQL/MongoDB)
 */

const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/auth');
const locationRoutes = require('./routes/locations');
const userRoutes = require('./routes/users');
const { authenticateToken } = require('./middleware/auth');

const app = express();
const PORT = process.env.PORT || 3001;

// ─── Middlewares ───────────────────────────────────────────────────────────────
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:5173', 'http://127.0.0.1:5173'],
  credentials: true
}));
app.use(express.json({ limit: '10mb' })); // Suporta fotos de perfil em base64

// ─── Rotas públicas ────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);

// ─── Rotas protegidas (requerem JWT) ──────────────────────────────────────────
app.use('/api/locations', authenticateToken, locationRoutes);
app.use('/api/users', authenticateToken, userRoutes);

// ─── Health check ──────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'MapUsers API rodando!', timestamp: new Date().toISOString() });
});

// ─── Tratamento de erros globais ──────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('Erro:', err.message);
  res.status(500).json({ error: 'Erro interno do servidor' });
});

app.listen(PORT, () => {
  console.log(`\n🗺️  MapUsers API iniciada!`);
  console.log(`📡 Servidor rodando em http://localhost:${PORT}`);
  console.log(`🔑 Endpoints disponíveis:`);
  console.log(`   POST /api/auth/register`);
  console.log(`   POST /api/auth/login`);
  console.log(`   GET  /api/locations`);
  console.log(`   POST /api/locations`);
  console.log(`   GET  /api/users/me\n`);
});

module.exports = app;
