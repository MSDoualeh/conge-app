import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'sonner';
import Layout from '../components/Layout';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function authHeader() {
  return { Authorization: `Bearer ${localStorage.getItem('token')}` };
}

const DEPARTMENTS = ['Ressources Humaines', 'Finance', 'Informatique', 'Marketing', 'Ventes', 'Production', 'Logistique', 'Direction', 'Autre'];

export default function EditEmployee({ user, onLogout }) {
  const navigate = useNavigate();
  const { id } = useParams();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    email: '',
    department: '',
    position: '',
    hire_date: '',
    password: '',
  });

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await axios.get(`${API}/employees/${id}`, { headers: authHeader() });
        const emp = res.data;
        setForm({
          first_name: emp.first_name || '',
          last_name: emp.last_name || '',
          email: emp.email || '',
          department: emp.department || '',
          position: emp.position || '',
          hire_date: emp.hire_date || '',
          password: '',
        });
      } catch {
        toast.error('Employé introuvable');
        navigate('/employees');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const set = (field) => (e) => setForm(prev => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const payload = {
      first_name: form.first_name,
      last_name: form.last_name,
      email: form.email,
      department: form.department,
      position: form.position,
      hire_date: form.hire_date,
    };
    if (form.password) payload.password = form.password;
    setSaving(true);
    try {
      await axios.put(`${API}/employees/${id}`, payload, { headers: authHeader() });
      toast.success('Employé mis à jour');
      navigate('/employees');
    } catch (err) {
      setError(err.response?.data?.detail || 'Erreur lors de la mise à jour');
    } finally {
      setSaving(false);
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
        <h1 className="page-title">Modifier l'employé</h1>
        <p className="page-subtitle">Mettre à jour les informations de l'employé</p>
      </div>

      <div className="card" style={{ maxWidth: 720 }}>
        <div className="card-body">
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Prénom <span>*</span></label>
                <input className="form-control" value={form.first_name} onChange={set('first_name')} required />
              </div>
              <div className="form-group">
                <label className="form-label">Nom <span>*</span></label>
                <input className="form-control" value={form.last_name} onChange={set('last_name')} required />
              </div>
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Email <span>*</span></label>
                <input type="email" className="form-control" value={form.email} onChange={set('email')} required />
              </div>
              <div className="form-group">
                <label className="form-label">Département <span>*</span></label>
                <select className="form-control" value={form.department} onChange={set('department')} required>
                  <option value="">Sélectionner...</option>
                  {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Poste <span>*</span></label>
                <input className="form-control" value={form.position} onChange={set('position')} required />
              </div>
              <div className="form-group">
                <label className="form-label">Date d'embauche</label>
                <input type="date" className="form-control" value={form.hire_date} onChange={set('hire_date')} />
              </div>
              <div className="form-group">
                <label className="form-label">Nouveau mot de passe <span style={{ color: '#6B7280', fontWeight: 400 }}>(optionnel)</span></label>
                <input type="password" className="form-control" value={form.password} onChange={set('password')} placeholder="Laisser vide pour ne pas changer" />
              </div>
            </div>

            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 8 }}>
              <button type="button" className="btn btn-outline" onClick={() => navigate('/employees')}>Annuler</button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Enregistrement...' : 'Enregistrer les modifications'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
}
