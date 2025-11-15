import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'sonner';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { ArrowLeft, Upload } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const EditEmployee = () => {
  const { id } = useParams();
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    position: '',
    profile_type: 'Employé',
    boat: '',
    validity_date: '',
  });
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchEmployee();
  }, [id]);

  const fetchEmployee = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API}/employees/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const employee = response.data;
      setFormData({
        first_name: employee.first_name,
        last_name: employee.last_name,
        position: employee.position,
        profile_type: employee.profile_type || 'Employé',
        boat: employee.boat || '',
        validity_date: employee.validity_date || '',
      });

      if (employee.photo_url) {
        setPhotoPreview(`${BACKEND_URL}${employee.photo_url}`);
      }
    } catch (error) {
      toast.error('Erreur lors du chargement de l\'employé');
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPhoto(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const token = localStorage.getItem('token');

      // Update employee data
      await axios.put(`${API}/employees/${id}`, formData, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // Upload new photo if provided
      if (photo) {
        const photoFormData = new FormData();
        photoFormData.append('file', photo);

        await axios.post(`${API}/employees/${id}/photo`, photoFormData, {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data',
          },
        });
      }

      toast.success('Employé modifié avec succès !');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Erreur lors de la modification');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center ocean-bg">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen ocean-bg p-6">
      <div className="max-w-3xl mx-auto">
        <Button
          variant="ghost"
          onClick={() => navigate('/dashboard')}
          className="mb-6 flex items-center gap-2"
          data-testid="back-button"
        >
          <ArrowLeft className="h-4 w-4" />
          Retour au dashboard
        </Button>

        <Card className="card">
          <CardHeader>
            <CardTitle className="text-3xl" style={{ color: '#0077be' }}>
              Modifier l'employé
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Photo Upload */}
              <div className="space-y-2">
                <Label htmlFor="photo">Photo</Label>
                <div className="flex items-center gap-4">
                  {photoPreview && (
                    <img
                      src={photoPreview}
                      alt="Preview"
                      className="photo-preview"
                      data-testid="photo-preview"
                    />
                  )}
                  <div className="flex-1">
                    <Input
                      id="photo"
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoChange}
                      className="input-ocean"
                      data-testid="photo-input"
                    />
                    <p className="text-sm text-gray-500 mt-2">
                      <Upload className="inline h-4 w-4 mr-1" />
                      Format: JPG, PNG (max 5MB)
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* First Name */}
                <div className="space-y-2">
                  <Label htmlFor="first_name">Prénom *</Label>
                  <Input
                    id="first_name"
                    name="first_name"
                    value={formData.first_name}
                    onChange={handleInputChange}
                    required
                    className="input-ocean"
                    data-testid="first-name-input"
                  />
                </div>

                {/* Last Name */}
                <div className="space-y-2">
                  <Label htmlFor="last_name">Nom *</Label>
                  <Input
                    id="last_name"
                    name="last_name"
                    value={formData.last_name}
                    onChange={handleInputChange}
                    required
                    className="input-ocean"
                    data-testid="last-name-input"
                  />
                </div>
              </div>

              {/* Position */}
              <div className="space-y-2">
                <Label htmlFor="position">Poste *</Label>
                <Input
                  id="position"
                  name="position"
                  value={formData.position}
                  onChange={handleInputChange}
                  required
                  className="input-ocean"
                  data-testid="position-input"
                />
              </div>

              {/* Profile Type */}
              <div className="space-y-2">
                <Label htmlFor="profile_type">Type de profil *</Label>
                <Select
                  value={formData.profile_type}
                  onValueChange={(value) => setFormData({ ...formData, profile_type: value })}
                >
                  <SelectTrigger className="input-ocean" data-testid="profile-type-select">
                    <SelectValue placeholder="Sélectionner un type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Employé">Employé</SelectItem>
                    <SelectItem value="Consultant">Consultant</SelectItem>
                    <SelectItem value="Partenaire">Partenaire</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Boat */}
              <div className="space-y-2">
                <Label htmlFor="boat">Bateau (optionnel)</Label>
                <Input
                  id="boat"
                  name="boat"
                  value={formData.boat}
                  onChange={handleInputChange}
                  className="input-ocean"
                  data-testid="boat-input"
                />
              </div>

              {/* Validity Date */}
              <div className="space-y-2">
                <Label htmlFor="validity_date">Date de validité du badge (optionnel)</Label>
                <Input
                  id="validity_date"
                  name="validity_date"
                  type="date"
                  value={formData.validity_date}
                  onChange={handleInputChange}
                  className="input-ocean"
                  data-testid="validity-date-input"
                />
              </div>

              <div className="flex gap-4 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate('/dashboard')}
                  className="flex-1"
                  data-testid="cancel-button"
                >
                  Annuler
                </Button>
                <Button
                  type="submit"
                  className="flex-1 btn-ocean"
                  disabled={saving}
                  data-testid="submit-button"
                >
                  {saving ? 'Enregistrement...' : 'Enregistrer les modifications'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default EditEmployee;