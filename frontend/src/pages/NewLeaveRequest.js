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

export default function NewLeaveRequest({ user, onLogout }) {
  const navigate = useNavigate();
  const isAdmin = user?.role === 'admin';
  const [leaveTypes, setLeaveTypes] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [balances, setBalances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    employee_id: isAdmin ? '' : user?.id || '',
    leave_type_id: '',
    start_date: '',
    end_date: '',
    reason: '',
  });
  const [workingDays, setWorkingDays] = useState(0);

  useEffect(() => {
    const load = async () => {
      try {
        const [typesRes] = await Promise.all([
          axios.get(`${API}/leave-types`, { headers: authHeader() }),
        ]);
        setLeaveTypes(typesRes.data);

        if (isAdmin) {
          const empRes = await axios.get(`${API}/employees`, { headers: authHeader() });
          setEmployees(empRes.data);
        } else {
          const balRes = await axios.get(`${API}/leave-balance/${user.id}`, { headers: authHeader() });
          setBalances(balRes.data);
        }
      } catch {
        toast.error('Erreur lors du chargement');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  useEffect(() => {
    if (form.start_date && form.end_date) {
      const start = new Date(form.start_date);
      const end = new Date(form.end_date);
      if (end >= start) {
        let days = 0;
        const cur = new Date(start);
        while (cur <= end) {
          if (cur.getDay() !== 0 && cur.getDay() !== 6) days++;
          cur.setDate(cur.getDate() + 1);
        }
        setWorkingDays(days);
      } else {
        setWorkingDays(0);
      }
    }
  }, [form.start_date, form.end_date]);

  const selectedBalance = balances.find(b => b.leave_type_id === form.leave_type_id);

  const set = (field) => (e) => setForm(prev => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.leave_type_id) { setError('Veuillez sélectionner un type de congé'); return; }
    if (!form.start_date || !form.end_date) { setError('Veuillez sélectionner les dates'); return; }
    if (form.end_date < form.start_date) { setError('La date de fin doit être après la date de début'); return; }
    if (!form.reason.trim()) { setError('Veuillez indiquer un motif'); return; }

    setSubmitting(true);
    try {
      await axios.post(`${API}/leave-requests`, {
        employee_id: form.employee_id || user?.id,
        leave_type_id: form.leave_type_id,
        start_date: form.start_date,
        end_date: form.end_date,
        reason: form.reason,
      }, { headers: authHeader() });
      toast.success('Demande soumise avec succès');
      navigate(isAdmin ? '/leave-requests' : '/my-leaves');
    } catch (err) {
      setError(err.response?.data?.detail || 'Erreur lors de la soumission');
    } finally {
      setSubmitting(false);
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
        <h1 className="page-title">Nouvelle demande de congé</h1>
        <p className="page-subtitle">Remplissez le formulaire pour soumettre une demande</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 24, alignItems: 'start' }}>
        <div className="card">
          <div className="card-body">
            {error && <div className="alert alert-error">{error}</div>}
            <form onSubmit={handleSubmit}>
              {isAdmin && (
                <div className="form-group">
                  <label className="form-label">Employé <span>*</span></label>
                  <select className="form-control" value={form.employee_id} onChange={set('employee_id')} required>
                    <option value="">Sélectionner un employé...</option>
                    {employees.map(e => (
                      <option key={e.id} value={e.id}>{e.first_name} {e.last_name} — {e.department}</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Type de congé <span>*</span></label>
                <select className="form-control" value={form.leave_type_id} onChange={set('leave_type_id')} required>
                  <option value="">Sélectionner un type...</option>
                  {leaveTypes.map(lt => (
                    <option key={lt.id} value={lt.id}>{lt.name} ({lt.annual_days} jours/an)</option>
                  ))}
                </select>
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Date de début <span>*</span></label>
                  <input
                    type="date"
                    className="form-control"
                    value={form.start_date}
                    onChange={set('start_date')}
                    required
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Date de fin <span>*</span></label>
                  <input
                    type="date"
                    className="form-control"
                    value={form.end_date}
                    onChange={set('end_date')}
                    required
                    min={form.start_date || new Date().toISOString().split('T')[0]}
                  />
                </div>
              </div>

              {workingDays > 0 && (
                <div style={{
                  background: '#F0FDF4', border: '1px solid #A7F3D0',
                  borderRadius: 8, padding: '10px 14px', marginBottom: 20,
                  fontSize: 14, color: '#065F46', fontWeight: 500
                }}>
                  ✓ Durée : {workingDays} jour(s) ouvré(s)
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Motif <span>*</span></label>
                <textarea
                  className="form-control"
                  rows={4}
                  value={form.reason}
                  onChange={set('reason')}
                  placeholder="Décrivez le motif de votre demande..."
                  required
                  style={{ resize: 'vertical' }}
                />
              </div>

              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-outline" onClick={() => navigate(-1)}>Annuler</button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Envoi en cours...' : 'Soumettre la demande'}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Balance sidebar */}
        {!isAdmin && (
          <div className="card">
            <div className="card-header">
              <span className="card-title">Solde disponible</span>
            </div>
            <div className="card-body">
              {balances.length === 0 ? (
                <p style={{ color: '#9CA3AF', fontSize: 14 }}>Aucun type de congé configuré</p>
              ) : (
                balances.map(b => (
                  <div
                    key={b.leave_type_id}
                    className="balance-bar-container"
                    style={{
                      background: b.leave_type_id === form.leave_type_id ? '#F5F3FF' : 'transparent',
                      borderRadius: 8, padding: '8px',
                      border: b.leave_type_id === form.leave_type_id ? '1.5px solid #DDD6FE' : '1.5px solid transparent'
                    }}
                  >
                    <div className="balance-bar-label">
                      <span className="balance-bar-name">
                        <span className="color-swatch" style={{ background: b.leave_type_color }} />
                        {b.leave_type_name}
                      </span>
                      <span className="balance-bar-count" style={{ fontWeight: 700, color: b.remaining_days <= 0 ? '#EF4444' : '#065F46' }}>
                        {b.remaining_days}j
                      </span>
                    </div>
                    <div className="balance-bar-track">
                      <div className="balance-bar-fill" style={{
                        width: `${b.annual_days > 0 ? Math.round((b.used_days / b.annual_days) * 100) : 0}%`,
                        background: b.leave_type_color
                      }} />
                    </div>
                    <div style={{ fontSize: 11, color: '#9CA3AF', marginTop: 4 }}>
                      {b.used_days} utilisé(s) / {b.annual_days} alloué(s)
                    </div>
                  </div>
                ))
              )}

              {selectedBalance && workingDays > 0 && (
                <div style={{
                  marginTop: 16, padding: '10px 12px', borderRadius: 8,
                  background: workingDays > selectedBalance.remaining_days ? '#FEE2E2' : '#D1FAE5',
                  color: workingDays > selectedBalance.remaining_days ? '#991B1B' : '#065F46',
                  fontSize: 13, fontWeight: 500
                }}>
                  {workingDays > selectedBalance.remaining_days
                    ? `⚠ Solde insuffisant (manque ${workingDays - selectedBalance.remaining_days}j)`
                    : `✓ Après approbation : ${selectedBalance.remaining_days - workingDays}j restants`}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
