/**
 * Middleware de autenticação JWT
 * Verifica o token Bearer em cada requisição protegida
 */

const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'mapusers_secret_key_2024_mude_em_producao';

/**
 * Gera um token JWT para o usuário
 * @param {Object} user - Objeto com id e email do usuário
 * @returns {string} Token JWT válido por 7 dias
 */
const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, email: user.email },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
};

/**
 * Middleware que valida o token JWT no header Authorization
 */
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer <token>

  if (!token) {
    return res.status(401).json({ error: 'Token de acesso requerido' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded; // Injeta dados do usuário na requisição
    next();
  } catch (err) {
    return res.status(403).json({ error: 'Token inválido ou expirado' });
  }
};

module.exports = { generateToken, authenticateToken };
