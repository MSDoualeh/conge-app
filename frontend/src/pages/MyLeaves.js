import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'sonner';
import Layout from '../components/Layout';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function authHeader() {
  return { Authorization: `Bearer ${localStorage.getItem('token')}` };
}

function StatusBadge({ status }) {
  const map = {
    en_attente: ['status-badge status-pending', 'En attente'],
    approuve: ['status-badge status-approved', 'Approuvé'],
    rejete: ['status-badge status-rejected', 'Rejeté'],
    annule: ['status-badge status-cancelled', 'Annulé'],
  };
  const [cls, label] = map[status] || ['status-badge', status];
  return <span className={cls}>{label}</span>;
}

export default function MyLeaves({ user, onLogout }) {
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  const [balances, setBalances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelId, setCancelId] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [reqRes, balRes] = await Promise.all([
        axios.get(`${API}/leave-requests`, { headers: authHeader() }),
        axios.get(`${API}/leave-balance/${user.id}`, { headers: authHeader() }),
      ]);
      setRequests(reqRes.data);
      setBalances(balRes.data);
    } catch {
      toast.error('Erreur lors du chargement');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    try {
      await axios.put(`${API}/leave-requests/${cancelId}/cancel`, {}, { headers: authHeader() });
      toast.success('Demande annulée');
      setCancelId(null);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Erreur lors de l\'annulation');
    }
  };

  if (loading) {
    return (
      <Layout user={user} onLogout={onLogout}>
        <div className="loading-center"><div className="spinner" /></div>
      </Layout>
    );
  }

  return (
    <Layout user={user} onLogout={onLogout}>
      <div className="page-header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <h1 className="page-title">Mes demandes de congé</h1>
          <p className="page-subtitle">Historique et statut de vos demandes</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/new-leave')}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/>
          </svg>
          Nouvelle demande
        </button>
      </div>

      {/* Balance cards */}
      {balances.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.min(balances.length, 4)}, 1fr)`, gap: 16, marginBottom: 24 }}>
          {balances.map(b => (
            <div key={b.leave_type_id} className="card" style={{ padding: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <div style={{
                  width: 10, height: 10, borderRadius: '50%',
                  background: b.leave_type_color, flexShrink: 0
                }} />
                <span style={{ fontSize: 13, fontWeight: 600, color: '#374151' }}>{b.leave_type_name}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
                <span style={{ fontSize: 28, fontWeight: 700, color: b.remaining_days <= 2 ? '#EF4444' : '#1E293B' }}>
                  {b.remaining_days}
                </span>
                <span style={{ fontSize: 13, color: '#9CA3AF' }}>/ {b.annual_days} jours</span>
              </div>
              <div style={{ fontSize: 12, color: '#6B7280', marginTop: 2 }}>restants cette année</div>
              <div className="balance-bar-track" style={{ marginTop: 10 }}>
                <div className="balance-bar-fill" style={{
                  width: `${b.annual_days > 0 ? Math.round((b.used_days / b.annual_days) * 100) : 0}%`,
                  background: b.leave_type_color
                }} />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Requests table */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">Historique des demandes</span>
        </div>
        <div className="table-container">
          {requests.length === 0 ? (
            <div className="empty-state">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect x="3" y="4" width="18" height="18" rx="2"/>
                <line x1="3" y1="10" x2="21" y2="10"/>
                <line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/>
              </svg>
              <p>Aucune demande pour le moment</p>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Type de congé</th>
                  <th>Date de début</th>
                  <th>Date de fin</th>
                  <th>Jours ouvrés</th>
                  <th>Motif</th>
                  <th>Statut</th>
                  <th>Commentaire RH</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {requests.map(r => (
                  <tr key={r.id}>
                    <td>
                      <span className="color-swatch" style={{ background: r.leave_type_color }} />
                      {r.leave_type_name}
                    </td>
                    <td>{new Date(r.start_date).toLocaleDateString('fr-FR')}</td>
                    <td>{new Date(r.end_date).toLocaleDateString('fr-FR')}</td>
                    <td style={{ fontWeight: 600 }}>{r.working_days}j</td>
                    <td style={{ maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: '#6B7280' }}>
                      {r.reason}
                    </td>
                    <td><StatusBadge status={r.status} /></td>
                    <td style={{ fontSize: 13, color: '#6B7280', fontStyle: 'italic' }}>
                      {r.admin_comment || '—'}
                    </td>
                    <td>
                      {(r.status === 'en_attente' || r.status === 'approuve') && (
                        <button
                          className="btn btn-outline btn-sm"
                          onClick={() => setCancelId(r.id)}
                          style={{ color: '#EF4444', borderColor: '#FECACA' }}
                        >
                          Annuler
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {cancelId && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-title">Annuler la demande</div>
            <p style={{ color: '#6B7280', fontSize: 14 }}>
              Êtes-vous sûr de vouloir annuler cette demande de congé ?
            </p>
            <div className="modal-actions">
              <button className="btn btn-outline" onClick={() => setCancelId(null)}>Non</button>
              <button className="btn btn-danger" onClick={handleCancel}>Oui, annuler</button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
