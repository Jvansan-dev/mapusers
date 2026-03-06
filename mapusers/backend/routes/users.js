/**
 * Rotas de usuários
 * GET  /api/users/me  - Perfil do usuário logado
 * PUT  /api/users/me  - Atualizar perfil (nome, telefone, avatar)
 * GET  /api/users     - Listar todos os usuários
 */

const express = require('express');
const router  = express.Router();
const db      = require('../models/db');

// ─── Perfil do usuário logado ──────────────────────────────────────────────────
router.get('/me', (req, res) => {
  try {
    const users = db.users;
    const user  = users.find(u => u.id === req.user.id);
    if (!user) return res.status(404).json({ error: 'Usuário não encontrado' });

    const { senha_hash: _, ...userSafe } = user;
    const location = db.locations.find(l => l.user_id === user.id) || null;

    res.json({ user: userSafe, location });
  } catch (err) {
    res.status(500).json({ error: 'Erro ao buscar perfil' });
  }
});

// ─── Atualizar perfil ──────────────────────────────────────────────────────────
router.put('/me', (req, res) => {
  try {
    const { nome, avatar, telefone } = req.body;
    const users      = db.users;
    const userIndex  = users.findIndex(u => u.id === req.user.id);

    if (userIndex === -1) return res.status(404).json({ error: 'Usuário não encontrado' });

    if (nome)              users[userIndex].nome     = nome.trim();
    if (avatar !== undefined) users[userIndex].avatar = avatar;
    if (telefone !== undefined) users[userIndex].telefone = telefone ? telefone.trim() : null;

    db.users = users; // persiste no arquivo

    const { senha_hash: _, ...userSafe } = users[userIndex];
    res.json({ message: 'Perfil atualizado!', user: userSafe });
  } catch (err) {
    res.status(500).json({ error: 'Erro ao atualizar perfil' });
  }
});

// ─── Listar todos ──────────────────────────────────────────────────────────────
router.get('/', (req, res) => {
  try {
    const locations = db.locations;
    const users = db.users.map(u => {
      const { senha_hash: _, ...userSafe } = u;
      return { ...userSafe, hasLocation: !!locations.find(l => l.user_id === u.id) };
    });
    res.json({ users });
  } catch (err) {
    res.status(500).json({ error: 'Erro ao listar usuários' });
  }
});

module.exports = router;
