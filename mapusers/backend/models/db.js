/**
 * Banco de dados persistente em arquivo JSON
 * Os dados ficam salvos em backend/data/db.json
 * Sobrevive a reinicializações do servidor — nenhuma dependência extra.
 *
 * Para migrar para PostgreSQL no futuro, substitua as funções
 * load/save por queries SQL equivalentes.
 */

const fs   = require('fs');
const path = require('path');

const DATA_DIR  = path.join(__dirname, '..', 'data');
const DATA_FILE = path.join(DATA_DIR, 'db.json');

// Garante que a pasta data/ existe
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const EMPTY = { users: [], locations: [] };

// ─── Leitura ───────────────────────────────────────────────────────────────────
function load() {
  try {
    if (!fs.existsSync(DATA_FILE)) return EMPTY;
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(raw);
  } catch {
    return EMPTY;
  }
}

// ─── Escrita ───────────────────────────────────────────────────────────────────
function save(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
}

// ─── Proxy reativo ─────────────────────────────────────────────────────────────
// db.users e db.locations funcionam como arrays normais,
// mas cada leitura vem do arquivo e cada escrita persiste no disco.
const db = new Proxy({}, {
  get(_, key) {
    return load()[key];
  },
  set(_, key, value) {
    const current = load();
    current[key] = value;
    save(current);
    return true;
  }
});

module.exports = db;
