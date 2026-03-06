import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import './AuthPage.css';

const AuthPage = () => {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [form, setForm] = useState({ nome: '', email: '', senha: '', telefone: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();

  const handleChange = (e) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (mode === 'login') {
        await login(form.email, form.senha);
      } else {
        if (!form.nome.trim()) {
          setError('Digite seu nome');
          return;
        }
        await register(form.nome, form.email, form.senha, form.telefone);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Algo deu errado. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const switchMode = () => {
    setMode(m => m === 'login' ? 'register' : 'login');
    setForm({ nome: '', email: '', senha: '', telefone: '' });
    setError('');
  };

  return (
    <div className="auth-page">
      {/* Background decorativo */}
      <div className="auth-bg">
        <div className="auth-bg-grid"></div>
        <div className="auth-bg-glow auth-bg-glow-1"></div>
        <div className="auth-bg-glow auth-bg-glow-2"></div>
      </div>

      {/* Painel lateral */}
      <div className="auth-hero">
        <div className="auth-hero-content">
          <div className="auth-brand">
            <span className="auth-brand-pin">📍</span>
            <h1>MapUsers</h1>
          </div>
          <p className="auth-tagline">
            Conecte-se ao mundo.<br />
            <em>Veja onde todos estão.</em>
          </p>
          <div className="auth-features">
            <div className="auth-feature">
              <span>🗺️</span>
              <span>Mapa interativo em tempo real</span>
            </div>
            <div className="auth-feature">
              <span>📌</span>
              <span>Marque sua localização com um clique</span>
            </div>
            <div className="auth-feature">
              <span>👥</span>
              <span>Veja todos os usuários no mapa</span>
            </div>
          </div>
        </div>
        {/* Mini mapa decorativo */}
        <div className="auth-map-preview">
          <div className="map-dot map-dot-1"></div>
          <div className="map-dot map-dot-2"></div>
          <div className="map-dot map-dot-3"></div>
          <div className="map-dot map-dot-4"></div>
          <div className="map-line map-line-1"></div>
          <div className="map-line map-line-2"></div>
        </div>
      </div>

      {/* Formulário */}
      <div className="auth-form-side">
        <div className="auth-card">
          <div className="auth-card-header">
            <h2>{mode === 'login' ? 'Bem-vindo de volta' : 'Criar conta'}</h2>
            <p>{mode === 'login'
              ? 'Entre para ver o mapa de usuários'
              : 'Cadastre-se e coloque-se no mapa'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            {mode === 'register' && (
              <div className="form-group" style={{ animation: 'fadeIn 0.3s ease' }}>
                <label className="form-label">Nome</label>
                <input
                  className="form-input"
                  type="text"
                  name="nome"
                  value={form.nome}
                  onChange={handleChange}
                  placeholder="Seu nome completo"
                  autoFocus
                  required
                />
              </div>
            )}

            {mode === 'register' && (
              <div className="form-group" style={{ animation: 'fadeIn 0.3s ease' }}>
                <label className="form-label">Telefone <span className="label-optional">(opcional)</span></label>
                <input
                  className="form-input"
                  type="tel"
                  name="telefone"
                  value={form.telefone}
                  onChange={handleChange}
                  placeholder="(00) 00000-0000"
                />
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Email</label>
              <input
                className="form-input"
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="seu@email.com"
                autoFocus={mode === 'login'}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Senha</label>
              <input
                className="form-input"
                type="password"
                name="senha"
                value={form.senha}
                onChange={handleChange}
                placeholder={mode === 'register' ? 'Mínimo 6 caracteres' : '••••••••'}
                required
              />
            </div>

            {error && (
              <div className="auth-error">
                <span>⚠️</span> {error}
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary btn-full auth-submit"
              disabled={loading}
            >
              {loading ? (
                <span className="loading-spinner"></span>
              ) : (
                mode === 'login' ? 'Entrar no mapa →' : 'Criar conta →'
              )}
            </button>
          </form>

          <div className="auth-switch">
            {mode === 'login' ? 'Não tem conta?' : 'Já tem conta?'}
            <button onClick={switchMode} className="auth-switch-btn">
              {mode === 'login' ? 'Cadastre-se grátis' : 'Fazer login'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
