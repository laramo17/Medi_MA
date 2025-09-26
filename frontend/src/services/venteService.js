const API_URL = 'http://localhost:8080/ventes';

const venteService = {
  // Helper function to get auth headers
  getAuthHeaders() {
    const user = JSON.parse(localStorage.getItem('user'));
    if (user && user.token) {
      return { 'Authorization': 'Bearer ' + user.token };
    }
    return {};
  },

  async createVente(venteData) {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...this.getAuthHeaders() },
      body: JSON.stringify(venteData)
    });
    
    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.message || 'Erreur lors de la création de la vente');
    }
    
    return res.json();
  },
  
  async getVentes() {
    const res = await fetch(API_URL, {
      headers: {
        ...this.getAuthHeaders()
      }
    });
    if (!res.ok) throw new Error('Erreur lors de la récupération des ventes');
    return res.json();
  },
  
  async getVentesWithLignes() {
    const res = await fetch(`${API_URL}/with-lignes`, {
      headers: {
        ...this.getAuthHeaders()
      }
    });
    if (!res.ok) throw new Error('Erreur lors de la récupération des ventes avec lignes');
    return res.json();
  },
  
  async getVenteById(id) {
    const res = await fetch(`${API_URL}/${id}`, {
      headers: {
        ...this.getAuthHeaders()
      }
    });
    if (!res.ok) throw new Error('Erreur lors de la récupération de la vente');
    return res.json();
  },

  async getAllLigneVentes() {
    const res = await fetch(`${API_URL.replace('/ventes', '/ligneventes')}`, {
      headers: {
        ...this.getAuthHeaders()
      }
    });
    if (!res.ok) throw new Error('Erreur lors de la récupération des lignes de vente');
    return res.json();
  }
};

export default venteService; 