const clientService = {
  // Helper function to get auth headers
  getAuthHeaders() {
    const user = JSON.parse(localStorage.getItem('user'));
    if (user && user.token) {
      return { 'Authorization': 'Bearer ' + user.token };
    }
    return {};
  },

  // Get all clients
  async getAllClients() {
    try {
      const response = await fetch('http://localhost:8080/clients', {
        headers: {
          ...this.getAuthHeaders()
        }
      });
      if (!response.ok) {
        throw new Error('Erreur lors de la récupération des clients');
      }
      return await response.json();
    } catch (error) {
      throw new Error('Erreur de connexion au serveur');
    }
  },

  // Create a new client
  async createClient(clientData) {
    try {
      const response = await fetch('http://localhost:8080/clients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...this.getAuthHeaders() },
        body: JSON.stringify(clientData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Erreur lors de la création du client');
      }

      return await response.json();
    } catch (error) {
      throw new Error(error.message);
    }
  },

  // Update a client
  async updateClient(id, clientData) {
    try {
      const response = await fetch(`http://localhost:8080/clients/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', ...this.getAuthHeaders() },
        body: JSON.stringify(clientData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Erreur lors de la mise à jour du client');
      }

      return await response.json();
    } catch (error) {
      throw new Error(error.message);
    }
  },

  // Delete a client
  async deleteClient(id) {
    try {
      const response = await fetch(`http://localhost:8080/clients/${id}`, {
        method: 'DELETE',
        headers: { ...this.getAuthHeaders() },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Erreur lors de la suppression du client');
      }

      return true;
    } catch (error) {
      throw new Error(error.message);
    }
  }
};

export default clientService; 