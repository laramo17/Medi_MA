import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/authService';
import Notification from './Notification';
import './Signup.css';

const SignupPage = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    pharmacyName: '', // New field for tenant name
    nom: '',
    email: '',
    mot_de_passe: '',
    confirmer_mot_de_passe: ''
  });

  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [notification, setNotification] = useState({
    isVisible: false,
    message: '',
    type: 'success'
  });

  const showNotification = (message, type = 'success') => {
    setNotification({
      isVisible: true,
      message,
      type
    });
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
      setNotification(prev => ({ ...prev, isVisible: false }));
    }, 5000);
  };

  const hideNotification = () => {
    setNotification(prev => ({ ...prev, isVisible: false }));
  };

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

    if (!formData.pharmacyName) {
      newErrors.pharmacyName = 'Nom de la pharmacie requis';
    }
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
    if (!formData.confirmer_mot_de_passe) {
      newErrors.confirmer_mot_de_passe = 'Confirmation requise';
    } else if (formData.mot_de_passe !== formData.confirmer_mot_de_passe) {
      newErrors.confirmer_mot_de_passe = 'Les mots de passe ne correspondent pas';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (validateForm()) {
      setIsLoading(true);
      try {
        // Debug: log the payload
        console.log('Signup payload:', {
          pharmacyName: formData.pharmacyName,
          nom: formData.nom,
          email: formData.email,
          mot_de_passe: formData.mot_de_passe
        });
        // Send to new tenant-aware signup endpoint
        const result = await authService.registerTenantAdmin({
          pharmacyName: formData.pharmacyName,
          nom: formData.nom,
          email: formData.email,
          mot_de_passe: formData.mot_de_passe
        });
        // Debug: log the result
        console.log('Signup result:', result);
        if (result.success) {
          showNotification('Pharmacie et compte admin créés avec succès! Vous pouvez maintenant vous connecter.', 'success');
          setTimeout(() => {
            navigate('/login');
          }, 2000);
        } else {
          showNotification(result.error, 'error');
        }
      } catch (error) {
        // Debug: log the error
        console.error('Signup error:', error);
        showNotification('Erreur lors de la création de la pharmacie. Veuillez réessayer.', 'error');
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <div className="signup-container">
      <div className="signup-box">
        <h2 className="signup-title">Créer un compte</h2>
        <p className="signup-subtitle">Rejoignez notre équipe de pharmacie</p>
        <form className="signup-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="pharmacyName" className="form-label">Nom de la pharmacie</label>
            <input
              id="pharmacyName"
              name="pharmacyName"
              type="text"
              required
              className={`form-input${errors.pharmacyName ? ' error' : ''}`}
              placeholder="Entrez le nom de votre pharmacie"
              value={formData.pharmacyName}
              onChange={handleInputChange}
            />
            {errors.pharmacyName && (
              <p className="error-message">
                <span className="error-dot"></span>
                {errors.pharmacyName}
              </p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="nom" className="form-label">Nom complet</label>
            <input
              id="nom"
              name="nom"
              type="text"
              required
              className={`form-input${errors.nom ? ' error' : ''}`}
              placeholder="Entrez votre nom complet"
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
            <label htmlFor="email" className="form-label">Adresse email</label>
            <input
              id="email"
              name="email"
              type="email"
              required
              className={`form-input${errors.email ? ' error' : ''}`}
              placeholder="Entrez votre email"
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
            <label htmlFor="mot_de_passe" className="form-label">Mot de passe</label>
            <input
              id="mot_de_passe"
              name="mot_de_passe"
              type="password"
              required
              className={`form-input${errors.mot_de_passe ? ' error' : ''}`}
              placeholder="Entrez votre mot de passe"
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
            <label htmlFor="confirmer_mot_de_passe" className="form-label">Confirmer le mot de passe</label>
            <input
              id="confirmer_mot_de_passe"
              name="confirmer_mot_de_passe"
              type="password"
              required
              className={`form-input${errors.confirmer_mot_de_passe ? ' error' : ''}`}
              placeholder="Confirmez votre mot de passe"
              value={formData.confirmer_mot_de_passe}
              onChange={handleInputChange}
            />
            {errors.confirmer_mot_de_passe && (
              <p className="error-message">
                <span className="error-dot"></span>
                {errors.confirmer_mot_de_passe}
              </p>
            )}
          </div>

          {/* Remove the role selector, admin by default for first user */}

          <button 
            type="submit" 
            className={`signup-btn ${isLoading ? 'loading' : ''}`}
            disabled={isLoading}
          >
            {isLoading ? 'Création en cours...' : 'Créer le compte'}
          </button>
        </form>

        <div className="signup-footer">
          <p className="signup-footer-text">
            Déjà un compte? 
            <a href="/login" className="signup-footer-link">Se connecter</a>
          </p>
        </div>
      </div>
      
      <Notification
        message={notification.message}
        type={notification.type}
        isVisible={notification.isVisible}
        onClose={hideNotification}
      />
    </div>
  );
};

export default SignupPage; 