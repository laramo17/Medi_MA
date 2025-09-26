const API_URL = 'http://localhost:8080';

function getAuthHeaders() {
  const user = JSON.parse(localStorage.getItem('user'));
  if (user && user.token) {
    return { 'Authorization': 'Bearer ' + user.token };
  }
  return {};
}

const financialService = {
  async getFinancialSummary() {
    try {
      console.log('=== FINANCIAL SERVICE DEBUG ===');

      // Charger transactions et ventes en parallèle
      const [transactionsData, ventesData] = await Promise.all([
        this.getAllTransactions().catch(() => []),
        this.getAllVentes().catch(() => [])
      ]);

      console.log('Transactions loaded:', transactionsData);
      console.log('Ventes loaded:', ventesData);

      // --- Commandes reçues ou partiellement reçues (rouge) ---
      const purchaseTransactions = (transactionsData || [])
          .filter(t => t.statut === 'reçue' || t.statut === 'partielle')
          .map(t => ({
            id: `transaction_${t.id_transaction}`,
            date: new Date(t.date_reception),
            type: 'depense', // rouge
            category: 'commande',
            description: `Réception - ${t.produit?.specialite || 'Produit inconnu'} (${t.quantite_recue} unités)`,
            montant: t.quantite_recue * (t.produit?.ppv || 0),
            originalData: t
          }));

      // --- Ventes (vert) ---
      const salesTransactions = (ventesData || [])
          .map(v => {
            let montantTotal = 0;

            if (v.lignes && Array.isArray(v.lignes)) {
              montantTotal = v.lignes.reduce((sum, ligne) => {
                const quantite = ligne.quantite || ligne.quantite_vendue || 0;
                const prix = ligne.prix_unitaire || ligne.prix || 0;
                const sousTotal = ligne.sous_total || 0;
                return sum + (sousTotal > 0 ? sousTotal : quantite * prix);
              }, 0);
            } else if (v.total) {
              montantTotal = v.total;
            } else if (v.montant_total) {
              montantTotal = v.montant_total;
            }

            return {
              id: `vente_${v.id_vente}`,
              date: new Date(v.date_vente),
              type: 'gain', // vert
              category: 'vente',
              description: `Vente #${v.id_vente} - ${v.client?.nom || 'Client anonyme'}`,
              montant: montantTotal,
              originalData: v
            };
          });

      // --- Historique complet ---
      const allTransactions = [...salesTransactions, ...purchaseTransactions];

      // Trier par date décroissante
      allTransactions.sort((a, b) => b.date - a.date);

      // --- Résumé financier ---
      const totalGains = salesTransactions.reduce((sum, t) => sum + t.montant, 0);
      const totalDepenses = purchaseTransactions.reduce((sum, t) => sum + t.montant, 0);
      const balance = totalGains - totalDepenses;

      console.log('Financial summary calculated:', {
        totalGains,
        totalDepenses,
        balance,
        totalTransactions: allTransactions.length
      });

      return {
        transactions: allTransactions,
        summary: { totalGains, totalDepenses, balance }
      };

    } catch (error) {
      console.error('Error in getFinancialSummary:', error);
      throw error;
    }
  },

  async getAllTransactions() {
    const res = await fetch(`${API_URL}/transactions`, { headers: getAuthHeaders() });
    if (!res.ok) throw new Error('Erreur lors de la récupération des transactions');
    return res.json();
  },

  async getAllVentes() {
    const res = await fetch(`${API_URL}/ventes/with-lignes`, { headers: getAuthHeaders() });
    if (!res.ok) throw new Error('Erreur lors de la récupération des ventes');
    return res.json();
  }
};

export default financialService;
