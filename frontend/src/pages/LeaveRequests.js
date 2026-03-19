import React, { useState, useEffect } from 'react';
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

export default function LeaveRequests({ user, onLogout }) {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [decisionModal, setDecisionModal] = useState(null); // { type: 'approve'|'reject', id }
  const [comment, setComment] = useState('');

  useEffect(() => {
    loadRequests();
  }, []);

  const loadRequests = async () => {
    try {
      const res = await axios.get(`${API}/leave-requests`, { headers: authHeader() });
      setRequests(res.data);
    } catch {
      toast.error('Erreur lors du chargement des demandes');
    } finally {
      setLoading(false);
    }
  };

  const handleDecision = async () => {
    const { type, id } = decisionModal;
    try {
      await axios.put(
        `${API}/leave-requests/${id}/${type === 'approve' ? 'approve' : 'reject'}`,
        { comment },
        { headers: authHeader() }
      );
      toast.success(type === 'approve' ? 'Demande approuvée' : 'Demande rejetée');
      setDecisionModal(null);
      setComment('');
      loadRequests();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Erreur');
    }
  };

  const filtered = filter === 'all' ? requests : requests.filter(r => r.status === filter);

  const counts = {
    all: requests.length,
    en_attente: requests.filter(r => r.status === 'en_attente').length,
    approuve: requests.filter(r => r.status === 'approuve').length,
    rejete: requests.filter(r => r.status === 'rejete').length,
  };

  return (
    <Layout user={user} onLogout={onLogout}>
      <div className="page-header">
        <h1 className="page-title">Demandes de congé</h1>
        <p className="page-subtitle">Gérer toutes les demandes des employés</p>
      </div>

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        {[
          { key: 'all', label: 'Toutes', count: counts.all },
          { key: 'en_attente', label: 'En attente', count: counts.en_attente },
          { key: 'approuve', label: 'Approuvées', count: counts.approuve },
          { key: 'rejete', label: 'Rejetées', count: counts.rejete },
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key)}
            className={`btn ${filter === tab.key ? 'btn-primary' : 'btn-outline'} btn-sm`}
          >
            {tab.label}
            <span style={{
              background: filter === tab.key ? 'rgba(255,255,255,0.25)' : '#E5E7EB',
              color: filter === tab.key ? 'white' : '#374151',
              borderRadius: 10, padding: '1px 7px', fontSize: 11, fontWeight: 700
            }}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      <div className="card">
        <div className="table-container">
          {loading ? (
            <div className="loading-center"><div className="spinner" /></div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14,2 14,8 20,8"/>
              </svg>
              <p>Aucune demande</p>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Employé</th>
                  <th>Type de congé</th>
                  <th>Début</th>
                  <th>Fin</th>
                  <th>Jours ouvrés</th>
                  <th>Motif</th>
                  <th>Statut</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(r => (
                  <tr key={r.id}>
                    <td>
                      <div>
                        <div style={{ fontWeight: 600, color: '#1E293B' }}>{r.employee_name}</div>
                        <div style={{ fontSize: 12, color: '#9CA3AF' }}>{r.employee_department}</div>
                      </div>
                    </td>
                    <td>
                      <span className="color-swatch" style={{ background: r.leave_type_color }} />
                      {r.leave_type_name}
                    </td>
                    <td>{new Date(r.start_date).toLocaleDateString('fr-FR')}</td>
                    <td>{new Date(r.end_date).toLocaleDateString('fr-FR')}</td>
                    <td style={{ fontWeight: 600 }}>{r.working_days}j</td>
                    <td style={{ maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: '#6B7280' }}>
                      {r.reason}
                    </td>
                    <td><StatusBadge status={r.status} /></td>
                    <td>
                      {r.status === 'en_attente' && (
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button
                            className="btn btn-success btn-sm"
                            onClick={() => { setDecisionModal({ type: 'approve', id: r.id }); setComment(''); }}
                          >
                            Approuver
                          </button>
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => { setDecisionModal({ type: 'reject', id: r.id }); setComment(''); }}
                          >
                            Rejeter
                          </button>
                        </div>
                      )}
                      {r.admin_comment && r.status !== 'en_attente' && (
                        <span style={{ fontSize: 12, color: '#6B7280', fontStyle: 'italic' }}>
                          {r.admin_comment}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {decisionModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-title">
              {decisionModal.type === 'approve' ? 'Approuver la demande' : 'Rejeter la demande'}
            </div>
            <div className="form-group">
              <label className="form-label">Commentaire (optionnel)</label>
              <textarea
                className="form-control"
                rows={3}
                value={comment}
                onChange={e => setComment(e.target.value)}
                placeholder="Ajouter un commentaire..."
                style={{ resize: 'vertical' }}
              />
            </div>
            <div className="modal-actions">
              <button className="btn btn-outline" onClick={() => setDecisionModal(null)}>Annuler</button>
              <button
                className={`btn ${decisionModal.type === 'approve' ? 'btn-success' : 'btn-danger'}`}
                onClick={handleDecision}
              >
                {decisionModal.type === 'approve' ? 'Approuver' : 'Rejeter'}
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
