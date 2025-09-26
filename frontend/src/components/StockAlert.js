import React, { useState, useEffect } from 'react';
import medicamentService from '../services/medicamentService';
import './StockAlert.css';

const StockAlert = () => {
  const [lowStockMedicaments, setLowStockMedicaments] = useState([]);
  const [isVisible, setIsVisible] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    const checkLowStock = async () => {
      try {
        const medicaments = await medicamentService.getLowStockMedicaments();
        setLowStockMedicaments(medicaments);
        setIsVisible(medicaments.length > 0);
      } catch (error) {
        console.error('Erreur lors de la vérification du stock faible:', error);
      }
    };

    // Vérifier au chargement
    checkLowStock();

    // Vérifier toutes les 5 minutes
    const interval = setInterval(checkLowStock, 5 * 60 * 1000);

    return () => clearInterval(interval);
  }, []);

  if (!isVisible) return null;

  return (
    <div className="stock-alert">
      <div className="stock-alert-header" onClick={() => setIsExpanded(!isExpanded)}>
        <div className="stock-alert-icon">⚠️</div>
                  <div className="stock-alert-title">
            Stock critique ({lowStockMedicaments.length} médicament{lowStockMedicaments.length > 1 ? 's' : ''})
          </div>
        <div className="stock-alert-toggle">
          {isExpanded ? '▼' : '▶'}
        </div>
      </div>
      
      {isExpanded && (
        <div className="stock-alert-content">
          <div className="stock-alert-message">
            Les médicaments suivants ont un stock critique (entre 1 et 5 unités) :
          </div>
          <div className="stock-alert-list">
            {lowStockMedicaments.map((medicament) => (
              <div key={medicament.id} className="stock-alert-item">
                <div className="medicament-name">
                  {medicament.specialite} - {medicament.dosage} {medicament.forme}
                </div>
                <div className="medicament-stock">
                  Stock: {medicament.quantiteStock} unité{medicament.quantiteStock > 1 ? 's' : ''}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default StockAlert; 