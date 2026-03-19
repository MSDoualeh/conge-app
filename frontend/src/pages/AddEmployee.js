import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'sonner';
import Layout from '../components/Layout';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function authHeader() {
  return { Authorization: `Bearer ${localStorage.getItem('token')}` };
}

const DEPARTMENTS = ['Ressources Humaines', 'Finance', 'Informatique', 'Marketing', 'Ventes', 'Production', 'Logistique', 'Direction', 'Autre'];

export default function AddEmployee({ user, onLogout }) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    email: '',
    department: '',
    position: '',
    hire_date: '',
    password: '',
    confirm_password: '',
  });

  const set = (field) => (e) => setForm(prev => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirm_password) {
      setError('Les mots de passe ne correspondent pas');
      return;
    }
    if (form.password.length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caractères');
      return;
    }
    setLoading(true);
    try {
      await axios.post(`${API}/employees`, {
        first_name: form.first_name,
        last_name: form.last_name,
        email: form.email,
        department: form.department,
        position: form.position,
        hire_date: form.hire_date,
        password: form.password,
      }, { headers: authHeader() });
      toast.success('Employé créé avec succès');
      navigate('/employees');
    } catch (err) {
      setError(err.response?.data?.detail || 'Erreur lors de la création');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout user={user} onLogout={onLogout}>
      <div className="page-header">
        <h1 className="page-title">Ajouter un employé</h1>
        <p className="page-subtitle">Créer un nouveau compte employé</p>
      </div>

      <div className="card" style={{ maxWidth: 720 }}>
        <div className="card-body">
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Prénom <span>*</span></label>
                <input className="form-control" value={form.first_name} onChange={set('first_name')} required placeholder="Jean" />
              </div>
              <div className="form-group">
                <label className="form-label">Nom <span>*</span></label>
                <input className="form-control" value={form.last_name} onChange={set('last_name')} required placeholder="Dupont" />
              </div>
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Email <span>*</span></label>
                <input type="email" className="form-control" value={form.email} onChange={set('email')} required placeholder="jean.dupont@entreprise.com" />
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
                <input className="form-control" value={form.position} onChange={set('position')} required placeholder="Développeur, Comptable..." />
              </div>
              <div className="form-group">
                <label className="form-label">Date d'embauche <span>*</span></label>
                <input type="date" className="form-control" value={form.hire_date} onChange={set('hire_date')} required />
              </div>
              <div className="form-group" />
              <div className="form-group">
                <label className="form-label">Mot de passe <span>*</span></label>
                <input type="password" className="form-control" value={form.password} onChange={set('password')} required placeholder="Min. 6 caractères" />
              </div>
              <div className="form-group">
                <label className="form-label">Confirmer le mot de passe <span>*</span></label>
                <input type="password" className="form-control" value={form.confirm_password} onChange={set('confirm_password')} required placeholder="••••••" />
              </div>
            </div>

            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 8 }}>
              <button type="button" className="btn btn-outline" onClick={() => navigate('/employees')}>Annuler</button>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Création...' : 'Créer l\'employé'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
}
