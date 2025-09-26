function getAuthHeaders() {
  const user = JSON.parse(localStorage.getItem('user'));
  if (user && user.token) {
    return { 'Authorization': 'Bearer ' + user.token };
  }
  return {};
}

const medicamentService = {
  async getAllMedicaments() {
    const res = await fetch('http://localhost:8080/medicaments', {
      headers: {
        ...getAuthHeaders()
      }
    });
    if (!res.ok) throw new Error('Erreur lors de la récupération des médicaments');
    return res.json();
  },

  async getLowStockMedicaments() {
    const res = await fetch('http://localhost:8080/medicaments/low-stock', {
      headers: {
        ...getAuthHeaders()
      }
    });
    if (!res.ok) throw new Error('Erreur lors de la récupération des médicaments en stock faible');
    return res.json();
  },

  async getOutOfStockMedicaments() {
    const res = await fetch('http://localhost:8080/medicaments/out-of-stock', {
      headers: {
        ...getAuthHeaders()
      }
    });
    if (!res.ok) throw new Error('Erreur lors de la récupération des médicaments en rupture');
    return res.json();
  },

  async getStockStatus() {
    const res = await fetch('http://localhost:8080/medicaments/stock-status', {
      headers: {
        ...getAuthHeaders()
      }
    });
    if (!res.ok) throw new Error('Erreur lors de la récupération du statut des stocks');
    return res.json();
  },

  async createMedicament(medicamentData) {
    const res = await fetch('http://localhost:8080/medicaments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(medicamentData)
    });
    
    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.message || 'Erreur lors de la création du médicament');
    }
    
    return res.json();
  },

  async updateMedicament(id, medicamentData) {
    const res = await fetch(`http://localhost:8080/medicaments/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(medicamentData)
    });
    
    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.message || 'Erreur lors de la mise à jour du médicament');
    }
    
    return res.json();
  },

  async updateStock(id, newStock) {
    const res = await fetch(`http://localhost:8080/medicaments/${id}/stock`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify({ quantiteStock: newStock })
    });
    
    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.message || 'Erreur lors de la mise à jour du stock');
    }
    
    return res.json();
  },

  async deleteMedicament(id) {
    const res = await fetch(`http://localhost:8080/medicaments/${id}`, {
      method: 'DELETE',
      headers: { ...getAuthHeaders() }
    });
    
    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.message || 'Erreur lors de la suppression du médicament');
    }
  }
};

export default medicamentService; 