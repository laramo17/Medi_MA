import React, { useState, useEffect } from 'react';
import medicamentService from '../services/medicamentService';
import './MedicamentList.css';

const COLORS = {
  primary: '#4F8EF7',
  secondary: '#F7F7F7',
  border: '#E0E0E0',
  background: '#FFFFFF',
  success: '#4FC47A',
  error: '#F7644F',
  warning: '#FFA500',
  info: '#17A2B8',
};

const MedicamentList = () => {
  const [medicaments, setMedicaments] = useState([]);
  const [filteredMedicaments, setFilteredMedicaments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [stockFilter, setStockFilter] = useState('all'); // all, low, out, available
  const [selectedMedicament, setSelectedMedicament] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  useEffect(() => {
    loadMedicaments();
  }, []);

  useEffect(() => {
    filterMedicaments();
  }, [medicaments, searchTerm, stockFilter]);

  const loadMedicaments = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await medicamentService.getAllMedicaments();
      setMedicaments(data);
    } catch (err) {
      setError('Erreur lors du chargement des médicaments: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const filterMedicaments = () => {
    let filtered = medicaments;

    // Apply search filter
    if (searchTerm.trim()) {
      filtered = filtered.filter(med => 
        med.specialite?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        med.dosage?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        med.code?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        med.substanceActive?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply stock filter
    switch (stockFilter) {
      case 'low':
        filtered = filtered.filter(med => med.quantiteStock > 0 && med.quantiteStock <= 5);
        break;
      case 'out':
        filtered = filtered.filter(med => med.quantiteStock <= 0);
        break;
      case 'available':
        filtered = filtered.filter(med => med.quantiteStock > 5);
        break;
      default:
        break;
    }

    setFilteredMedicaments(filtered);
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleStockFilter = (e) => {
    setStockFilter(e.target.value);
  };

  const handleEditMedicament = (medicament) => {
    setSelectedMedicament(medicament);
    setIsEditModalOpen(true);
  };

  const handleAddMedicament = () => {
    setIsAddModalOpen(true);
  };

  const handleUpdateStock = async (medicamentId, newStock) => {
    try {
      await medicamentService.updateStock(medicamentId, newStock);
      await loadMedicaments();
      setError('');
    } catch (err) {
      setError('Erreur lors de la mise à jour du stock: ' + err.message);
    }
  };

  const handleDeleteMedicament = async (medicamentId) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce médicament?')) {
      try {
        await medicamentService.deleteMedicament(medicamentId);
        await loadMedicaments();
        setError('');
      } catch (err) {
        setError('Erreur lors de la suppression: ' + err.message);
      }
    }
  };

  const getStockStatusColor = (medicament) => {
    if (medicament.quantiteStock <= 0) return COLORS.error;
    if (medicament.quantiteStock > 0 && medicament.quantiteStock <= 5) return COLORS.warning;
    return COLORS.success;
  };

  const getStockStatusText = (medicament) => {
    if (medicament.quantiteStock <= 0) return 'Rupture';
    if (medicament.quantiteStock > 0 && medicament.quantiteStock <= 5) return 'Critique';
    return 'Disponible';
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px', color: COLORS.primary }}>
        Chargement des médicaments...
      </div>
    );
  }

  return (
    <div className="medicament-list" style={{ padding: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h3 style={{ color: COLORS.primary, margin: 0 }}>
          💊 Gestion des Médicaments ({filteredMedicaments.length} médicaments)
        </h3>
        <button
          onClick={handleAddMedicament}
          style={{
            background: COLORS.success,
            color: 'white',
            border: 'none',
            padding: '10px 20px',
            borderRadius: 8,
            cursor: 'pointer',
            fontWeight: 600,
          }}
        >
          ➕ Nouveau Médicament
        </button>
      </div>

      {error && (
        <div style={{ background: COLORS.error, color: 'white', padding: 10, borderRadius: 8, marginBottom: 20 }}>
          {error}
        </div>
      )}

      {/* Filters */}
      <div style={{
        display: 'flex',
        gap: 16,
        marginBottom: 20,
        alignItems: 'center',
        background: COLORS.secondary,
        padding: 16,
        borderRadius: 8,
      }}>
        <div style={{ flex: 1 }}>
          <input
            type="text"
            placeholder="Rechercher par spécialité, dosage, code..."
            value={searchTerm}
            onChange={handleSearch}
            style={{
              width: '100%',
              padding: '8px 12px',
              borderRadius: 6,
              border: `1px solid ${COLORS.border}`,
              fontSize: 14,
            }}
          />
        </div>
        <select
          value={stockFilter}
          onChange={handleStockFilter}
          style={{
            padding: '8px 12px',
            borderRadius: 6,
            border: `1px solid ${COLORS.border}`,
            fontSize: 14,
          }}
        >
          <option value="all">Tous les stocks</option>
          <option value="available">Stock disponible</option>
          <option value="low">Stock critique</option>
          <option value="out">Rupture de stock</option>
        </select>
        <button
          onClick={loadMedicaments}
          style={{
            background: COLORS.primary,
            color: 'white',
            border: 'none',
            padding: '8px 16px',
            borderRadius: 6,
            cursor: 'pointer',
          }}
        >
          🔄 Actualiser
        </button>
      </div>

      {/* Medicaments Table */}
      <div style={{ overflowX: 'auto' }}>
        <table style={{
          width: '100%',
          borderCollapse: 'collapse',
          background: COLORS.background,
          fontSize: '14px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        }}>
          <thead>
            <tr style={{ background: COLORS.secondary }}>
              <th style={{ padding: 12, border: `1px solid ${COLORS.border}`, textAlign: 'left' }}>Spécialité</th>
              <th style={{ padding: 12, border: `1px solid ${COLORS.border}`, textAlign: 'left' }}>Dosage</th>
              <th style={{ padding: 12, border: `1px solid ${COLORS.border}`, textAlign: 'left' }}>Forme</th>
              <th style={{ padding: 12, border: `1px solid ${COLORS.border}`, textAlign: 'center' }}>Stock</th>
              <th style={{ padding: 12, border: `1px solid ${COLORS.border}`, textAlign: 'right' }}>PPV (DH)</th>
              <th style={{ padding: 12, border: `1px solid ${COLORS.border}`, textAlign: 'center' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredMedicaments.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', color: '#666', padding: '2rem' }}>
                  Aucun médicament trouvé
                </td>
              </tr>
            ) : (
              filteredMedicaments.map((medicament, index) => (
                <tr key={medicament.id} style={{
                  background: index % 2 === 0 ? COLORS.background : '#f8f9fa',
                  transition: 'background-color 0.2s ease',
                }}>
                  <td style={{ padding: 12, border: `1px solid ${COLORS.border}` }}>
                    <div>
                      <div style={{ fontWeight: 600, color: COLORS.primary }}>
                        {medicament.specialite || 'N/A'}
                      </div>
                      <div style={{ fontSize: 12, color: '#666' }}>
                        {medicament.substanceActive || 'N/A'}
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: 12, border: `1px solid ${COLORS.border}` }}>
                    {medicament.dosage || 'N/A'}
                  </td>
                  <td style={{ padding: 12, border: `1px solid ${COLORS.border}` }}>
                    {medicament.forme || 'N/A'}
                  </td>
                  <td style={{ padding: 12, border: `1px solid ${COLORS.border}`, textAlign: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                      <span style={{
                        padding: '4px 8px',
                        borderRadius: '4px',
                        fontSize: 12,
                        fontWeight: 600,
                        color: 'white',
                        background: getStockStatusColor(medicament),
                      }}>
                        {medicament.quantiteStock}
                      </span>
                      <span style={{ fontSize: 12, color: getStockStatusColor(medicament) }}>
                        {getStockStatusText(medicament)}
                      </span>
                    </div>
                  </td>
                  <td style={{ padding: 12, border: `1px solid ${COLORS.border}`, textAlign: 'right' }}>
                    {medicament.ppv?.toFixed(2) || '0.00'}
                  </td>
                  <td style={{ padding: 12, border: `1px solid ${COLORS.border}`, textAlign: 'center' }}>
                    <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
                      <button
                        onClick={() => handleEditMedicament(medicament)}
                        style={{
                          background: COLORS.info,
                          color: 'white',
                          border: 'none',
                          padding: '4px 8px',
                          borderRadius: 4,
                          cursor: 'pointer',
                          fontSize: 12,
                        }}
                      >
                        ✏️ Modifier
                      </button>
                      <button
                        onClick={() => handleDeleteMedicament(medicament.id)}
                        style={{
                          background: COLORS.error,
                          color: 'white',
                          border: 'none',
                          padding: '4px 8px',
                          borderRadius: 4,
                          cursor: 'pointer',
                          fontSize: 12,
                        }}
                      >
                        🗑️ Supprimer
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Stock Summary */}
      <div style={{
        marginTop: 20,
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: 16,
      }}>
        <div style={{
          background: COLORS.success,
          color: 'white',
          padding: 16,
          borderRadius: 8,
          textAlign: 'center',
        }}>
          <h4 style={{ margin: '0 0 8px 0' }}>Stock Disponible</h4>
          <p style={{ margin: 0, fontSize: 24, fontWeight: 600 }}>
            {medicaments.filter(m => m.quantiteStock > 5).length}
          </p>
        </div>
        <div style={{
          background: COLORS.warning,
          color: 'white',
          padding: 16,
          borderRadius: 8,
          textAlign: 'center',
        }}>
          <h4 style={{ margin: '0 0 8px 0' }}>Stock Critique</h4>
          <p style={{ margin: 0, fontSize: 24, fontWeight: 600 }}>
            {medicaments.filter(m => m.quantiteStock > 0 && m.quantiteStock <= 5).length}
          </p>
        </div>
        <div style={{
          background: COLORS.error,
          color: 'white',
          padding: 16,
          borderRadius: 8,
          textAlign: 'center',
        }}>
          <h4 style={{ margin: '0 0 8px 0' }}>Rupture de Stock</h4>
          <p style={{ margin: 0, fontSize: 24, fontWeight: 600 }}>
            {medicaments.filter(m => m.quantiteStock <= 0).length}
          </p>
        </div>
      </div>
    </div>
  );
};

export default MedicamentList; 