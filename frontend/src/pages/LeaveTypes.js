import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import Layout from '../components/Layout';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function authHeader() {
  return { Authorization: `Bearer ${localStorage.getItem('token')}` };
}

const PRESET_COLORS = ['#4F46E5', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4', '#F97316', '#EC4899'];

const DEFAULT_FORM = { name: '', annual_days: '', color: '#4F46E5', description: '' };

export default function LeaveTypes({ user, onLogout }) {
  const [types, setTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // null | 'create' | { id, ...type }
  const [form, setForm] = useState(DEFAULT_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  useEffect(() => {
    loadTypes();
  }, []);

  const loadTypes = async () => {
    try {
      const res = await axios.get(`${API}/leave-types`, { headers: authHeader() });
      setTypes(res.data);
    } catch {
      toast.error('Erreur lors du chargement');
    } finally {
      setLoading(false);
    }
  };

  const openCreate = () => {
    setForm(DEFAULT_FORM);
    setModal('create');
  };

  const openEdit = (lt) => {
    setForm({ name: lt.name, annual_days: lt.annual_days, color: lt.color || '#4F46E5', description: lt.description || '' });
    setModal(lt);
  };

  const set = (field) => (e) => setForm(prev => ({ ...prev, [field]: e.target.value }));

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) { toast.error('Le nom est requis'); return; }
    if (!form.annual_days || Number(form.annual_days) < 1) { toast.error('Le nombre de jours doit être ≥ 1'); return; }
    setSaving(true);
    try {
      const payload = { name: form.name, annual_days: Number(form.annual_days), color: form.color, description: form.description || null };
      if (modal === 'create') {
        await axios.post(`${API}/leave-types`, payload, { headers: authHeader() });
        toast.success('Type de congé créé');
      } else {
        await axios.put(`${API}/leave-types/${modal.id}`, payload, { headers: authHeader() });
        toast.success('Type de congé mis à jour');
      }
      setModal(null);
      loadTypes();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Erreur');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await axios.delete(`${API}/leave-types/${deleteId}`, { headers: authHeader() });
      toast.success('Type de congé supprimé');
      setDeleteId(null);
      loadTypes();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Erreur lors de la suppression');
    }
  };

  return (
    <Layout user={user} onLogout={onLogout}>
      <div className="page-header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <h1 className="page-title">Types de congé</h1>
          <p className="page-subtitle">Configurez les types de congé et les allocations annuelles</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/>
          </svg>
          Ajouter un type
        </button>
      </div>

      <div className="card">
        <div className="table-container">
          {loading ? (
            <div className="loading-center"><div className="spinner" /></div>
          ) : types.length === 0 ? (
            <div className="empty-state">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/>
                <rect x="9" y="3" width="6" height="4" rx="1"/>
              </svg>
              <p>Aucun type de congé configuré</p>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Couleur</th>
                  <th>Nom</th>
                  <th>Jours/an</th>
                  <th>Description</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {types.map(lt => (
                  <tr key={lt.id}>
                    <td>
                      <div style={{
                        width: 28, height: 28, borderRadius: 6,
                        background: lt.color || '#4F46E5'
                      }} />
                    </td>
                    <td style={{ fontWeight: 600, color: '#1E293B' }}>{lt.name}</td>
                    <td>
                      <span style={{
                        display: 'inline-block', background: '#EEF2FF', color: '#4F46E5',
                        borderRadius: 6, padding: '3px 10px', fontWeight: 700, fontSize: 14
                      }}>
                        {lt.annual_days}j
                      </span>
                    </td>
                    <td style={{ color: '#6B7280', fontSize: 14 }}>{lt.description || '—'}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button className="btn btn-outline btn-sm" onClick={() => openEdit(lt)}>Modifier</button>
                        <button className="btn btn-danger btn-sm" onClick={() => setDeleteId(lt.id)}>Supprimer</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Default leave types hint */}
      {types.length === 0 && (
        <div className="card" style={{ marginTop: 20 }}>
          <div className="card-body">
            <p style={{ fontSize: 14, color: '#6B7280', marginBottom: 12 }}>
              Suggestions de types de congé à créer :
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {[
                { name: 'Congé annuel', days: 30, color: '#4F46E5' },
                { name: 'Congé maladie', days: 15, color: '#EF4444' },
                { name: 'Congé maternité', days: 90, color: '#EC4899' },
                { name: 'Congé paternité', days: 14, color: '#06B6D4' },
                { name: 'Congé sans solde', days: 30, color: '#9CA3AF' },
                { name: 'RTT', days: 10, color: '#10B981' },
              ].map(s => (
                <button
                  key={s.name}
                  className="btn btn-outline btn-sm"
                  onClick={() => {
                    setForm({ name: s.name, annual_days: s.days, color: s.color, description: '' });
                    setModal('create');
                  }}
                >
                  <span className="color-swatch" style={{ background: s.color }} />
                  {s.name} ({s.days}j)
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Create/Edit modal */}
      {modal && (
        <div className="modal-overlay">
          <div className="modal" style={{ maxWidth: 500 }}>
            <div className="modal-title">
              {modal === 'create' ? 'Nouveau type de congé' : `Modifier "${modal.name}"`}
            </div>
            <form onSubmit={handleSave}>
              <div className="form-group">
                <label className="form-label">Nom <span>*</span></label>
                <input className="form-control" value={form.name} onChange={set('name')} placeholder="Ex: Congé annuel" required />
              </div>
              <div className="form-group">
                <label className="form-label">Nombre de jours par an <span>*</span></label>
                <input type="number" className="form-control" value={form.annual_days} onChange={set('annual_days')} min={1} max={365} required />
              </div>
              <div className="form-group">
                <label className="form-label">Couleur</label>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
                  {PRESET_COLORS.map(c => (
                    <div
                      key={c}
                      onClick={() => setForm(prev => ({ ...prev, color: c }))}
                      style={{
                        width: 28, height: 28, borderRadius: 6, background: c, cursor: 'pointer',
                        border: form.color === c ? '3px solid #1E293B' : '3px solid transparent',
                      }}
                    />
                  ))}
                </div>
                <input type="color" value={form.color} onChange={set('color')} style={{ height: 36, borderRadius: 6, border: '1px solid #D1D5DB', cursor: 'pointer' }} />
              </div>
              <div className="form-group">
                <label className="form-label">Description (optionnel)</label>
                <input className="form-control" value={form.description} onChange={set('description')} placeholder="Description du type de congé..." />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-outline" onClick={() => setModal(null)}>Annuler</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Enregistrement...' : (modal === 'create' ? 'Créer' : 'Enregistrer')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete confirmation */}
      {deleteId && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-title">Confirmer la suppression</div>
            <p style={{ color: '#6B7280', fontSize: 14 }}>
              Êtes-vous sûr de vouloir supprimer ce type de congé ?
            </p>
            <div className="modal-actions">
              <button className="btn btn-outline" onClick={() => setDeleteId(null)}>Annuler</button>
              <button className="btn btn-danger" onClick={handleDelete}>Supprimer</button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
