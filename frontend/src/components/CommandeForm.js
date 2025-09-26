import React, { useState, useEffect } from 'react';
import fournisseurService from '../services/fournisseurService';
import medicamentService from '../services/medicamentService';
import commandeService from '../services/commandeService';
import './CommandeForm.css';

const COLORS = {
  primary: '#4F8EF7',
  secondary: '#F7F7F7',
  accent: '#F76F4F',
  border: '#E0E0E0',
  background: '#FFFFFF',
  success: '#4FC47F',
  error: '#F76F4F',
};

const CommandeForm = () => {
  const [fournisseurs, setFournisseurs] = useState([]);
  const [medicaments, setMedicaments] = useState([]);
  const [selectedFournisseur, setSelectedFournisseur] = useState('');
  const [lines, setLines] = useState([{ medicamentId: '', quantite: 1 }]);
  const [total, setTotal] = useState(0);
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState('autocomplete');
  const [activeAutocomplete, setActiveAutocomplete] = useState(-1);

  useEffect(() => {
    loadFournisseurs();
    loadMedicaments();
  }, []);

  useEffect(() => {
    let t = 0;
    lines.forEach(line => {
      const med = medicaments.find(m => m.id === parseInt(line.medicamentId));
      if (med && line.quantite > 0) {
        // Convertir la valeur pfht en double
        const pfhtValue = parseFloat(med.pfht?.replace(',', '.') || 0);
        t += pfhtValue * line.quantite;
      }
    });
    setTotal(t);
  }, [lines, medicaments]);

  const loadFournisseurs = async () => {
    try {
      const fournisseursData = await fournisseurService.getAllFournisseurs();
      setFournisseurs(fournisseursData);
    } catch (error) {
      console.error('Error loading fournisseurs:', error);
    }
  };

  const loadMedicaments = async () => {
    try {
      const meds = await medicamentService.getAllMedicaments();
      meds.sort((a, b) => a.specialite.localeCompare(b.specialite));
      setMedicaments(meds);
    } catch (error) {
      console.error('Error loading medicaments:', error);
    }
  };

  const handleLineChange = (idx, field, value) => {
    setLines(lines => lines.map((l, i) => i === idx ? { ...l, [field]: value } : l));
  };

  const addLine = () => setLines([...lines, { medicamentId: '', quantite: 1 }]);
  const removeLine = idx => setLines(lines => lines.length > 1 ? lines.filter((_, i) => i !== idx) : lines);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSuccess('');

    if (!selectedFournisseur) {
      setSuccess('Erreur: Veuillez sélectionner un fournisseur');
      setLoading(false);
      return;
    }

    const commandeData = {
      fournisseurId: parseInt(selectedFournisseur),
      date_commande: new Date().toISOString().split('T')[0],
      statut: 'en_attente',
      lignes: lines.filter(l => l.medicamentId && l.quantite > 0).map(l => {
        const med = medicaments.find(m => m.id === parseInt(l.medicamentId));
        return {
          medicamentId: parseInt(l.medicamentId),
          quantite_commandee: parseInt(l.quantite),
          quantite_recue: 0,
          prix_achat: med ? parseFloat(med.pfht?.replace(',', '.') || 0) : 0
        };
      })
    };

    if (commandeData.lignes.length === 0) {
      setSuccess('Erreur: Veuillez sélectionner au moins un médicament');
      setLoading(false);
      return;
    }

    try {
      await commandeService.createCommande(commandeData);
      setSuccess('Commande créée avec succès !');
      setLines([{ medicamentId: '', quantite: 1 }]);
      setSelectedFournisseur('');
    } catch (err) {
      setSuccess('Erreur lors de la création de la commande: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const getFilteredMedicaments = (input) => {
    if (!input) return medicaments;
    return medicaments.filter(m => m.specialite.toLowerCase().startsWith(input.toLowerCase()));
  };

  const getMedicamentPrice = (medicamentId) => {
    const med = medicaments.find(m => m.id === parseInt(medicamentId));
    if (!med) return 0;
    return parseFloat(med.pfht?.replace(',', '.') || 0);
  };

  return (
    <form className="commande-form" onSubmit={handleSubmit} style={{
      background: COLORS.background,
      borderRadius: 12,
      boxShadow: '0 2px 8px rgba(0,0,0,0.07)',
      padding: 24,
      marginBottom: 32,
      border: `1px solid ${COLORS.border}`
    }}>
      <div style={{display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16}}>
        <label style={{fontWeight: 600, color: COLORS.primary}}>Fournisseur:</label>
        <select 
          value={selectedFournisseur} 
          onChange={e => setSelectedFournisseur(e.target.value)} 
          required
          style={{padding: 8, borderRadius: 8, border: `1px solid ${COLORS.border}`, flex: 1}}
        >
          <option value="">Sélectionner un fournisseur...</option>
          {fournisseurs.map(f => (
            <option key={f.id_fournisseur} value={f.id_fournisseur}>{f.nom}</option>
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
                value={line.input || ''}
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
                      {m.specialite} <span style={{color: '#888'}}>({m.dosage}) - PFHT: {m.pfht} DH</span>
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
                <option key={m.id} value={m.id}>{m.specialite} ({m.dosage}) - PFHT: {m.pfht} DH</option>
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
            placeholder="Qté"
          />
          
          <div style={{
            width: 100, 
            padding: 8, 
            borderRadius: 8, 
            background: '#f8f9fa', 
            border: `1px solid ${COLORS.border}`,
            textAlign: 'center',
            fontWeight: 600,
            color: COLORS.primary
          }}>
            {line.medicamentId ? `${getMedicamentPrice(line.medicamentId)} DH` : '0 DH'}
          </div>
          
          <button type="button" onClick={() => removeLine(idx)} disabled={lines.length === 1} style={{background: COLORS.accent, color: '#fff', border: 'none', borderRadius: 8, padding: '6px 12px', cursor: 'pointer'}}>–</button>
          {idx === lines.length - 1 && <button type="button" onClick={addLine} style={{background: COLORS.primary, color: '#fff', border: 'none', borderRadius: 8, padding: '6px 12px', cursor: 'pointer'}}>+</button>}
        </div>
      ))}
      
      <div style={{marginBottom: 16, fontWeight: 600, color: COLORS.primary, fontSize: 18}}>Total: <span style={{color: COLORS.accent}}>{total.toFixed(2)} DH</span></div>
      
      <button
        type="submit"
        disabled={loading || !selectedFournisseur || lines.some(l => !l.medicamentId || l.quantite < 1)}
        style={{background: COLORS.primary, color: '#fff', border: 'none', borderRadius: 8, padding: '12px 32px', fontWeight: 600, fontSize: 16, cursor: 'pointer'}}
      >
        {loading ? 'Création...' : 'Créer la commande'}
      </button>
      
      {success && <div style={{marginTop: 16, color: success.startsWith('Erreur') ? COLORS.error : COLORS.success, fontWeight: 600}}>{success}</div>}
    </form>
  );
};

export default CommandeForm; 