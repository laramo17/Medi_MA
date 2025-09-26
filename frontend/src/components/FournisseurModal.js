import React, { useState } from 'react';
import './FournisseurModal.css';

const FournisseurModal = ({ isOpen, onClose, onSave, fournisseur = null }) => {
  const [formData, setFormData] = useState({
    nom: fournisseur?.nom || '',
    ville: fournisseur?.ville || '',
    adresse: fournisseur?.adresse || '',
    telephone: fournisseur?.telephone || '',
    fax: fournisseur?.fax || '',
    email: fournisseur?.email || '',
    nomPharmacienResponsable: fournisseur?.nomPharmacienResponsable || ''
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
    if (!formData.ville) {
      newErrors.ville = 'Ville requise';
    }
    if (!formData.adresse) {
      newErrors.adresse = 'Adresse requise';
    }
    if (!formData.telephone) {
      newErrors.telephone = 'Téléphone requis';
    }
    if (formData.email && !/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Format email invalide';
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
        ville: '',
        adresse: '',
        telephone: '',
        fax: '',
        email: '',
        nomPharmacienResponsable: ''
      });
      setErrors({});
    }
  };

  const handleClose = () => {
    setFormData({
      nom: '',
      ville: '',
      adresse: '',
      telephone: '',
      fax: '',
      email: '',
      nomPharmacienResponsable: ''
    });
    setErrors({});
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2>{fournisseur ? 'Modifier Fournisseur' : 'Nouveau Fournisseur'}</h2>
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
              placeholder="Entrez le nom du fournisseur"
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
            <label htmlFor="ville" className="form-label">Ville *</label>
            <input
              id="ville"
              name="ville"
              type="text"
              required
              className={`form-input${errors.ville ? ' error' : ''}`}
              placeholder="Entrez la ville"
              value={formData.ville}
              onChange={handleInputChange}
            />
            {errors.ville && (
              <p className="error-message">
                <span className="error-dot"></span>
                {errors.ville}
              </p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="adresse" className="form-label">Adresse *</label>
            <textarea
              id="adresse"
              name="adresse"
              className={`form-textarea${errors.adresse ? ' error' : ''}`}
              placeholder="Entrez l'adresse complète"
              value={formData.adresse}
              onChange={handleInputChange}
              rows="3"
            />
            {errors.adresse && (
              <p className="error-message">
                <span className="error-dot"></span>
                {errors.adresse}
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
            <label htmlFor="fax" className="form-label">Fax</label>
            <input
              id="fax"
              name="fax"
              type="tel"
              className="form-input"
              placeholder="Entrez le numéro de fax"
              value={formData.fax}
              onChange={handleInputChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="email" className="form-label">Email</label>
            <input
              id="email"
              name="email"
              type="email"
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
            <label htmlFor="nomPharmacienResponsable" className="form-label">Nom Pharmacien Responsable</label>
            <input
              id="nomPharmacienResponsable"
              name="nomPharmacienResponsable"
              type="text"
              className="form-input"
              placeholder="Entrez le nom du pharmacien responsable"
              value={formData.nomPharmacienResponsable}
              onChange={handleInputChange}
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={handleClose}>
              Annuler
            </button>
            <button type="submit" className="btn-primary">
              {fournisseur ? 'Modifier' : 'Ajouter'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default FournisseurModal; 