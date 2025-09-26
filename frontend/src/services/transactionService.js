const API_URL = 'http://localhost:8080/transactions';

const transactionService = {
  // Helper function to get auth headers
  getAuthHeaders() {
    const user = JSON.parse(localStorage.getItem('user'));
    if (user && user.token) {
      return { 'Authorization': 'Bearer ' + user.token };
    }
    return {};
  },

  // Get all transactions for the current user's tenant
  getAllTransactions: async () => {
    try {
      console.log('TransactionService: Making request to:', API_URL);
      const res = await fetch(API_URL, {
        headers: {
          ...transactionService.getAuthHeaders()
        }
      });
      console.log('TransactionService: Response status:', res.status);
      
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || 'Erreur lors de la récupération des transactions');
      }
      
      const data = await res.json();
      console.log('TransactionService: Response data:', data);
      return data;
    } catch (error) {
      console.error('TransactionService: Error fetching transactions:', error);
      throw error;
    }
  },

  // Get a specific transaction by ID
  getTransactionById: async (id) => {
    try {
      const res = await fetch(`${API_URL}/${id}`, {
        headers: {
          ...transactionService.getAuthHeaders()
        }
      });
      if (!res.ok) throw new Error('Erreur lors de la récupération de la transaction');
      return res.json();
    } catch (error) {
      console.error('Error fetching transaction:', error);
      throw error;
    }
  },

  // Create a new transaction
  createTransaction: async (transactionData) => {
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...transactionService.getAuthHeaders() },
        body: JSON.stringify(transactionData)
      });
      
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || 'Erreur lors de la création de la transaction');
      }
      
      return res.json();
    } catch (error) {
      console.error('Error creating transaction:', error);
      throw error;
    }
  },

  // Update an existing transaction
  updateTransaction: async (id, transactionData) => {
    try {
      const res = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', ...transactionService.getAuthHeaders() },
        body: JSON.stringify(transactionData)
      });
      
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || 'Erreur lors de la mise à jour de la transaction');
      }
      
      return res.json();
    } catch (error) {
      console.error('Error updating transaction:', error);
      throw error;
    }
  },

  // Delete a transaction
  deleteTransaction: async (id) => {
    try {
      const res = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
        headers: { ...transactionService.getAuthHeaders() }
      });
      
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || 'Erreur lors de la suppression de la transaction');
      }
    } catch (error) {
      console.error('Error deleting transaction:', error);
      throw error;
    }
  },

  // Get transactions for a specific commande
  getTransactionsByCommande: async (commandeId) => {
    try {
      const res = await fetch(`${API_URL}/commande/${commandeId}`, {
        headers: {
          ...transactionService.getAuthHeaders()
        }
      });
      if (!res.ok) throw new Error('Erreur lors de la récupération des transactions par commande');
      return res.json();
    } catch (error) {
      console.error('Error fetching transactions by commande:', error);
      throw error;
    }
  },

  // Get transactions with date range filter
  getTransactionsByDateRange: async (startDate, endDate) => {
    try {
      const res = await fetch(`${API_URL}?startDate=${startDate.toISOString()}&endDate=${endDate.toISOString()}`, {
        headers: {
          ...transactionService.getAuthHeaders()
        }
      });
      if (!res.ok) throw new Error('Erreur lors de la récupération des transactions par date');
      return res.json();
    } catch (error) {
      console.error('Error fetching transactions by date range:', error);
      throw error;
    }
  }
};

export default transactionService; 