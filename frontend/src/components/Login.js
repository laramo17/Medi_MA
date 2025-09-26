import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/authService';
import Notification from './Notification';
import './Login.css';

const LoginPage = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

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
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log('Login form submitted!');
    console.log('Form data:', formData);
    setIsLoading(true);
    
    try {
      console.log('Calling authService.login...');
      const result = await authService.login(formData.email, formData.password);
      console.log('Login result:', result);
      
      if (result.success) {
        showNotification('Connexion réussie! Redirection vers le tableau de bord...', 'success');
        // Redirect to dashboard after successful login
        setTimeout(() => {
          navigate('/dashboard');
        }, 1500);
      } else {
        showNotification(result.error, 'error');
      }
    } catch (error) {
      console.log('Login catch error:', error);
      showNotification('Erreur lors de la connexion. Veuillez réessayer.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <div className="login-title-container">
          <img src="../mapharmacie.JPG" alt="Logo" className="login-logo" />
          <h2 className="login-title">MyPharmacie</h2>
        </div>
        <h2 className="login-title">Pharmacy Management System</h2>
        <p className="login-subtitle">Sign in to your account</p>
        <div className="login-info-note" style={{marginBottom: '1em', color: '#888', fontSize: '0.95em'}}>
          <strong>Note:</strong> Si vous êtes un nouveau pharmacien, veuillez d'abord créer votre pharmacie via la page d'inscription.
        </div>
        <form className="login-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email" className="form-label">Email Address</label>
            <input
              id="email"
              name="email"
              type="email"
              required
              className="form-input"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleInputChange}
            />
          </div>
          <div className="form-group">
            <label htmlFor="password" className="form-label">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              required
              className="form-input"
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleInputChange}
            />
          </div>
          <div className="form-footer">
            <label className="remember-label">
              <input
                id="remember-me"
                name="remember-me"
                type="checkbox"
                className="remember-checkbox"
              />
              Remember me
            </label>
            <a href="#" className="forgot-link">Forgot your password?</a>
          </div>
          <button 
            type="submit" 
            className={`login-btn ${isLoading ? 'loading' : ''}`}
            disabled={isLoading}
          >
            {isLoading ? 'Connexion en cours...' : 'Sign in'}
          </button>
        </form>
        
        <div className="login-signup-section">
          <p className="login-signup-text">
            Don't have an account? 
            <a href="/signup" className="login-signup-link">Create one here</a>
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

export default LoginPage; 