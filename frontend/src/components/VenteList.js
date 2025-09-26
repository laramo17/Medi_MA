import React, { useEffect, useState } from 'react';
import venteService from '../services/venteService';

const COLORS = {
  primary: '#4F8EF7',
  secondary: '#F7F7F7',
  border: '#E0E0E0',
  background: '#FFFFFF',
  error: '#F7644F',
};

const VenteList = () => {
  const [ventes, setVentes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadVentes();
    // eslint-disable-next-line
  }, []);

  const loadVentes = async () => {
    try {
      setLoading(true);
      setError('');
      console.log('=== LOADING VENTES AND LIGNES ===');
      
      // Load basic ventes first
      const ventesData = await venteService.getVentes();
      console.log('Basic ventes loaded:', ventesData);
      
      // Load all ligne ventes
      const lignesData = await venteService.getAllLigneVentes();
      console.log('Ligne ventes loaded:', lignesData);
      console.log('First ligne structure:', lignesData[0]);
      
      // Combine ventes with their lignes
      const ventesWithLignes = ventesData.map(vente => {
        console.log('Processing vente:', vente.id_vente);
        const lignesForVente = lignesData.filter(ligne => {
          console.log('Checking ligne:', ligne);
          // Try multiple possible structures
          const venteId = ligne.id_vente || 
                         (ligne.id && ligne.id.vente) || 
                         (ligne.vente && ligne.vente.id_vente) || 
                         ligne.vente;
          console.log('Vente ID from ligne:', venteId);
          return venteId === vente.id_vente;
        });
        console.log('Found lignes for vente', vente.id_vente, ':', lignesForVente);
        return {
          ...vente,
          lignes: lignesForVente
        };
      });
      
      console.log('Ventes with lignes combined:', ventesWithLignes);
      setVentes(ventesWithLignes);
      
    } catch (err) {
      console.error('Error loading ventes and lignes:', err);
      setError('Erreur lors du chargement des ventes: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Non définie';
    return new Date(dateString).toLocaleString('fr-FR');
  };

  return (
    <div style={{ padding: 20 }}>
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        marginBottom: 20 
      }}>
        <h3 style={{ color: COLORS.primary, margin: 0 }}>🛒 Liste des Ventes</h3>
        <button 
          onClick={loadVentes}
          disabled={loading}
          style={{
            backgroundColor: COLORS.primary,
            color: 'white',
            border: 'none',
            padding: '8px 16px',
            borderRadius: '6px',
            cursor: loading ? 'not-allowed' : 'pointer',
            fontSize: '14px',
            fontWeight: '500',
            opacity: loading ? 0.6 : 1,
            transition: 'all 0.2s ease',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}
          onMouseEnter={(e) => {
            if (!loading) {
              e.target.style.backgroundColor = '#1a5edb';
            }
          }}
          onMouseLeave={(e) => {
            if (!loading) {
              e.target.style.backgroundColor = COLORS.primary;
            }
          }}
        >
          {loading ? (
            <>
              <span style={{ fontSize: '12px' }}>⏳</span>
              Actualisation...
            </>
          ) : (
            <>
              <span style={{ fontSize: '12px' }}>🔄</span>
              Actualiser
            </>
          )}
        </button>
      </div>
      
      {error && (
        <div style={{ background: COLORS.error, color: 'white', padding: 10, borderRadius: 8, marginBottom: 20 }}>
          {error}
        </div>
      )}
      {loading ? (
        <div style={{ textAlign: 'center', color: COLORS.primary, padding: 40 }}>Chargement des ventes...</div>
      ) : ventes.length === 0 ? (
        <div style={{ textAlign: 'center', color: '#666', background: COLORS.secondary, borderRadius: 12, padding: 40 }}>
          Aucune vente trouvée
        </div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ 
            width: '100%', 
            borderCollapse: 'collapse', 
            background: COLORS.background,
            fontSize: '14px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
          }}>
            <thead>
              <tr style={{ background: COLORS.secondary }}>
                <th style={{ padding: 10, border: `1px solid ${COLORS.border}` }}>Date</th>
                <th style={{ padding: 10, border: `1px solid ${COLORS.border}` }}>Client</th>
                <th style={{ padding: 10, border: `1px solid ${COLORS.border}` }}>Vendeur</th>
                <th style={{ padding: 10, border: `1px solid ${COLORS.border}` }}>Nb Médicaments</th>
                <th style={{ padding: 10, border: `1px solid ${COLORS.border}` }}>Total</th>
                <th style={{ padding: 10, border: `1px solid ${COLORS.border}` }}>Détails Médicaments</th>
              </tr>
            </thead>
            <tbody>
              {ventes.map((vente, index) => (
                <tr key={vente.id_vente} style={{ 
                  background: index % 2 === 0 ? COLORS.background : '#f8f9fa',
                  transition: 'background-color 0.2s ease'
                }}>
                  <td style={{ padding: 10, border: `1px solid ${COLORS.border}` }}>{formatDate(vente.date_vente)}</td>
                  <td style={{ padding: 10, border: `1px solid ${COLORS.border}` }}>
                    {vente.client ? `${vente.client.nom} ${vente.client.prenom}`.trim() : 'Client anonyme'}
                  </td>
                  <td style={{ padding: 10, border: `1px solid ${COLORS.border}` }}>
                    {vente.utilisateur ? vente.utilisateur.nom : 'N/A'}
                  </td>
                  <td style={{ padding: 10, border: `1px solid ${COLORS.border}`, textAlign: 'center' }}>
                    {vente.lignes && vente.lignes.length > 0 ? (
                      <span style={{ 
                        background: '#e3f2fd', 
                        color: '#1976d2', 
                        padding: '4px 8px', 
                        borderRadius: '12px',
                        fontSize: '12px',
                        fontWeight: 'bold'
                      }}>
                        {vente.lignes.length} médicament{vente.lignes.length > 1 ? 's' : ''}
                      </span>
                    ) : (
                      <span style={{ color: '#999' }}>0</span>
                    )}
                  </td>
                  <td style={{ padding: 10, border: `1px solid ${COLORS.border}`, textAlign: 'right', fontWeight: 'bold', color: '#28a745' }}>
                    {vente.total ? vente.total.toFixed(2) : '0.00'} DH
                  </td>
                  <td style={{ padding: 10, border: `1px solid ${COLORS.border}` }}>
                    {vente.lignes && vente.lignes.length > 0 ? (
                      <div style={{ maxHeight: '120px', overflowY: 'auto' }}>
                        {vente.lignes.map((ligne, idx) => (
                          <div key={idx} style={{ 
                            marginBottom: '8px', 
                            padding: '6px',
                            background: '#f8f9fa',
                            borderRadius: '4px',
                            fontSize: '12px',
                            border: '1px solid #e9ecef'
                          }}>
                            <div style={{ fontWeight: 'bold', color: '#495057', marginBottom: '2px' }}>
                              💊 {ligne.medicament ? 
                                `${ligne.medicament.specialite || 'Médicament'} ${ligne.medicament.dosage || ''} ${ligne.medicament.forme || ''}`.trim() : 
                                'Médicament inconnu'
                              }
                            </div>
                            <div style={{ color: '#6c757d', fontSize: '11px' }}>
                              Quantité: <strong>{ligne.quantite || ligne.quantite_vendue || 0}</strong> | 
                              Prix unitaire: <strong>{ligne.prix_unitaire?.toFixed(2) || ligne.prix?.toFixed(2) || '0.00'} DH</strong> | 
                              Sous-total: <strong style={{ color: '#28a745' }}>{ligne.sous_total?.toFixed(2) || '0.00'} DH</strong>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <span style={{ color: '#999', fontStyle: 'italic' }}>Aucun médicament</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default VenteList; 