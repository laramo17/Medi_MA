import React, { useState, useEffect } from 'react';
import financialService from '../services/financialService';
import caisseService from '../services/caisseService';
import './TransactionList.css';

const TransactionList = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [summary, setSummary] = useState({
    totalGains: 0,
    totalDepenses: 0,
    balance: 0
  });
  const [caisseBalance, setCaisseBalance] = useState(0);

  useEffect(() => {
    loadTransactions();
  }, []);

  const loadTransactions = async () => {
    try {
      setLoading(true);
      setError(null);

      console.log('=== LOADING FINANCIAL DATA ===');

      // Load transactions and sales data
      const financialData = await financialService.getFinancialSummary();
      console.log('Financial data loaded:', financialData);

      // Load current caisse balance
      try {
        const caisseData = await caisseService.getCurrentCaisse();
        setCaisseBalance(caisseData.solde || 0);
        console.log('Caisse balance loaded:', caisseData.solde);
      } catch (err) {
        console.error('Error loading caisse balance:', err);
        setCaisseBalance(0);
      }

      setTransactions(financialData.transactions);
      setSummary(financialData.summary);

    } catch (err) {
      console.error('Error loading transactions:', err);
      setError('Erreur lors du chargement des transactions: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return 'Date inconnue';
    return new Date(date).toLocaleString('fr-FR');
  };

  const formatAmount = (amount) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'MAD'
    }).format(amount);
  };

  const getTransactionIcon = (transaction) => {
    if (transaction.type === 'gain') {
      return transaction.category === 'vente' ? '🛒' : '💰';
    } else {
      return transaction.category === 'transaction' ? '📦' : '💸';
    }
  };

  const getTransactionColor = (transaction) => {
    if (transaction.type === 'gain') {
      return '#10b981'; // green
    } else {
      return '#ef4444'; // red
    }
  };

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '200px',
        fontSize: '18px',
        color: '#666'
      }}>
        Chargement des transactions...
      </div>
    );
  }

  if (error) {
    return (
      <div style={{
        textAlign: 'center',
        padding: '2rem',
        color: '#ef4444',
        backgroundColor: '#fef2f2',
        border: '1px solid #fecaca',
        borderRadius: '8px',
        margin: '1rem'
      }}>
        <h3>Erreur de chargement</h3>
        <p>{error}</p>
        <button
          onClick={loadTransactions}
          style={{
            marginTop: '1rem',
            padding: '0.5rem 1rem',
            backgroundColor: '#ef4444',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Réessayer
        </button>
      </div>
    );
  }

  return (
    <div style={{ padding: '20px' }}>
      {/* Summary Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '20px',
        marginBottom: '30px'
      }}>
        <div style={{
          background: '#f0f9ff',
          border: '1px solid #bae6fd',
          borderRadius: '8px',
          padding: '20px',
          textAlign: 'center'
        }}>
          <h3 style={{ margin: '0 0 10px 0', color: '#0369a1' }}>💰 Total Gains</h3>
          <p style={{ fontSize: '24px', fontWeight: 'bold', margin: 0, color: '#10b981' }}>
            {formatAmount(summary.totalGains)}
          </p>
        </div>

        <div style={{
          background: '#fef2f2',
          border: '1px solid #fecaca',
          borderRadius: '8px',
          padding: '20px',
          textAlign: 'center'
        }}>
          <h3 style={{ margin: '0 0 10px 0', color: '#991b1b' }}>💸 Total Dépenses</h3>
          <p style={{ fontSize: '24px', fontWeight: 'bold', margin: 0, color: '#ef4444' }}>
            {formatAmount(summary.totalDepenses)}
          </p>
        </div>

        <div style={{
          background: caisseBalance >= 0 ? '#f0fdf4' : '#fef2f2',
          border: `1px solid ${caisseBalance >= 0 ? '#bbf7d0' : '#fecaca'}`,
          borderRadius: '8px',
          padding: '20px',
          textAlign: 'center'
        }}>
          <h3 style={{
            margin: '0 0 10px 0',
            color: caisseBalance >= 0 ? '#166534' : '#991b1b'
          }}>
            📊 Balance Caisse
          </h3>
          <p style={{
            fontSize: '24px',
            fontWeight: 'bold',
            margin: 0,
            color: caisseBalance >= 0 ? '#10b981' : '#ef4444'
          }}>
            {formatAmount(caisseBalance)}
          </p>
        </div>
      </div>

      {/* Transactions List */}
      <div style={{
        background: 'white',
        borderRadius: '8px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        overflow: 'hidden'
      }}>
        <div style={{
          background: '#f8fafc',
          padding: '20px',
          borderBottom: '1px solid #e2e8f0'
        }}>
          <h2 style={{ margin: 0, color: '#1e293b' }}>📋 Historique des Transactions</h2>
          <p style={{ margin: '5px 0 0 0', color: '#64748b' }}>
            {transactions.length} transaction{transactions.length > 1 ? 's' : ''} trouvée{transactions.length > 1 ? 's' : ''}
          </p>
        </div>

            {transactions.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '40px',
            color: '#64748b'
          }}>
            <p style={{ fontSize: '18px', margin: 0 }}>
                  Aucune transaction trouvée
            </p>
          </div>
        ) : (
          <div style={{ maxHeight: '600px', overflowY: 'auto' }}>
            {transactions.map((transaction, index) => (
              <div
                key={transaction.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  padding: '15px 20px',
                  borderBottom: index < transactions.length - 1 ? '1px solid #e2e8f0' : 'none',
                  transition: 'background-color 0.2s'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#f8fafc'}
                onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
              >
                <div style={{
                  fontSize: '24px',
                  marginRight: '15px',
                  opacity: 0.8
                }}>
                  {getTransactionIcon(transaction)}
                </div>

                <div style={{ flex: 1 }}>
                  <div style={{
                    fontWeight: '600',
                    color: '#1e293b',
                    marginBottom: '4px'
                  }}>
                    {transaction.description}
                  </div>
                  <div style={{
                    fontSize: '14px',
                    color: '#64748b'
                  }}>
                    {formatDate(transaction.date)} • {transaction.category}
                  </div>
                </div>

                <div style={{
                  textAlign: 'right'
                }}>
                  <div style={{
                    fontWeight: 'bold',
                    fontSize: '16px',
                    color: getTransactionColor(transaction)
                  }}>
                    {transaction.type === 'gain' ? '+' : '-'}{formatAmount(transaction.montant)}
                  </div>
                  <div style={{
                    fontSize: '12px',
                    color: '#64748b',
                    textTransform: 'capitalize'
                  }}>
                    {transaction.type}
                  </div>
                </div>
                      </div>
            ))}
                      </div>
                    )}
      </div>
    </div>
  );
};

export default TransactionList;