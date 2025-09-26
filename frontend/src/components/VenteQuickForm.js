import React, { useState, useEffect } from 'react';
import venteService from '../services/venteService';
import clientService from '../services/clientService';
import medicamentService from '../services/medicamentService';
import { authService } from '../services/authService';

const COLORS = {
  primary: '#4F8EF7',
  secondary: '#F7F7F7',
  accent: '#F76F4F',
  border: '#E0E0E0',
  background: '#FFFFFF',
  success: '#4FC47F',
  error: '#F76F4F',
};

const VenteQuickForm = () => {
  const [clients, setClients] = useState([]);
  const [medicaments, setMedicaments] = useState([]);
  const [selectedClient, setSelectedClient] = useState('');
  const [lines, setLines] = useState([{ medicamentId: '', quantite: 1, input: '' }]);
  const [total, setTotal] = useState(0);
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState('autocomplete'); // 'autocomplete' or 'dropdown'
  const [activeAutocomplete, setActiveAutocomplete] = useState(-1);
  const [stockErrors, setStockErrors] = useState([]);

  useEffect(() => {
    clientService.getAllClients().then(setClients);
    medicamentService.getAllMedicaments().then(meds => {
      // Sort alphabetically by specialite
      meds.sort((a, b) => a.specialite.localeCompare(b.specialite));
      setMedicaments(meds);
    });
  }, []);

  // Check stock whenever lines or medicaments change
  useEffect(() => {
    const errors = lines.map(line => {
      if (!line.medicamentId) return '';
      const med = medicaments.find(m => m.id === parseInt(line.medicamentId));
      if (!med) return '';
      if (line.quantite > med.quantiteStock) {
        return `Stock insuffisant pour ${med.specialite} (stock: ${med.quantiteStock})`;
      }
      return '';
    });
    setStockErrors(errors);
  }, [lines, medicaments]);

  useEffect(() => {
    let t = 0;
    lines.forEach(line => {
      const med = medicaments.find(m => m.id === parseInt(line.medicamentId));
      if (med && line.quantite > 0) {
        t += (med.ppv || 0) * line.quantite;
      }
    });
    setTotal(t);
  }, [lines, medicaments]);

  const handleLineChange = (idx, field, value) => {
    setLines(lines => lines.map((l, i) => i === idx ? { ...l, [field]: value } : l));
  };

  const addLine = () => setLines([...lines, { medicamentId: '', quantite: 1, input: '' }]);
  const removeLine = idx => setLines(lines => lines.length > 1 ? lines.filter((_, i) => i !== idx) : lines);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSuccess('');
    const currentUser = authService.getCurrentUser();
    
    if (!currentUser) {
      setSuccess('Erreur: Utilisateur non connecté');
      setLoading(false);
      return;
    }
    
    // Prevent submit if any stock error
    if (stockErrors.some(err => err)) {
      setSuccess('Erreur: Stock insuffisant pour un ou plusieurs médicaments');
      setLoading(false);
      return;
    }

    const venteData = {
      clientId: selectedClient ? parseInt(selectedClient) : null,
      utilisateurId: currentUser.id_utilisateur,
      lignes: lines.filter(l => l.medicamentId && l.quantite > 0).map(l => ({
        medicamentId: parseInt(l.medicamentId),
        quantite: parseInt(l.quantite)
      }))
    };
    
    if (venteData.lignes.length === 0) {
      setSuccess('Erreur: Veuillez sélectionner au moins un médicament');
      setLoading(false);
      return;
    }
    
    try {
      await venteService.createVente(venteData);
      setSuccess('Vente enregistrée avec succès !');
      setLines([{ medicamentId: '', quantite: 1, input: '' }]);
      setSelectedClient('');
    } catch (err) {
      setSuccess('Erreur lors de la vente: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Autocomplete helpers
  const getFilteredMedicaments = (input) => {
    if (!input) return medicaments;
    return medicaments.filter(m => m.specialite.toLowerCase().startsWith(input.toLowerCase()));
  };

  // UI
  return (
    <form className="vente-quick-form" onSubmit={handleSubmit} style={{
      background: COLORS.background,
      borderRadius: 12,
      boxShadow: '0 2px 8px rgba(0,0,0,0.07)',
      padding: 24,
      marginBottom: 32,
      border: `1px solid ${COLORS.border}`
    }}>
      <div style={{display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16}}>
        <label style={{fontWeight: 600, color: COLORS.primary}}>Client:</label>
        <select value={selectedClient} onChange={e => setSelectedClient(e.target.value)} style={{padding: 8, borderRadius: 8, border: `1px solid ${COLORS.border}`}}>
          <option value="">Client occasionnel (anonyme)</option>
          {clients.map(c => (
            <option key={c.id_client} value={c.id_client}>{c.nom} {c.prenom}</option>
          ))}
        </select>
      </div>
      <div style={{display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16}}>
        <label style={{fontWeight: 600, color: COLORS.primary}}>Mode de sélection du médicament:</label>
        <label style={{marginRight: 8}}>
          <input type="radio" checked={mode === 'autocomplete'} onChange={() => setMode('autocomplete')} /> Autocomplete
        </label>
        <label>
          <input type="radio" checked={mode === 'dropdown'} onChange={() => setMode('dropdown')} /> Liste déroulante
        </label>
      </div>
      {lines.map((line, idx) => (
        <div key={idx} style={{display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12, background: COLORS.secondary, borderRadius: 8, padding: 8}}>
          {mode === 'autocomplete' ? (
            <div style={{position: 'relative', flex: 1}}>
              <input
                type="text"
                placeholder="Nom du médicament..."
                value={line.input}
                style={{width: '100%', padding: 8, borderRadius: 8, border: `1px solid ${COLORS.border}`}}
                onChange={e => {
                  handleLineChange(idx, 'input', e.target.value);
                  handleLineChange(idx, 'medicamentId', '');
                  setActiveAutocomplete(idx);
                }}
                onFocus={() => setActiveAutocomplete(idx)}
                autoComplete="off"
              />
              {activeAutocomplete === idx && getFilteredMedicaments(line.input).length > 0 && (
                <div style={{position: 'absolute', zIndex: 10, background: COLORS.background, border: `1px solid ${COLORS.border}`, borderRadius: 8, width: '100%', maxHeight: 180, overflowY: 'auto', boxShadow: '0 2px 8px rgba(0,0,0,0.07)'}}>
                  {getFilteredMedicaments(line.input).map(m => (
                    <div
                      key={m.id}
                      style={{padding: 8, cursor: 'pointer', color: COLORS.primary, borderBottom: `1px solid ${COLORS.border}`}}
                      onMouseDown={() => {
                        handleLineChange(idx, 'input', m.specialite);
                        handleLineChange(idx, 'medicamentId', m.id.toString());
                        setActiveAutocomplete(-1);
                      }}
                    >
                      {m.specialite} <span style={{color: '#888'}}>({m.dosage})</span> <span style={{color: '#4FC47F', fontWeight: 600}}>[Stock: {m.quantiteStock}]</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <select
              value={line.medicamentId}
              onChange={e => {
                handleLineChange(idx, 'medicamentId', e.target.value);
                const med = medicaments.find(m => m.id === parseInt(e.target.value));
                handleLineChange(idx, 'input', med ? med.specialite : '');
              }}
              required
              style={{flex: 1, padding: 8, borderRadius: 8, border: `1px solid ${COLORS.border}`}}
            >
              <option value="">Sélectionner un médicament...</option>
              {medicaments.map(m => (
                <option key={m.id} value={m.id}>{m.specialite} ({m.dosage}) [Stock: {m.quantiteStock}]</option>
              ))}
            </select>
          )}
          <input
            type="number"
            min="1"
            value={line.quantite}
            style={{width: 70, padding: 8, borderRadius: 8, border: `1px solid ${COLORS.border}`}}
            onChange={e => handleLineChange(idx, 'quantite', parseInt(e.target.value)||1)}
            required
          />
          <button type="button" onClick={() => removeLine(idx)} disabled={lines.length === 1} style={{background: COLORS.accent, color: '#fff', border: 'none', borderRadius: 8, padding: '6px 12px', cursor: 'pointer'}}>–</button>
          {idx === lines.length - 1 && <button type="button" onClick={addLine} style={{background: COLORS.primary, color: '#fff', border: 'none', borderRadius: 8, padding: '6px 12px', cursor: 'pointer'}}>+</button>}
          {stockErrors[idx] && <span style={{color: COLORS.error, marginLeft: 8, fontWeight: 600}}>{stockErrors[idx]}</span>}
        </div>
      ))}
      <div style={{marginBottom: 16, fontWeight: 600, color: COLORS.primary, fontSize: 18}}>Total: <span style={{color: COLORS.accent}}>{total.toFixed(2)} DH</span></div>
      <button
        type="submit"
        disabled={loading || lines.some(l => !l.medicamentId || l.quantite < 1) || stockErrors.some(err => err)}
        style={{background: COLORS.primary, color: '#fff', border: 'none', borderRadius: 8, padding: '12px 32px', fontWeight: 600, fontSize: 16, cursor: 'pointer'}}
      >
        {loading ? 'Enregistrement...' : 'Valider la vente'}
      </button>
      {success && <div style={{marginTop: 16, color: success.startsWith('Erreur') ? COLORS.error : COLORS.success, fontWeight: 600}}>{success}</div>}
    </form>
  );
};

export default VenteQuickForm; 