const API_URL = 'http://localhost:8080/caisse';

function getAuthHeaders() {
  const user = JSON.parse(localStorage.getItem('user'));
  if (user && user.token) {
    return { 'Authorization': 'Bearer ' + user.token };
  }
  return {};
}

const caisseService = {
  async getCurrentCaisse() {
    const res = await fetch(`${API_URL}/current`, {
      headers: {
        ...getAuthHeaders()
      }
    });
    if (!res.ok) throw new Error('Erreur lors de la récupération de la caisse');
    return res.json();
  },
  
  async getCaisseHistory() {
    const res = await fetch(`${API_URL}/history`, {
      headers: {
        ...getAuthHeaders()
      }
    });
    if (!res.ok) throw new Error('Erreur lors de la récupération de l\'historique de la caisse');
    return res.json();
  }
};

export default caisseService; 