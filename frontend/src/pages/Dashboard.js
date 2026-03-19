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

export default function Dashboard({ user, onLogout }) {
  const [stats, setStats] = useState(null);
  const [recentRequests, setRecentRequests] = useState([]);
  const [balances, setBalances] = useState([]);
  const [loading, setLoading] = useState(true);
  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [statsRes, reqRes] = await Promise.all([
        axios.get(`${API}/dashboard/stats`, { headers: authHeader() }),
        axios.get(`${API}/leave-requests`, { headers: authHeader() }),
      ]);
      setStats(statsRes.data);
      setRecentRequests(reqRes.data.slice(0, 5));

      if (!isAdmin && user?.id) {
        const balRes = await axios.get(`${API}/leave-balance/${user.id}`, { headers: authHeader() });
        setBalances(balRes.data);
      }
    } catch {
      toast.error('Erreur lors du chargement des données');
    } finally {
      setLoading(false);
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
      <div className="page-header">
        <h1 className="page-title">Tableau de bord</h1>
        <p className="page-subtitle">
          Bonjour, {user?.first_name} — {new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </p>
      </div>

      {isAdmin && stats && (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#EEF2FF' }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="#4F46E5" strokeWidth="2">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                <circle cx="9" cy="7" r="4"/>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>
              </svg>
            </div>
            <div>
              <div className="stat-value">{stats.total_employees}</div>
              <div className="stat-label">Employés</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#FFFBEB' }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="#F59E0B" strokeWidth="2">
                <circle cx="12" cy="12" r="10"/>
                <polyline points="12,6 12,12 16,14"/>
              </svg>
            </div>
            <div>
              <div className="stat-value">{stats.pending_requests}</div>
              <div className="stat-label">En attente</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#F0FDF4' }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2">
                <polyline points="20,6 9,17 4,12"/>
              </svg>
            </div>
            <div>
              <div className="stat-value">{stats.approved_this_year}</div>
              <div className="stat-label">Approuvées (année)</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#FFF1F2' }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="#EF4444" strokeWidth="2">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                <circle cx="9" cy="7" r="4"/>
              </svg>
            </div>
            <div>
              <div className="stat-value">{stats.on_leave_today}</div>
              <div className="stat-label">Absents aujourd'hui</div>
            </div>
          </div>
        </div>
      )}

      {!isAdmin && stats && (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#EEF2FF' }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="#4F46E5" strokeWidth="2">
                <rect x="3" y="4" width="18" height="18" rx="2"/>
                <line x1="3" y1="10" x2="21" y2="10"/>
              </svg>
            </div>
            <div>
              <div className="stat-value">{stats.total_allocated}</div>
              <div className="stat-label">Jours alloués</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#F0FDF4' }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2">
                <polyline points="20,6 9,17 4,12"/>
              </svg>
            </div>
            <div>
              <div className="stat-value">{stats.total_remaining}</div>
              <div className="stat-label">Jours restants</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#FFFBEB' }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="#F59E0B" strokeWidth="2">
                <circle cx="12" cy="12" r="10"/>
                <polyline points="12,6 12,12 16,14"/>
              </svg>
            </div>
            <div>
              <div className="stat-value">{stats.my_pending}</div>
              <div className="stat-label">En attente</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#F0FDF4' }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14,2 14,8 20,8"/>
              </svg>
            </div>
            <div>
              <div className="stat-value">{stats.my_approved_this_year}</div>
              <div className="stat-label">Approuvées (année)</div>
            </div>
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: (!isAdmin && balances.length) ? '1fr 1fr' : '1fr', gap: '24px' }}>
        <div className="card">
          <div className="card-header">
            <span className="card-title">Demandes récentes</span>
          </div>
          <div className="table-container">
            {recentRequests.length === 0 ? (
              <div className="empty-state">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                  <polyline points="14,2 14,8 20,8"/>
                </svg>
                <p>Aucune demande pour le moment</p>
              </div>
            ) : (
              <table>
                <thead>
                  <tr>
                    {isAdmin && <th>Employé</th>}
                    <th>Type</th>
                    <th>Dates</th>
                    <th>Jours</th>
                    <th>Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {recentRequests.map(r => (
                    <tr key={r.id}>
                      {isAdmin && <td style={{ fontWeight: 500 }}>{r.employee_name}</td>}
                      <td>
                        <span className="color-swatch" style={{ background: r.leave_type_color }} />
                        {r.leave_type_name}
                      </td>
                      <td style={{ fontSize: 13, color: '#6B7280' }}>
                        {new Date(r.start_date).toLocaleDateString('fr-FR')} → {new Date(r.end_date).toLocaleDateString('fr-FR')}
                      </td>
                      <td>{r.working_days}j</td>
                      <td><StatusBadge status={r.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {!isAdmin && balances.length > 0 && (
          <div className="card">
            <div className="card-header">
              <span className="card-title">Solde des congés {new Date().getFullYear()}</span>
            </div>
            <div className="card-body">
              {balances.map(b => {
                const pct = b.annual_days > 0 ? Math.round((b.used_days / b.annual_days) * 100) : 0;
                return (
                  <div key={b.leave_type_id} className="balance-bar-container">
                    <div className="balance-bar-label">
                      <span className="balance-bar-name">
                        <span className="color-swatch" style={{ background: b.leave_type_color }} />
                        {b.leave_type_name}
                      </span>
                      <span className="balance-bar-count">{b.remaining_days} / {b.annual_days} j restants</span>
                    </div>
                    <div className="balance-bar-track">
                      <div className="balance-bar-fill" style={{ width: `${pct}%`, background: b.leave_type_color }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {isAdmin && stats?.by_department && Object.keys(stats.by_department).length > 0 && (
        <div className="card" style={{ marginTop: 24 }}>
          <div className="card-header">
            <span className="card-title">Jours de congé par département ({new Date().getFullYear()})</span>
          </div>
          <div className="card-body">
            {Object.entries(stats.by_department).map(([dept, days]) => (
              <div key={dept} className="balance-bar-container">
                <div className="balance-bar-label">
                  <span className="balance-bar-name">{dept}</span>
                  <span className="balance-bar-count">{days} jours</span>
                </div>
                <div className="balance-bar-track">
                  <div className="balance-bar-fill" style={{ width: `${Math.min(days * 5, 100)}%`, background: '#4F46E5' }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </Layout>
  );
}
