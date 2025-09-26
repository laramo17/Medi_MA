const API_URL = 'http://localhost:8080/fournisseurs';

function getAuthHeaders() {
  const user = JSON.parse(localStorage.getItem('user'));
  if (user && user.token) {
    return { 'Authorization': 'Bearer ' + user.token };
  }
  return {};
}

const fournisseurService = {
  async getAllFournisseurs() {
    const res = await fetch(API_URL, {
      headers: {
        ...getAuthHeaders()
      }
    });
    if (!res.ok) throw new Error('Erreur lors de la récupération des fournisseurs');
    return res.json();
  },

  async createFournisseur(fournisseurData) {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(fournisseurData)
    });
    
    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.message || 'Erreur lors de la création du fournisseur');
    }
    
    return res.json();
  },

  async updateFournisseur(id, fournisseurData) {
    const res = await fetch(`${API_URL}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(fournisseurData)
    });
    
    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.message || 'Erreur lors de la mise à jour du fournisseur');
    }
    
    return res.json();
  },

  async deleteFournisseur(id) {
    const res = await fetch(`${API_URL}/${id}`, {
      method: 'DELETE',
      headers: { ...getAuthHeaders() }
    });
    
    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.message || 'Erreur lors de la suppression du fournisseur');
    }
  }
};

export default fournisseurService; 