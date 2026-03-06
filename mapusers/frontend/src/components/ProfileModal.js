import React, { useState, useRef } from 'react';
import { usersAPI } from '../services/api';
import './ProfileModal.css';

/**
 * Modal de perfil do usuário logado
 * Permite editar nome, foto e ver localização atual
 */
const ProfileModal = ({ user, myLocation, onClose, onUpdate, onLogout, showToast }) => {
  const [nome, setNome] = useState(user.nome);
  const [telefone, setTelefone] = useState(user.telefone || '');
  const [avatar, setAvatar] = useState(user.avatar);
  const [saving, setSaving] = useState(false);
  const fileRef = useRef();

  // ─── Upload de foto (converte para base64) ──────────────────────────────────
  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      showToast('Foto muito grande. Máximo 2MB', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => setAvatar(reader.result);
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    if (!nome.trim()) {
      showToast('Nome não pode ser vazio', 'error');
      return;
    }
    setSaving(true);
    try {
      const { data } = await usersAPI.updateMe({ nome: nome.trim(), avatar, telefone: telefone.trim() || null });
      onUpdate(data.user);
      showToast('Perfil atualizado!', 'success');
      onClose();
    } catch (err) {
      showToast(err.response?.data?.error || 'Erro ao salvar', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2>Meu Perfil</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <div className="modal-body">
          {/* Avatar */}
          <div className="profile-avatar-section">
            <div className="profile-avatar">
              {avatar
                ? <img src={avatar} alt={nome} />
                : <span>{nome.charAt(0).toUpperCase()}</span>
              }
              <button
                className="profile-avatar-edit"
                onClick={() => fileRef.current.click()}
                title="Alterar foto"
              >
                📷
              </button>
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={handlePhotoChange}
            />
            {avatar && (
              <button
                className="btn btn-danger btn-xs"
                onClick={() => setAvatar(null)}
              >
                Remover foto
              </button>
            )}
          </div>

          {/* Nome */}
          <div className="form-group">
            <label className="form-label">Nome</label>
            <input
              className="form-input"
              type="text"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Seu nome"
            />
          </div>

          {/* Email (somente leitura) */}
          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              className="form-input"
              type="email"
              value={user.email}
              readOnly
              style={{ opacity: 0.6, cursor: 'default' }}
            />
          </div>

          {/* Telefone */}
          <div className="form-group">
            <label className="form-label">Telefone <span className="label-optional">(opcional)</span></label>
            <input
              className="form-input"
              type="tel"
              value={telefone}
              onChange={(e) => setTelefone(e.target.value)}
              placeholder="(00) 00000-0000"
            />
          </div>

          {/* Localização atual */}
          {myLocation && (
            <div className="profile-location">
              <div className="profile-location-icon">📍</div>
              <div>
                <div className="profile-location-label">Localização registrada</div>
                {myLocation.endereco ? (
                  <div className="profile-location-address">{myLocation.endereco}</div>
                ) : (
                  <div className="profile-location-coords">
                    {parseFloat(myLocation.latitude).toFixed(6)}, {parseFloat(myLocation.longitude).toFixed(6)}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button
            className="btn btn-danger"
            onClick={() => { onClose(); onLogout(); }}
          >
            🚪 Sair
          </button>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-secondary" onClick={onClose}>
              Cancelar
            </button>
            <button
              className="btn btn-primary"
              onClick={handleSave}
              disabled={saving}
            >
              {saving ? <span className="loading-spinner-sm"></span> : 'Salvar'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileModal;
