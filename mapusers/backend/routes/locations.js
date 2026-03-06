/**
 * Rotas de localização
 * GET    /api/locations  - Listar todas as localizações com dados dos usuários
 * POST   /api/locations  - Salvar/atualizar localização do usuário logado
 * DELETE /api/locations  - Remover localização do usuário logado
 */

const express = require('express');
const { v4: uuidv4 } = require('uuid');
const router  = express.Router();
const db      = require('../models/db');

// ─── Listar todas ──────────────────────────────────────────────────────────────
router.get('/', (req, res) => {
  try {
    const users     = db.users;
    const locations = db.locations;

    const locationsWithUsers = locations.map(loc => {
      const user = users.find(u => u.id === loc.user_id);
      if (!user) return null;
      const { senha_hash: _, ...userSafe } = user;
      return { ...loc, user: userSafe };
    }).filter(Boolean);

    res.json({ locations: locationsWithUsers });
  } catch (err) {
    console.error('Erro ao listar localizações:', err);
    res.status(500).json({ error: 'Erro ao buscar localizações' });
  }
});

// ─── Salvar/atualizar ──────────────────────────────────────────────────────────
router.post('/', (req, res) => {
  try {
    const { latitude, longitude, endereco } = req.body;
    const userId = req.user.id;

    if (latitude === undefined || longitude === undefined) {
      return res.status(400).json({ error: 'Latitude e longitude são obrigatórios' });
    }

    const lat = parseFloat(latitude);
    const lng = parseFloat(longitude);

    if (isNaN(lat) || isNaN(lng)) {
      return res.status(400).json({ error: 'Coordenadas inválidas' });
    }
    if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      return res.status(400).json({ error: 'Coordenadas fora do intervalo válido' });
    }

    const locations = db.locations;
    const existingIndex = locations.findIndex(l => l.user_id === userId);

    if (existingIndex >= 0) {
      locations[existingIndex] = {
        ...locations[existingIndex],
        latitude: lat,
        longitude: lng,
        endereco: endereco || null,
        data_atualizacao: new Date().toISOString()
      };
      db.locations = locations;
      return res.json({ message: 'Localização atualizada!', location: locations[existingIndex] });
    }

    const newLocation = {
      id: uuidv4(),
      user_id: userId,
      latitude: lat,
      longitude: lng,
      endereco: endereco || null,
      data_atualizacao: new Date().toISOString()
    };

    locations.push(newLocation);
    db.locations = locations;

    res.status(201).json({ message: 'Localização salva!', location: newLocation });

  } catch (err) {
    console.error('Erro ao salvar localização:', err);
    res.status(500).json({ error: 'Erro ao salvar localização' });
  }
});

// ─── Remover ───────────────────────────────────────────────────────────────────
router.delete('/', (req, res) => {
  try {
    const userId  = req.user.id;
    const locations = db.locations;
    const index   = locations.findIndex(l => l.user_id === userId);

    if (index === -1) {
      return res.status(404).json({ error: 'Localização não encontrada' });
    }

    locations.splice(index, 1);
    db.locations = locations;

    res.json({ message: 'Localização removida!' });
  } catch (err) {
    res.status(500).json({ error: 'Erro ao remover localização' });
  }
});

module.exports = router;
