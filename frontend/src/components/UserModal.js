import React, { useState } from 'react';
import './UserModal.css';

const UserModal = ({ isOpen, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    nom: '',
    email: '',
    mot_de_passe: '',
    role: 'assistant'
  });

  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.nom) {
      newErrors.nom = 'Nom requis';
    }
    if (!formData.email) {
      newErrors.email = 'Email requis';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Format email invalide';
    }
    if (!formData.mot_de_passe) {
      newErrors.mot_de_passe = 'Mot de passe requis';
    } else if (formData.mot_de_passe.length < 6) {
      newErrors.mot_de_passe = 'Minimum 6 caractères';
    }
    if (!formData.role) {
      newErrors.role = 'Rôle requis';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (validateForm()) {
      setIsLoading(true);
      try {
        await onSave(formData);
        setFormData({
          nom: '',
          email: '',
          mot_de_passe: '',
          role: 'assistant'
        });
        setErrors({});
      } catch (error) {
        console.error('Error creating user:', error);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleClose = () => {
    setFormData({
      nom: '',
      email: '',
      mot_de_passe: '',
      role: 'assistant'
    });
    setErrors({});
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2>Nouvel Utilisateur</h2>
          <button className="modal-close" onClick={handleClose}>×</button>
        </div>
        
        <form className="modal-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="nom" className="form-label">Nom complet *</label>
            <input
              id="nom"
              name="nom"
              type="text"
              required
              className={`form-input${errors.nom ? ' error' : ''}`}
              placeholder="Entrez le nom complet"
              value={formData.nom}
              onChange={handleInputChange}
            />
            {errors.nom && (
              <p className="error-message">
                <span className="error-dot"></span>
                {errors.nom}
              </p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="email" className="form-label">Email *</label>
            <input
              id="email"
              name="email"
              type="email"
              required
              className={`form-input${errors.email ? ' error' : ''}`}
              placeholder="Entrez l'email"
              value={formData.email}
              onChange={handleInputChange}
            />
            {errors.email && (
              <p className="error-message">
                <span className="error-dot"></span>
                {errors.email}
              </p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="mot_de_passe" className="form-label">Mot de passe *</label>
            <input
              id="mot_de_passe"
              name="mot_de_passe"
              type="password"
              required
              className={`form-input${errors.mot_de_passe ? ' error' : ''}`}
              placeholder="Entrez le mot de passe"
              value={formData.mot_de_passe}
              onChange={handleInputChange}
            />
            {errors.mot_de_passe && (
              <p className="error-message">
                <span className="error-dot"></span>
                {errors.mot_de_passe}
              </p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="role" className="form-label">Rôle *</label>
            <select
              id="role"
              name="role"
              required
              className={`form-select${errors.role ? ' error' : ''}`}
              value={formData.role}
              onChange={handleInputChange}
            >
              <option value="assistant">Assistant</option>
              <option value="pharmacien">Pharmacien</option>
              <option value="admin">Admin</option>
            </select>
            {errors.role && (
              <p className="error-message">
                <span className="error-dot"></span>
                {errors.role}
              </p>
            )}
          </div>

          <div className="modal-actions">
            <button type="button" className="modal-btn modal-btn-cancel" onClick={handleClose}>
              Annuler
            </button>
            <button 
              type="submit" 
              className="modal-btn modal-btn-save"
              disabled={isLoading}
            >
              {isLoading ? 'Création...' : 'Créer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UserModal;
