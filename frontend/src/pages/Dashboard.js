import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'sonner';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '../components/ui/alert-dialog';
import { UserPlus, LogOut, Edit, Trash2, QrCode, Users } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Dashboard = ({ setIsAuthenticated }) => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [employeeToDelete, setEmployeeToDelete] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API}/employees`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setEmployees(response.data);
    } catch (error) {
      toast.error('Erreur lors du chargement des employés');
      if (error.response?.status === 401) {
        handleLogout();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setIsAuthenticated(false);
    navigate('/login');
    toast.info('Déconnexion réussie');
  };

  const handleDeleteClick = (employee) => {
    setEmployeeToDelete(employee);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API}/employees/${employeeToDelete.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success('Employé supprimé avec succès');
      fetchEmployees();
    } catch (error) {
      toast.error('Erreur lors de la suppression');
    } finally {
      setDeleteDialogOpen(false);
      setEmployeeToDelete(null);
    }
  };

  const downloadQRCode = (qrcodeUrl, employeeId) => {
    const link = document.createElement('a');
    link.href = `${BACKEND_URL}${qrcodeUrl}`;
    link.download = `${employeeId}-qrcode.png`;
    link.click();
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
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <img
              src="/assets/djibah-logo.png"
              alt="Djibah Seafood"
              className="h-16 w-16 object-contain"
              data-testid="dashboard-logo"
            />
            <div>
              <h1 className="text-4xl font-bold" style={{ color: '#0077be' }}>
                Staff Djibah Seafood
              </h1>
              <p className="text-gray-600 mt-1">Gestion des employés</p>
            </div>
          </div>
          <Button
            onClick={handleLogout}
            variant="outline"
            className="flex items-center gap-2"
            data-testid="logout-button"
          >
            <LogOut className="h-4 w-4" />
            Déconnexion
          </Button>
        </div>

        {/* Stats Card */}
        <Card className="mb-6 card">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-4 rounded-full" style={{ background: 'linear-gradient(135deg, #0077be 0%, #00a8e8 100%)' }}>
                <Users className="h-8 w-8 text-white" />
              </div>
              <div>
                <p className="text-gray-600 text-sm">Total des employés</p>
                <p className="text-4xl font-bold" style={{ color: '#0077be' }} data-testid="employee-count">
                  {employees.length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Employees Table */}
        <Card className="card">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-2xl" style={{ color: '#0077be' }}>
              Liste des employés
            </CardTitle>
            <Button
              onClick={() => navigate('/add-employee')}
              className="btn-ocean flex items-center gap-2"
              data-testid="add-employee-button"
            >
              <UserPlus className="h-4 w-4" />
              Ajouter un employé
            </Button>
          </CardHeader>
          <CardContent>
            {employees.length === 0 ? (
              <div className="text-center py-12" data-testid="no-employees-message">
                <Users className="h-16 w-16 mx-auto text-gray-400 mb-4" />
                <p className="text-gray-600 text-lg">Aucun employé enregistré</p>
                <p className="text-gray-500 text-sm mt-2">Cliquez sur "Ajouter un employé" pour commencer</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table className="table-ocean">
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-white">Photo</TableHead>
                      <TableHead className="text-white">Badge</TableHead>
                      <TableHead className="text-white">Nom complet</TableHead>
                      <TableHead className="text-white">Poste</TableHead>
                      <TableHead className="text-white">Bateau</TableHead>
                      <TableHead className="text-white">QR Code</TableHead>
                      <TableHead className="text-white">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {employees.map((employee) => (
                      <TableRow key={employee.id} data-testid={`employee-row-${employee.employee_id}`}>
                        <TableCell>
                          {employee.photo_url ? (
                            <img
                              src={`${BACKEND_URL}${employee.photo_url}`}
                              alt={`${employee.first_name} ${employee.last_name}`}
                              className="h-12 w-12 rounded-full object-cover"
                              data-testid="employee-photo"
                            />
                          ) : (
                            <div className="h-12 w-12 rounded-full bg-gray-200 flex items-center justify-center">
                              <Users className="h-6 w-6 text-gray-400" />
                            </div>
                          )}
                        </TableCell>
                        <TableCell>
                          <a
                            href={`/verify/${employee.employee_id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="badge-ocean cursor-pointer hover:opacity-80 transition-opacity inline-block"
                            data-testid="employee-badge"
                            title="Voir la fiche publique"
                          >
                            {employee.employee_id}
                          </a>
                        </TableCell>
                        <TableCell className="font-medium" data-testid="employee-name">
                          {employee.first_name} {employee.last_name}
                        </TableCell>
                        <TableCell data-testid="employee-position">{employee.position}</TableCell>
                        <TableCell data-testid="employee-boat">{employee.boat || '-'}</TableCell>
                        <TableCell>
                          {employee.qrcode_url && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => downloadQRCode(employee.qrcode_url, employee.employee_id)}
                              data-testid="download-qr-button"
                            >
                              <QrCode className="h-5 w-5" style={{ color: '#0077be' }} />
                            </Button>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => navigate(`/edit-employee/${employee.id}`)}
                              data-testid="edit-button"
                            >
                              <Edit className="h-4 w-4" style={{ color: '#0077be' }} />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteClick(employee)}
                              data-testid="delete-button"
                            >
                              <Trash2 className="h-4 w-4 text-red-500" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmer la suppression</AlertDialogTitle>
            <AlertDialogDescription>
              Êtes-vous sûr de vouloir supprimer l'employé{' '}
              <strong>
                {employeeToDelete?.first_name} {employeeToDelete?.last_name}
              </strong>
              ? Cette action est irréversible.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="cancel-delete-button">Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              className="bg-red-500 hover:bg-red-600"
              data-testid="confirm-delete-button"
            >
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Dashboard;