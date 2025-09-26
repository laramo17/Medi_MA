const API_URL = 'http://localhost:8080/commandes';

const commandeService = {
  // Helper function to get auth headers
  getAuthHeaders() {
    const user = JSON.parse(localStorage.getItem('user'));
    if (user && user.token) {
      return { 'Authorization': 'Bearer ' + user.token };
    }
    return {};
  },

  async getAllCommandes() {
    const res = await fetch(API_URL, {
      headers: {
        ...this.getAuthHeaders()
      }
    });
    if (!res.ok) throw new Error('Erreur lors de la récupération des commandes');
    return res.json();
  },

  async getReceivedCommandes() {
    const res = await fetch(`${API_URL}/received`, {
      headers: {
        ...this.getAuthHeaders()
      }
    });
    if (!res.ok) throw new Error('Erreur lors de la récupération des commandes reçues');
    return res.json();
  },

  async createCommande(commandeData) {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...this.getAuthHeaders() },
      body: JSON.stringify(commandeData)
    });
    
    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.message || 'Erreur lors de la création de la commande');
    }
    
    return res.json();
  },

  async updateCommande(id, commandeData) {
    const res = await fetch(`${API_URL}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...this.getAuthHeaders() },
      body: JSON.stringify(commandeData)
    });
    
    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.message || 'Erreur lors de la mise à jour de la commande');
    }
    
    return res.json();
  },

  async deleteCommande(id) {
    const res = await fetch(`${API_URL}/${id}`, {
      method: 'DELETE',
      headers: { ...this.getAuthHeaders() }
    });
    
    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.message || 'Erreur lors de la suppression de la commande');
    }
  },

  async getCommandeById(id) {
    const res = await fetch(`${API_URL}/${id}`, {
      headers: {
        ...this.getAuthHeaders()
      }
    });
    if (!res.ok) throw new Error('Erreur lors de la récupération de la commande');
    return res.json();
  },

  async updateCommandeStatut(id, statut) {
    const res = await fetch(`${API_URL}/${id}/statut`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...this.getAuthHeaders() },
      body: JSON.stringify({ statut })
    });
    
    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.message || 'Erreur lors de la mise à jour du statut');
    }
    
    return res.json();
  },

  async updateLigneCommande(id, medicamentId, quantiteRecue) {
    const res = await fetch(`${API_URL}/${id}/ligne/${medicamentId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...this.getAuthHeaders() },
      body: JSON.stringify({ quantite_recue: quantiteRecue })
    });
    
    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.message || 'Erreur lors de la mise à jour de la ligne');
    }
    
    return res.json();
  },

  async applyPartialReceipt(id) {
    const res = await fetch(`${API_URL}/${id}/apply-partial`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...this.getAuthHeaders() }
    });
    
    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.message || 'Erreur lors de l\'application de la réception partielle');
    }
    
    return res.json();
  }
};

export default commandeService; 