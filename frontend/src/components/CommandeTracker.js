import React, { useState, useEffect } from 'react';
import commandeService from '../services/commandeService';
import './CommandeTracker.css';

const COLORS = {
  primary: '#4F8EF7',
  secondary: '#F7F7F7',
  accent: '#F76F4F',
  border: '#E0E0E0',
  background: '#FFFFFF',
  success: '#4FC47A',
  error: '#F7644F',
  warning: '#FFA500',
  info: '#17A2B8',
};

const STATUT_COLORS = {
  en_attente: COLORS.warning,
  reçue: COLORS.success,
  partielle: COLORS.info,
  annulée: COLORS.error,
};

const STATUT_LABELS = {
  en_attente: 'En attente',
  reçue: 'Reçue',
  partielle: 'Partielle',
  annulée: 'Annulée',
};

const CommandeTracker = () => {
  const [commandes, setCommandes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedCommande, setSelectedCommande] = useState(null);
  const [filterStatut, setFilterStatut] = useState('');

  useEffect(() => {
    loadCommandes();
    // eslint-disable-next-line
  }, []);

  const loadCommandes = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await commandeService.getAllCommandes();
      setCommandes(data);
    } catch (err) {
      setError('Erreur lors du chargement des commandes: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleStatutChange = async (commandeId, newStatut) => {
    try {
      await commandeService.updateCommandeStatut(commandeId, newStatut);
      await loadCommandes();
      setError('');
    } catch (err) {
      setError('Erreur lors de la mise à jour du statut: ' + err.message);
    }
  };

  const handleQuantiteRecueChange = async (commandeId, medicamentId, quantiteRecue) => {
    try {
      await commandeService.updateLigneCommande(commandeId, medicamentId, quantiteRecue);
      if (selectedCommande) {
        await getCommandeDetails(commandeId);
      }
      await loadCommandes();
      setError('');
    } catch (err) {
      setError('Erreur lors de la mise à jour de la quantité: ' + err.message);
    }
  };

  const handleApplyPartial = async (commandeId) => {
    try {
      await commandeService.applyPartialReceipt(commandeId);
      if (selectedCommande) {
        await getCommandeDetails(commandeId);
      }
      await loadCommandes();
      setError('');
    } catch (err) {
      setError('Erreur lors de l\'application de la réception partielle: ' + err.message);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Non définie';
    return new Date(dateString).toLocaleString('fr-FR');
  };

  const getFilteredCommandes = () => {
    if (!filterStatut) return commandes;
    return commandes.filter(c => c.statut === filterStatut);
  };

  const getCommandeDetails = async (commandeId) => {
    try {
      const commande = await commandeService.getCommandeById(commandeId);
      setSelectedCommande(commande);
    } catch (err) {
      setError('Erreur lors du chargement des détails: ' + err.message);
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px', color: COLORS.primary }}>
        Chargement des commandes...
      </div>
    );
  }

  return (
    <div className="commande-tracker" style={{ padding: 20 }}>
      <h2 style={{ color: COLORS.primary, marginBottom: 20 }}>
        📋 Suivi des Commandes
      </h2>

      {error && (
        <div style={{
          background: COLORS.error,
          color: 'white',
          padding: 10,
          borderRadius: 8,
          marginBottom: 20,
        }}>
          {error}
        </div>
      )}

      {/* Filtres */}
      <div style={{
        display: 'flex',
        gap: 16,
        marginBottom: 20,
        alignItems: 'center',
        background: COLORS.secondary,
        padding: 16,
        borderRadius: 8,
      }}>
        <label style={{ fontWeight: 600, color: COLORS.primary }}>
          Filtrer par statut:
        </label>
        <select
          value={filterStatut}
          onChange={e => setFilterStatut(e.target.value)}
          style={{ padding: 8, borderRadius: 8, border: `1px solid ${COLORS.border}` }}
        >
          <option value="">Tous les statuts</option>
          {Object.entries(STATUT_LABELS).map(([key, label]) => (
            <option key={key} value={key}>{label}</option>
          ))}
        </select>
        <button
          onClick={loadCommandes}
          style={{
            background: COLORS.primary,
            color: 'white',
            border: 'none',
            padding: '8px 16px',
            borderRadius: 8,
            cursor: 'pointer',
          }}
        >
          🔄 Actualiser
        </button>
      </div>

      {/* Liste des commandes */}
      <div style={{ display: 'grid', gap: 16 }}>
        {getFilteredCommandes().map(commande => (
          <div key={commande.id_commande} style={{
            background: COLORS.background,
            border: `1px solid ${COLORS.border}`,
            borderRadius: 12,
            padding: 20,
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div>
                <h3 style={{ color: COLORS.primary, margin: '0 0 8px 0' }}>
                  Commande #{commande.id_commande}
                </h3>
                <p style={{ margin: '4px 0', color: '#666' }}>
                  <strong>Fournisseur:</strong> {commande.fournisseur?.nom || 'N/A'}
                </p>
                <p style={{ margin: '4px 0', color: '#666' }}>
                  <strong>Date commande:</strong> {formatDate(commande.date_commande)}
                </p>
                {commande.date_reception && (
                  <p style={{ margin: '4px 0', color: '#666' }}>
                    <strong>Date réception:</strong> {formatDate(commande.date_reception)}
                  </p>
                )}
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{
                  background: STATUT_COLORS[commande.statut] || COLORS.border,
                  color: 'white',
                  padding: '8px 16px',
                  borderRadius: 20,
                  fontWeight: 600,
                  marginBottom: 8,
                }}>
                  {STATUT_LABELS[commande.statut] || commande.statut}
                </div>
                <select
                  value={commande.statut}
                  onChange={e => handleStatutChange(commande.id_commande, e.target.value)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: 6,
                    border: `1px solid ${COLORS.border}`,
                    fontSize: 14,
                  }}
                >
                  {Object.entries(STATUT_LABELS).map(([key, label]) => (
                    <option key={key} value={key}>{label}</option>
                  ))}
                </select>
              </div>
            </div>
            <button
              onClick={() => getCommandeDetails(commande.id_commande)}
              style={{
                background: COLORS.info,
                color: 'white',
                border: 'none',
                padding: '8px 16px',
                borderRadius: 8,
                cursor: 'pointer',
                fontSize: 14,
              }}
            >
              📋 Voir détails
            </button>
          </div>
        ))}
      </div>

      {getFilteredCommandes().length === 0 && (
        <div style={{
          textAlign: 'center',
          padding: 50,
          color: '#666',
          background: COLORS.secondary,
          borderRadius: 12,
        }}>
          {filterStatut ? `Aucune commande avec le statut "${STATUT_LABELS[filterStatut]}"` : 'Aucune commande trouvée'}
        </div>
      )}

      {/* Modal pour les détails */}
      {selectedCommande && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.4)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
        }}>
          <div style={{
            background: COLORS.background,
            borderRadius: 12,
            padding: 24,
            maxWidth: '80%',
            maxHeight: '80%',
            overflow: 'auto',
            boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h3 style={{ color: COLORS.primary, margin: 0 }}>
                Détails Commande #{selectedCommande.commande.id_commande}
              </h3>
              <button
                onClick={() => setSelectedCommande(null)}
                style={{
                  background: COLORS.error,
                  color: 'white',
                  border: 'none',
                  padding: '8px 16px',
                  borderRadius: 8,
                  cursor: 'pointer',
                }}
              >
                ✕ Fermer
              </button>
            </div>
            <div style={{ marginBottom: 20 }}>
              <p><strong>Fournisseur:</strong> {selectedCommande.commande.fournisseur?.nom}</p>
              <p><strong>Date commande:</strong> {selectedCommande.date_commande_str || formatDate(selectedCommande.commande.date_commande)}</p>
              <p><strong>Date réception:</strong> {selectedCommande.date_reception_str || formatDate(selectedCommande.commande.date_reception)}</p>
              <p><strong>Statut:</strong> {STATUT_LABELS[selectedCommande.commande.statut]}</p>
              <p><strong>Total commandé:</strong> {selectedCommande.totalCommandee?.toFixed(2) || '0.00'} DH</p>
              <p><strong>Total reçu:</strong> {selectedCommande.totalRecue?.toFixed(2) || '0.00'} DH</p>
              <p><strong>Nombre de lignes:</strong> {selectedCommande.nombreLignes || 0}</p>
              
              {/* Check if there are partial receipts to apply */}
              {selectedCommande.lignes && selectedCommande.lignes.some(ligne => 
                ligne.quantite_recue > 0 && ligne.quantite_recue < ligne.quantite_commandee
              ) && (
                <div style={{ 
                  marginTop: 16, 
                  padding: 12, 
                  background: COLORS.warning + '20', 
                  borderRadius: 8, 
                  border: `1px solid ${COLORS.warning}` 
                }}>
                  <p style={{ margin: '0 0 8px 0', fontWeight: 600, color: COLORS.warning }}>
                    ⚠️ Réception partielle détectée
                  </p>
                  <p style={{ margin: '0 0 12px 0', fontSize: 14 }}>
                    Vous avez reçu des quantités partielles. Cliquez sur "Appliquer" pour mettre à jour les quantités restantes.
                  </p>
                  <button
                    onClick={() => handleApplyPartial(selectedCommande.commande.id_commande)}
                    style={{
                      background: COLORS.warning,
                      color: 'white',
                      border: 'none',
                      padding: '8px 16px',
                      borderRadius: 8,
                      cursor: 'pointer',
                      fontWeight: 600,
                    }}
                  >
                    ✅ Appliquer la réception partielle
                  </button>
                </div>
              )}
            </div>
            <div>
              <h4 style={{ color: COLORS.primary, marginBottom: 12 }}>Lignes de commande:</h4>
              {selectedCommande.lignes && selectedCommande.lignes.length > 0 ? (
                <div style={{ display: 'grid', gap: 12 }}>
                  {selectedCommande.lignes.map((ligne, index) => (
                    <div key={index} style={{
                      background: COLORS.secondary,
                      padding: 16,
                      borderRadius: 8,
                      border: `1px solid ${COLORS.border}`,
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <p style={{ margin: '4px 0', fontWeight: 600 }}>
                            {ligne.medicament?.specialite} ({ligne.medicament?.dosage})
                          </p>
                          <p style={{ margin: '4px 0', color: '#666' }}>
                            Quantité commandée: {ligne.quantite_commandee} | 
                            Quantité reçue: {ligne.quantite_recue} | 
                            Prix: {ligne.prix_achat} DH | Montant: {(ligne.prix_achat * ligne.quantite_commandee).toFixed(2)} DH
                          </p>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <input
                            type="number"
                            min="0"
                            max={ligne.quantite_commandee}
                            value={ligne.quantite_recue || 0}
                            onChange={e => {
                              const newValue = parseInt(e.target.value) || 0;
                              handleQuantiteRecueChange(
                                selectedCommande.commande.id_commande,
                                ligne.medicament.id,
                                newValue
                              );
                            }}
                            style={{
                              width: 80,
                              padding: 6,
                              borderRadius: 6,
                              border: `1px solid ${COLORS.border}`,
                            }}
                          />
                          <span style={{ fontSize: 14, color: '#666' }}>/ {ligne.quantite_commandee}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ color: '#666', fontStyle: 'italic' }}>
                  Aucune ligne de commande trouvée
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CommandeTracker; 