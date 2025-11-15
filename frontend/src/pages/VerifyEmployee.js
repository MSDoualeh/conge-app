import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { Card, CardContent } from '../components/ui/card';
import { CheckCircle, XCircle, Users } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const VerifyEmployee = () => {
  const { badgeId } = useParams();
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetchEmployee();
  }, [badgeId]);

  const fetchEmployee = async () => {
    try {
      const response = await axios.get(`${API}/verify/${badgeId}`);
      setEmployee(response.data);
    } catch (error) {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center ocean-bg">
        <div className="spinner"></div>
      </div>
    );
  }

  if (error || !employee) {
    return (
      <div className="min-h-screen flex items-center justify-center ocean-bg p-4">
        <Card className="w-full max-w-2xl card" data-testid="error-card">
          <CardContent className="pt-12 pb-12 text-center">
            <XCircle className="h-24 w-24 mx-auto text-red-500 mb-6" />
            <h1 className="text-3xl font-bold text-red-500 mb-4">Employé introuvable</h1>
            <p className="text-gray-600 text-lg mb-6">
              Le badge <strong>{badgeId}</strong> n'existe pas dans notre système.
            </p>
            <div className="mt-8">
              <img
                src="/assets/djibah-logo.png"
                alt="Djibah Seafood"
                className="h-20 w-20 mx-auto object-contain"
              />
              <p className="text-gray-500 mt-2">Djibah Seafood Company SARL</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center ocean-bg p-3">
      <Card className="w-full max-w-2xl card" data-testid="verify-card">
        <CardContent className="pt-4 pb-4">
          {/* Logo */}
          <div className="text-center mb-4">
            <img
              src="/assets/djibah-logo.png"
              alt="Djibah Seafood"
              className="h-16 w-16 mx-auto object-contain mb-2"
              data-testid="verify-logo"
            />
            <h1 className="text-xl font-bold" style={{ color: '#0077be' }}>
              Djibah Seafood Company SARL
            </h1>
          </div>

          {/* Verification Badge */}
          <div className="flex justify-center mb-4">
            <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full" style={{ background: 'linear-gradient(135deg, #40e0d0 0%, #48d1cc 100%)' }}>
              <CheckCircle className="h-5 w-5 text-white" />
              <span className="text-white font-bold text-base">Staff vérifié</span>
            </div>
          </div>

          {/* Employee Info */}
          <div className="space-y-3">
            {/* Photo */}
            {employee.photo_url ? (
              <div className="flex justify-center">
                <img
                  src={`${BACKEND_URL}${employee.photo_url}`}
                  alt={`${employee.first_name} ${employee.last_name}`}
                  className="w-28 h-28 rounded-full object-cover border-3"
                  style={{ borderColor: '#0077be' }}
                  data-testid="employee-photo"
                />
              </div>
            ) : (
              <div className="flex justify-center">
                <div className="w-28 h-28 rounded-full bg-gray-200 flex items-center justify-center border-3" style={{ borderColor: '#0077be' }}>
                  <Users className="h-14 w-14 text-gray-400" />
                </div>
              </div>
            )}

            {/* Badge Number */}
            <div className="text-center">
              <p className="text-gray-600 text-xs mb-1">Numéro de badge</p>
              <div className="inline-block px-4 py-1.5 rounded-full" style={{ background: 'linear-gradient(135deg, #0077be 0%, #00a8e8 100%)' }}>
                <p className="text-white font-bold text-xl" data-testid="employee-badge">{employee.employee_id}</p>
              </div>
            </div>

            {/* Name */}
            <div className="text-center">
              <p className="text-gray-600 text-xs mb-1">Nom complet</p>
              <p className="text-2xl font-bold" style={{ color: '#0077be' }} data-testid="employee-fullname">
                {employee.first_name} {employee.last_name}
              </p>
            </div>

            {/* Profile Type */}
            <div className="text-center">
              <p className="text-gray-600 text-xs mb-1">Statut</p>
              <p className="text-lg font-semibold text-gray-800" data-testid="employee-profile-type">
                {employee.profile_type || 'Employé'}
              </p>
            </div>

            {/* Position */}
            <div className="text-center">
              <p className="text-gray-600 text-xs mb-1">Fonction</p>
              <p className="text-lg font-semibold text-gray-800" data-testid="employee-position">{employee.position}</p>
            </div>

            {/* Boat - Only show if exists */}
            {employee.boat && (
              <div className="text-center">
                <p className="text-gray-600 text-xs mb-1">Bateau assigné</p>
                <p className="text-base font-medium text-gray-700" data-testid="employee-boat">{employee.boat}</p>
              </div>
            )}

            {/* Validity Date - Only show if exists */}
            {employee.validity_date && (
              <div className="text-center">
                <p className="text-gray-600 text-xs mb-1">Valide jusqu'au</p>
                <p className="text-base font-semibold text-gray-800" data-testid="employee-validity">
                  {new Date(employee.validity_date).toLocaleDateString('fr-FR', {
                    day: '2-digit',
                    month: 'long',
                    year: 'numeric',
                  })}
                </p>
              </div>
            )}

            {/* Created Date */}
            <div className="text-center pt-2 border-t mt-2">
              <p className="text-gray-500 text-xs">
                Employé depuis le {new Date(employee.created_at).toLocaleDateString('fr-FR', {
                  day: '2-digit',
                  month: 'long',
                  year: 'numeric',
                })}
              </p>
            </div>

            {/* QR Code */}
            {employee.qrcode_url && (
              <div className="text-center pt-2 border-t mt-2">
                <p className="text-gray-600 text-xs mb-2 font-medium">Scanner pour vérifier cet employé</p>
                <div className="flex justify-center">
                  <img
                    src={`${BACKEND_URL}${employee.qrcode_url}`}
                    alt={`QR Code ${employee.employee_id}`}
                    className="w-32 h-32 border-2 border-gray-200 rounded-lg"
                    data-testid="employee-qrcode"
                  />
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default VerifyEmployee;