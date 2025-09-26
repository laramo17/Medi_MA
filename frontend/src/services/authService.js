const API_BASE_URL = 'http://localhost:8080';

export const authService = {
  // Register a new user
  async register(userData) {
    try {
      const response = await fetch(`${API_BASE_URL}/utilisateurs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          nom: userData.nom,
          email: userData.email,
          mot_de_passe: userData.mot_de_passe,
          role: userData.role.toLowerCase()
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Erreur lors de l\'inscription');
      }

      const user = await response.json();
      return { success: true, user };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  // Register a new tenant and admin user
  async registerTenantAdmin(data) {
    try {
      const response = await fetch(`${API_BASE_URL}/tenants/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          pharmacyName: data.pharmacyName,
          nom: data.nom,
          email: data.email,
          mot_de_passe: data.mot_de_passe
        }),
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Erreur lors de la création de la pharmacie");
      }
      const result = await response.json();
      return { success: true, ...result };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  // Login user
  async login(email, password) {
    try {
      console.log('Attempting login with:', { email, password });
      const response = await fetch(`${API_BASE_URL}/utilisateurs/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email,
          password: password
        }),
      });

      console.log('Login response status:', response.status);
      console.log('Login response ok:', response.ok);

      if (!response.ok) {
        const errorData = await response.json();
        console.log('Login error:', errorData);
        throw new Error(errorData.message || 'Erreur de connexion');
      }

      const result = await response.json();
      console.log('Login success result:', result);
      // Store user data and token in localStorage
      const userWithToken = { ...result.user, token: result.token };
      localStorage.setItem('user', JSON.stringify(userWithToken));
      console.log('Stored in localStorage:', userWithToken);
      return { success: true, user: userWithToken };
    } catch (error) {
      console.log('Login catch error:', error);
      return { success: false, error: error.message };
    }
  },

  // Logout user
  logout() {
    localStorage.removeItem('user');
  },

  // Get current user
  getCurrentUser() {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },

  // Check if user is authenticated
  isAuthenticated() {
    return !!this.getCurrentUser();
  }
}; 