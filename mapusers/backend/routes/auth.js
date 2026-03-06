/**
 * Rotas de autenticação
 * POST /api/auth/register - Cadastrar novo usuário
 * POST /api/auth/login    - Login com email e senha
 */

const express = require('express');
const bcrypt  = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const router  = express.Router();
const db      = require('../models/db');
const { generateToken } = require('../middleware/auth');

// ─── Cadastro ──────────────────────────────────────────────────────────────────
router.post('/register', async (req, res) => {
  try {
    const { nome, email, senha, telefone } = req.body;

    if (!nome || !email || !senha) {
      return res.status(400).json({ error: 'Nome, email e senha são obrigatórios' });
    }
    if (senha.length < 6) {
      return res.status(400).json({ error: 'Senha deve ter pelo menos 6 caracteres' });
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: 'Email inválido' });
    }

    const users = db.users;
    if (users.find(u => u.email === email.toLowerCase().trim())) {
      return res.status(409).json({ error: 'Este email já está cadastrado' });
    }

    const senha_hash = await bcrypt.hash(senha, 12);

    const newUser = {
      id: uuidv4(),
      nome: nome.trim(),
      email: email.toLowerCase().trim(),
      senha_hash,
      telefone: telefone ? telefone.trim() : null,
      avatar: null,
      created_at: new Date().toISOString()
    };

    // Lê array, adiciona, salva de volta no arquivo
    users.push(newUser);
    db.users = users;

    const token = generateToken(newUser);
    const { senha_hash: _, ...userSafe } = newUser;

    res.status(201).json({ message: 'Usuário cadastrado com sucesso!', token, user: userSafe });

  } catch (err) {
    console.error('Erro no registro:', err);
    res.status(500).json({ error: 'Erro ao cadastrar usuário' });
  }
});

// ─── Login ─────────────────────────────────────────────────────────────────────
router.post('/login', async (req, res) => {
  try {
    const { email, senha } = req.body;

    if (!email || !senha) {
      return res.status(400).json({ error: 'Email e senha são obrigatórios' });
    }

    const users     = db.users;
    const locations = db.locations;

    const user = users.find(u => u.email === email.toLowerCase().trim());
    if (!user) {
      return res.status(401).json({ error: 'Email ou senha incorretos' });
    }

    const senhaCorreta = await bcrypt.compare(senha, user.senha_hash);
    if (!senhaCorreta) {
      return res.status(401).json({ error: 'Email ou senha incorretos' });
    }

    const location = locations.find(l => l.user_id === user.id) || null;
    const token    = generateToken(user);
    const { senha_hash: _, ...userSafe } = user;

    res.json({ message: 'Login realizado com sucesso!', token, user: userSafe, location });

  } catch (err) {
    console.error('Erro no login:', err);
    res.status(500).json({ error: 'Erro ao fazer login' });
  }
});

module.exports = router;
