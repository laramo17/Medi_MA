function getAuthHeaders() {
  const user = JSON.parse(localStorage.getItem('user'));
  if (user && user.token) {
    return { 'Authorization': 'Bearer ' + user.token };
  }
  return {};
}

const utilisateurService = {
  async getAllUtilisateurs() {
    const res = await fetch('http://localhost:8080/utilisateurs', {
      headers: {
        ...getAuthHeaders()
      }
    });
    if (!res.ok) throw new Error('Erreur lors de la récupération des utilisateurs');
    return res.json();
  },

  async createUtilisateur(userData) {
    const res = await fetch('http://localhost:8080/utilisateurs', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders()
      },
      body: JSON.stringify(userData)
    });
    
    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.message || 'Erreur lors de la création de l\'utilisateur');
    }
    
    return res.json();
  },
};

export default utilisateurService; 