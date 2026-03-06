import React, { useState, useEffect, useCallback, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents, ZoomControl } from 'react-leaflet';
import L from 'leaflet';
import { useAuth } from '../contexts/AuthContext';
import { locationsAPI, usersAPI, reverseGeocode } from '../services/api';
import UserSidebar from '../components/UserSidebar';
import ProfileModal from '../components/ProfileModal';
import Toast from '../components/Toast';
import 'leaflet/dist/leaflet.css';
import './MapPage.css';

// ─── Ícones customizados dos marcadores ───────────────────────────────────────
const createMarkerIcon = (isCurrentUser, avatar, name) => {
  const initials = name ? name.charAt(0).toUpperCase() : '?';
  const color = isCurrentUser ? '#3b82f6' : '#10b981';
  const borderColor = isCurrentUser ? '#60a5fa' : '#34d399';

  const html = avatar
    ? `<div class="marker-wrapper ${isCurrentUser ? 'marker-me' : ''}">
         <img src="${avatar}" class="marker-avatar" alt="${name}" />
         <div class="marker-pulse"></div>
       </div>`
    : `<div class="marker-wrapper ${isCurrentUser ? 'marker-me' : ''}">
         <div class="marker-initial" style="background:${color};border-color:${borderColor}">${initials}</div>
         <div class="marker-pulse" style="background:${color}20;border-color:${color}40"></div>
       </div>`;

  return L.divIcon({
    html,
    className: '',
    iconSize: [44, 52],
    iconAnchor: [22, 52],
    popupAnchor: [0, -54],
  });
};

// ─── Componente para capturar cliques no mapa ─────────────────────────────────
const MapClickHandler = ({ onMapClick, enabled }) => {
  useMapEvents({
    click: (e) => {
      if (enabled) {
        onMapClick(e.latlng.lat, e.latlng.lng);
      }
    }
  });
  return null;
};

// ─── Formato de data legível ──────────────────────────────────────────────────
const formatDate = (iso) => {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('pt-BR', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
};

// ─── Componente principal ─────────────────────────────────────────────────────
const MapPage = () => {
  const { user, logout, updateUser } = useAuth();
  const [locations, setLocations] = useState([]);
  const [myLocation, setMyLocation] = useState(null);
  const [placingMode, setPlacingMode] = useState(false); // Modo de colocar marcador
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [loadingGPS, setLoadingGPS] = useState(false);
  const [mapCenter, setMapCenter] = useState([-15.7801, -47.9292]); // Brasil
  const [mapZoom, setMapZoom] = useState(4);
  const mapRef = useRef(null);

  // Carrega localizações ao iniciar
  const fetchLocations = useCallback(async () => {
    try {
      const { data } = await locationsAPI.getAll();
      setLocations(data.locations || []);

      // Detecta localização do usuário logado
      const mine = data.locations.find(l => l.user_id === user.id);
      if (mine) setMyLocation(mine);
    } catch (err) {
      showToast('Erro ao carregar localizações', 'error');
    }
  }, [user.id]);

  useEffect(() => {
    fetchLocations();
    // Atualiza a cada 30 segundos
    const interval = setInterval(fetchLocations, 30000);
    return () => clearInterval(interval);
  }, [fetchLocations]);

  const showToast = (message, type = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  // ─── Salvar localização ──────────────────────────────────────────────────────
  const saveLocation = async (lat, lng) => {
    try {
      setPlacingMode(false); // Sai do modo antes de qualquer await

      // Geocodificação reversa: busca endereço, mas nunca bloqueia o save
      let endereco = null;
      try {
        showToast('🔍 Buscando endereço...', 'info');
        endereco = await reverseGeocode(lat, lng);
      } catch {
        // ignora falha — salva mesmo sem endereço
      }

      await locationsAPI.save({ latitude: lat, longitude: lng, endereco });
      await fetchLocations();
      showToast('📌 Localização salva com sucesso!', 'success');
    } catch (err) {
      showToast(err.response?.data?.error || 'Erro ao salvar localização', 'error');
    }
  };

  // ─── GPS ─────────────────────────────────────────────────────────────────────
  const useGPS = () => {
    if (!navigator.geolocation) {
      showToast('GPS não disponível neste navegador', 'error');
      return;
    }
    setLoadingGPS(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        await saveLocation(latitude, longitude);
        // Centraliza no mapa
        if (mapRef.current) {
          mapRef.current.setView([latitude, longitude], 14);
        }
        setLoadingGPS(false);
      },
      (err) => {
        setLoadingGPS(false);
        showToast('Não foi possível obter sua localização GPS', 'error');
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  // ─── Remover localização ─────────────────────────────────────────────────────
  const removeLocation = async () => {
    try {
      await locationsAPI.delete();
      setMyLocation(null);
      setLocations(prev => prev.filter(l => l.user_id !== user.id));
      showToast('Localização removida', 'info');
    } catch (err) {
      showToast('Erro ao remover localização', 'error');
    }
  };

  // ─── Ir para minha localização ───────────────────────────────────────────────
  const goToMyLocation = () => {
    if (myLocation && mapRef.current) {
      mapRef.current.setView([myLocation.latitude, myLocation.longitude], 14);
    }
  };

  return (
    <div className="map-page">
      {/* ─── Header ──────────────────────────────────────────────────────────── */}
      <header className="map-header">
        <div className="map-header-left">
          <button
            className="map-menu-btn"
            onClick={() => setSidebarOpen(true)}
            title="Ver usuários"
          >
            <span className="menu-icon">☰</span>
            <span className="menu-badge">{locations.length}</span>
          </button>
          <div className="map-brand">
            <span>📍</span>
            <span>MapUsers</span>
          </div>
        </div>

        <div className="map-header-center">
          {placingMode && (
            <div className="placing-hint">
              <span className="placing-dot"></span>
              Clique no mapa para marcar sua localização
            </div>
          )}
        </div>

        <div className="map-header-right">
          <button
            className={`btn ${placingMode ? 'btn-primary' : 'btn-secondary'} btn-sm`}
            onClick={() => setPlacingMode(!placingMode)}
            title={placingMode ? 'Cancelar' : 'Marcar localização no mapa'}
          >
            {placingMode ? '✕ Cancelar' : '📌 Marcar no mapa'}
          </button>

          <button
            className="btn btn-secondary btn-sm"
            onClick={useGPS}
            disabled={loadingGPS}
            title="Usar GPS"
          >
            {loadingGPS
              ? <span className="loading-spinner-sm"></span>
              : '🎯 Usar GPS'}
          </button>

          <button
            className="map-avatar-btn"
            onClick={() => setProfileOpen(true)}
            title="Meu perfil"
          >
            {user.avatar
              ? <img src={user.avatar} alt={user.nome} />
              : <span>{user.nome.charAt(0).toUpperCase()}</span>
            }
          </button>
        </div>
      </header>

      {/* ─── Mapa ────────────────────────────────────────────────────────────── */}
      <div className="map-container-wrapper">
        <MapContainer
          center={mapCenter}
          zoom={mapZoom}
          zoomControl={false}
          className={`map-leaflet ${placingMode ? 'map-placing' : ''}`}
          ref={mapRef}
        >
          {/* Tile Layer - OpenStreetMap tema escuro via Stadia */}
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
            maxZoom={19}
          />

          <ZoomControl position="bottomright" />
          <MapClickHandler onMapClick={saveLocation} enabled={placingMode} />

          {/* Marcadores de todos os usuários */}
          {locations.map((loc) => {
            const isMe = loc.user_id === user.id;
            const markerIcon = createMarkerIcon(isMe, loc.user?.avatar, loc.user?.nome);

            return (
              <Marker
                key={loc.id}
                position={[loc.latitude, loc.longitude]}
                icon={markerIcon}
              >
                <Popup className="custom-popup">
                  <div className="popup-content">
                    <div className="popup-avatar">
                      {loc.user?.avatar
                        ? <img src={loc.user.avatar} alt={loc.user.nome} />
                        : <span>{loc.user?.nome?.charAt(0).toUpperCase()}</span>
                      }
                    </div>
                    <div className="popup-info">
                      <div className="popup-name">
                        {loc.user?.nome}
                        {isMe && <span className="popup-me-badge">Você</span>}
                      </div>
                      <div className="popup-email">{loc.user?.email}</div>
                      {loc.user?.telefone && (
                        <div className="popup-phone">📞 {loc.user.telefone}</div>
                      )}
                      {loc.endereco ? (
                        <div className="popup-address">
                          📍 {loc.endereco}
                        </div>
                      ) : (
                        <div className="popup-coords">
                          {loc.latitude.toFixed(4)}, {loc.longitude.toFixed(4)}
                        </div>
                      )}
                      <div className="popup-date">
                        📅 {formatDate(loc.data_atualizacao)}
                      </div>
                      {isMe && (
                        <button
                          className="btn btn-danger btn-xs"
                          onClick={removeLocation}
                        >
                          🗑️ Remover localização
                        </button>
                      )}
                    </div>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>

        {/* Controles flutuantes */}
        <div className="map-controls">
          {myLocation && (
            <button
              className="map-control-btn"
              onClick={goToMyLocation}
              title="Ir para minha localização"
            >
              🏠
            </button>
          )}
          <button
            className="map-control-btn"
            onClick={fetchLocations}
            title="Atualizar mapa"
          >
            🔄
          </button>
        </div>

        {/* Legenda */}
        <div className="map-legend">
          <div className="legend-item">
            <div className="legend-dot legend-dot-me"></div>
            <span>Você</span>
          </div>
          <div className="legend-item">
            <div className="legend-dot legend-dot-other"></div>
            <span>Outros usuários</span>
          </div>
          <div className="legend-count">
            {locations.length} usuário{locations.length !== 1 ? 's' : ''} no mapa
          </div>
        </div>
      </div>

      {/* ─── Sidebar de usuários ──────────────────────────────────────────────── */}
      <UserSidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        locations={locations}
        currentUserId={user.id}
        onUserClick={(loc) => {
          setSidebarOpen(false);
          if (mapRef.current) {
            mapRef.current.setView([loc.latitude, loc.longitude], 14);
          }
        }}
      />

      {/* ─── Modal de perfil ──────────────────────────────────────────────────── */}
      {profileOpen && (
        <ProfileModal
          user={user}
          myLocation={myLocation}
          onClose={() => setProfileOpen(false)}
          onUpdate={updateUser}
          onLogout={logout}
          showToast={showToast}
        />
      )}

      {/* ─── Toast ───────────────────────────────────────────────────────────── */}
      {toast && <Toast message={toast.message} type={toast.type} />}
    </div>
  );
};

export default MapPage;
