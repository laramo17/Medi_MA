import React, { useState } from 'react';
import './ClientModal.css';

const ClientModal = ({ isOpen, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    nom: '',
    prenom: '',
    email: '',
    telephone: '',
    adresse: '',
    date_naissance: ''
  });

  const [errors, setErrors] = useState({});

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
    if (!formData.prenom) {
      newErrors.prenom = 'Prénom requis';
    }
    if (!formData.email) {
      newErrors.email = 'Email requis';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Format email invalide';
    }
    if (!formData.telephone) {
      newErrors.telephone = 'Téléphone requis';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      onSave(formData);
      setFormData({
        nom: '',
        prenom: '',
        email: '',
        telephone: '',
        adresse: '',
        date_naissance: ''
      });
      setErrors({});
    }
  };

  const handleClose = () => {
    setFormData({
      nom: '',
      prenom: '',
      email: '',
      telephone: '',
      adresse: '',
      date_naissance: ''
    });
    setErrors({});
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2>Nouveau Client</h2>
          <button className="modal-close" onClick={handleClose}>×</button>
        </div>
        
        <form className="modal-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="nom" className="form-label">Nom *</label>
            <input
              id="nom"
              name="nom"
              type="text"
              required
              className={`form-input${errors.nom ? ' error' : ''}`}
              placeholder="Entrez le nom"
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
            <label htmlFor="prenom" className="form-label">Prénom *</label>
            <input
              id="prenom"
              name="prenom"
              type="text"
              required
              className={`form-input${errors.prenom ? ' error' : ''}`}
              placeholder="Entrez le prénom"
              value={formData.prenom}
              onChange={handleInputChange}
            />
            {errors.prenom && (
              <p className="error-message">
                <span className="error-dot"></span>
                {errors.prenom}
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
            <label htmlFor="telephone" className="form-label">Téléphone *</label>
            <input
              id="telephone"
              name="telephone"
              type="tel"
              required
              className={`form-input${errors.telephone ? ' error' : ''}`}
              placeholder="Entrez le numéro de téléphone"
              value={formData.telephone}
              onChange={handleInputChange}
            />
            {errors.telephone && (
              <p className="error-message">
                <span className="error-dot"></span>
                {errors.telephone}
              </p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="adresse" className="form-label">Adresse</label>
            <textarea
              id="adresse"
              name="adresse"
              className="form-textarea"
              placeholder="Entrez l'adresse complète"
              value={formData.adresse}
              onChange={handleInputChange}
              rows="3"
            />
          </div>

          <div className="form-group">
            <label htmlFor="date_naissance" className="form-label">Date de naissance</label>
            <input
              id="date_naissance"
              name="date_naissance"
              type="date"
              className="form-input"
              value={formData.date_naissance}
              onChange={handleInputChange}
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="modal-btn modal-btn-cancel" onClick={handleClose}>
              Annuler
            </button>
            <button type="submit" className="modal-btn modal-btn-save">
              Enregistrer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ClientModal; 