import React, { useState } from 'react';
import './UserSidebar.css';

/**
 * Sidebar que lista todos os usuários com localização
 */
const UserSidebar = ({ open, onClose, locations, currentUserId, onUserClick }) => {
  const [search, setSearch] = useState('');

  const filtered = locations.filter(loc =>
    loc.user?.nome?.toLowerCase().includes(search.toLowerCase()) ||
    loc.user?.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      {/* Overlay */}
      {open && <div className="sidebar-overlay" onClick={onClose} />}

      <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
        <div className="sidebar-header">
          <div>
            <h2 className="sidebar-title">Usuários no mapa</h2>
            <p className="sidebar-subtitle">{locations.length} localização{locations.length !== 1 ? 'ões' : ''} registrada{locations.length !== 1 ? 's' : ''}</p>
          </div>
          <button className="sidebar-close" onClick={onClose}>✕</button>
        </div>

        {/* Busca */}
        <div className="sidebar-search">
          <span className="search-icon">🔍</span>
          <input
            className="form-input sidebar-input"
            type="text"
            placeholder="Buscar usuário..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Lista */}
        <div className="sidebar-list">
          {filtered.length === 0 ? (
            <div className="sidebar-empty">
              {search ? 'Nenhum usuário encontrado' : 'Nenhuma localização registrada ainda'}
            </div>
          ) : (
            filtered.map((loc) => {
              const isMe = loc.user_id === currentUserId;
              return (
                <button
                  key={loc.id}
                  className={`user-card ${isMe ? 'user-card-me' : ''}`}
                  onClick={() => onUserClick(loc)}
                >
                  <div className="user-card-avatar">
                    {loc.user?.avatar
                      ? <img src={loc.user.avatar} alt={loc.user.nome} />
                      : <span>{loc.user?.nome?.charAt(0).toUpperCase()}</span>
                    }
                    {isMe && <div className="user-card-me-dot"></div>}
                  </div>
                  <div className="user-card-info">
                    <div className="user-card-name">
                      {loc.user?.nome}
                      {isMe && <span className="user-me-tag">você</span>}
                    </div>
                    <div className="user-card-coords">
                      {loc.endereco
                        ? loc.endereco.split(',').slice(0, 2).join(',')
                        : `${parseFloat(loc.latitude).toFixed(3)}, ${parseFloat(loc.longitude).toFixed(3)}`
                      }
                    </div>
                  </div>
                  <div className="user-card-arrow">→</div>
                </button>
              );
            })
          )}
        </div>
      </aside>
    </>
  );
};

export default UserSidebar;
