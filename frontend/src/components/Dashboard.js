import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/authService';
import clientService from '../services/clientService';
import fournisseurService from '../services/fournisseurService';
import medicamentService from '../services/medicamentService';
import Notification from './Notification';
import ClientModal from './ClientModal';
import FournisseurModal from './FournisseurModal';
import VenteQuickForm from './VenteQuickForm';
import CommandeForm from './CommandeForm';
import CommandeTracker from './CommandeTracker';
import VenteList from './VenteList';
import TransactionList from './TransactionList';
import MedicamentList from './MedicamentList';
import UserModal from './UserModal';
import './Dashboard.css';
import caisseService from '../services/caisseService';
import utilisateurService from '../services/utilisateurService';
import {
  getAccessibleModules,
  canManageUsers,
  canManageSuppliers,
  canManageOrders,
  canManageMedications,
  canCreateSales,
  getRoleDisplayName
} from '../utils/permissions';

const Dashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [activeModule, setActiveModule] = useState('overview');
  const [notification, setNotification] = useState({ isVisible: false, message: '', type: 'success' });

  const [clients, setClients] = useState([]);
  const [fournisseurs, setFournisseurs] = useState([]);
  const [filteredFournisseurs, setFilteredFournisseurs] = useState([]);
  const [fournisseurSearchTerm, setFournisseurSearchTerm] = useState('');
  const [isClientModalOpen, setIsClientModalOpen] = useState(false);
  const [isFournisseurModalOpen, setIsFournisseurModalOpen] = useState(false);
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [recentActivity, setRecentActivity] = useState([]);
  const [caisse, setCaisse] = useState(null);
  const [medicaments, setMedicaments] = useState([]);
  const [utilisateurs, setUtilisateurs] = useState([]);

  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    if (!currentUser) {
      navigate('/login');
      return;
    }
    setUser(currentUser);
    loadClients();
    loadFournisseurs();
    loadCaisse();
    loadMedicaments();
    loadUtilisateurs();

    const stockInterval = setInterval(loadMedicaments, 10 * 60 * 1000); // 10 min
    return () => clearInterval(stockInterval);
  }, [navigate]);

  // --- LOADERS ---
  const loadClients = async () => {
    try { setClients(await clientService.getAllClients()); }
    catch (e) { console.error('Error loading clients:', e); }
  };

  const loadFournisseurs = async () => {
    try {
      const data = await fournisseurService.getAllFournisseurs();
      setFournisseurs(data);
      setFilteredFournisseurs(data);
    } catch (e) { console.error('Error loading fournisseurs:', e); }
  };

  const loadCaisse = async () => {
    try { setCaisse(await caisseService.getCurrentCaisse()); }
    catch { setCaisse({ solde: 0 }); }
  };

  const loadMedicaments = async () => {
    try {
      const data = await medicamentService.getAllMedicaments();
      setMedicaments(data);

      const lowStock = data.filter(m => m.quantiteStock > 0 && m.quantiteStock <= 5).length;
      if (lowStock > 0) {
        showNotification(`⚠️ ${lowStock} médicament${lowStock > 1 ? 's' : ''} en stock critique`, 'error');
      }
    } catch (e) {
      console.error('Error loading medicaments:', e);
      setMedicaments([]);
    }
  };

  const loadUtilisateurs = async () => {
    try { setUtilisateurs(await utilisateurService.getAllUtilisateurs()); }
    catch (e) { console.error('Error loading utilisateurs:', e); }
  };

  // --- HANDLERS ---
  const handleSaveClient = async (clientData) => {
    setIsLoading(true);
    try {
      await clientService.createClient(clientData);
      showNotification('Client ajouté avec succès!', 'success');
      setIsClientModalOpen(false);
      loadClients();
      setRecentActivity(prev => [{ message: `Nouveau client: ${clientData.nom}`, time: new Date().toLocaleTimeString() }, ...prev.slice(0,4)]);
    } catch (e) { showNotification(e.message || 'Erreur ajout client', 'error'); }
    finally { setIsLoading(false); }
  };

  const handleSaveFournisseur = async (data) => {
    setIsLoading(true);
    try {
      await fournisseurService.createFournisseur(data);
      showNotification('Fournisseur ajouté avec succès!', 'success');
      setIsFournisseurModalOpen(false);
      loadFournisseurs();
      setRecentActivity(prev => [{ message: `Nouveau fournisseur: ${data.nom}`, time: new Date().toLocaleTimeString() }, ...prev.slice(0,4)]);
    } catch (e) { showNotification(e.message || 'Erreur ajout fournisseur', 'error'); }
    finally { setIsLoading(false); }
  };

  const handleSaveUser = async (userData) => {
    try { await utilisateurService.createUtilisateur(userData); showNotification('Utilisateur créé!', 'success'); loadUtilisateurs(); setIsUserModalOpen(false); }
    catch (e) { showNotification(e.message || 'Erreur création utilisateur', 'error'); throw e; }
  };

  const handleDeleteClient = async (id) => { if(window.confirm('Supprimer ce client?')) { try { await clientService.deleteClient(id); showNotification('Client supprimé', 'success'); loadClients(); } catch(e){showNotification(e.message,'error');} } };
  const handleDeleteFournisseur = async (id) => { if(window.confirm('Supprimer ce fournisseur?')) { try { await fournisseurService.deleteFournisseur(id); showNotification('Fournisseur supprimé','success'); loadFournisseurs(); } catch(e){showNotification(e.message,'error');} } };
  const handleFournisseurSearch = (term) => { setFournisseurSearchTerm(term); setFilteredFournisseurs(!term.trim()?fournisseurs:fournisseurs.filter(f => f.nom.toLowerCase().includes(term.toLowerCase())||f.email.toLowerCase().includes(term.toLowerCase())||f.telephone.includes(term)||f.adresse.toLowerCase().includes(term.toLowerCase()))); };

  const showNotification = (message, type='success') => {
    setNotification({ isVisible:true,message,type });
    setTimeout(()=>setNotification(prev=>({ ...prev,isVisible:false })),3000);
  };
  const hideNotification = () => setNotification(prev=>({ ...prev,isVisible:false }));
  const handleLogout = () => { authService.logout(); showNotification('Déconnexion réussie'); setTimeout(()=>navigate('/login'),1500); };

  // --- MODULES ---
  const allModules = [
    { id: 'overview', name: "Vue d'ensemble", icon: '📊' },
    { id: 'clients', name: 'Clients', icon: '👥' },
    { id: 'utilisateurs', name: 'Utilisateurs', icon: '👤' },
    { id: 'medicaments', name: 'Médicaments', icon: '💊' },
    { id: 'ventes', name: 'Ventes', icon: '🛒' },
    { id: 'commandes', name: 'Commandes', icon: '📦' },
    { id: 'fournisseurs', name: 'Fournisseurs', icon: '🏭' },
    /*{ id: 'transactions', name: 'Transactions', icon: '💰' },*/
  ];
  const modules = user ? getAccessibleModules(allModules,user.role) : [];

  // --- STATISTICS ---
  const stats = [
    { title:'Total Clients', value:clients.length.toString(), change:'0%' },
    { title:'Total Fournisseurs', value:fournisseurs.length.toString(), change:'0%' },
    { title:'Balance caisse', value:caisse?caisse.solde.toFixed(2)+' DH':'Chargement...', change:'' },
    { title:'Stock critique', value:medicaments.filter(m=>m.quantiteStock>0&&m.quantiteStock<=5).length.toString(), change:'' },
    { title:'Rupture stock', value:medicaments.filter(m=>m.quantiteStock<=0).length.toString(), change:'' },
    { title:'Total médicaments', value:medicaments.length.toString(), change:'' },
  ];

  // --- CONTENT RENDER ---
  const renderContent = () => {
    switch(activeModule){
      case 'clients': return (
          <div className="dashboard-section">
            <div className="dashboard-section-header"><h2>Clients</h2><button onClick={()=>setIsClientModalOpen(true)} className="dashboard-btn dashboard-btn-blue">Nouveau Client</button></div>
            <div className="dashboard-table-wrapper">
              <table className="dashboard-table">
                <thead><tr><th>Nom</th><th>Email</th><th>Téléphone</th><th>Actions</th></tr></thead>
                <tbody>{clients.length===0?<tr><td colSpan="4">Aucun client</td></tr>:clients.map(c=><tr key={c.id_client}><td>{c.nom}</td><td>{c.email}</td><td>{c.telephone}</td><td><button className="dashboard-link dashboard-link-blue">Modifier</button><button className="dashboard-link dashboard-link-red" onClick={()=>handleDeleteClient(c.id_client)}>Supprimer</button></td></tr>)}</tbody>
              </table>
            </div>
          </div>
      );
      case 'fournisseurs': return (
          <div className="dashboard-section">
            <div className="dashboard-section-header"><h2>Fournisseurs</h2>{canManageSuppliers(user.role)&&<button onClick={()=>setIsFournisseurModalOpen(true)} className="dashboard-btn dashboard-btn-blue">Nouveau Fournisseur</button>}</div>
            <input type="text" placeholder="Recherche..." value={fournisseurSearchTerm} onChange={e=>handleFournisseurSearch(e.target.value)} className="dashboard-search"/>
            <div className="dashboard-table-wrapper">
              <table className="dashboard-table">
                <thead><tr><th>Nom</th><th>Email</th><th>Téléphone</th><th>Adresse</th><th>Actions</th></tr></thead>
                <tbody>{filteredFournisseurs.length===0?<tr><td colSpan="5">Aucun fournisseur trouvé</td></tr>:filteredFournisseurs.map(f=><tr key={f.id_fournisseur}><td>{f.nom}</td><td>{f.email}</td><td>{f.telephone}</td><td>{f.adresse}</td><td>{canManageSuppliers(user.role)?<><button className="dashboard-link dashboard-link-blue">Modifier</button><button className="dashboard-link dashboard-link-red" onClick={()=>handleDeleteFournisseur(f.id_fournisseur)}>Supprimer</button></>:null}</td></tr>)}</tbody>
              </table>
            </div>
          </div>
      );
      case 'medicaments': return <MedicamentList />;
      case 'ventes': return canCreateSales(user.role)?<><VenteQuickForm /><VenteList /></>:<p>Pas de permission pour créer des ventes</p>;
      case 'commandes': return canManageOrders(user.role)?<><CommandeForm /><CommandeTracker /></>:<p>Pas de permission commandes</p>;
      /*case 'transactions': return <TransactionList />;*/
      case 'utilisateurs': return (
          <div className="dashboard-section">
            <div className="dashboard-section-header"><h2>Utilisateurs</h2>{canManageUsers(user.role)&&<button className="dashboard-btn dashboard-btn-primary" onClick={()=>setIsUserModalOpen(true)}>+ Créer un utilisateur</button>}</div>
            <div className="dashboard-table-wrapper">
              <table className="dashboard-table">
                <thead><tr><th>Nom</th><th>Email</th><th>Rôle</th></tr></thead>
                <tbody>{utilisateurs.length===0?<tr><td colSpan="3">Aucun utilisateur</td></tr>:utilisateurs.map(u=><tr key={u.id_utilisateur}><td>{u.nom}</td><td>{u.email}</td><td><span className={`role-badge role-${u.role}`}>{u.role}</span></td></tr>)}</tbody>
              </table>
            </div>
          </div>
      );
      default:
        return (
            <div className="dashboard-section">
              <h2>Vue d'ensemble</h2>
              <div className="dashboard-stats-grid">
                {stats.map((s,i)=><div key={i} className="dashboard-stat"><p>{s.title}</p><p>{s.value}</p></div>)}
              </div>
              <div className="dashboard-activity">
                <h3>Activité récente</h3>
                <ul>{recentActivity.length===0?<li>Aucune activité récente</li>:recentActivity.map((a,i)=><li key={i}>{a.message} <span>{a.time}</span></li>)}</ul>
              </div>
            </div>
        );
    }
  };

  if(!user) return <div>Chargement...</div>;

  return (
      <div className="dashboard-container">
        <header className="dashboard-header">
          <div className="dashboard-header-left">
            <img src="../mapharmacie.JPG" alt="MaPharmacie Logo" className="dashboard-logo" />
            <h1>MaPharmacie</h1>
          </div>
          <div className="dashboard-header-user">
            <span>Bonjour, {user.nom} ({getRoleDisplayName(user.role)})</span>
            <button className="dashboard-btn dashboard-btn-red" onClick={handleLogout}>
              Déconnexion
            </button>
          </div>
        </header>
        <div className="dashboard-main">
          <aside className="dashboard-sidebar">
            <ul>{modules.map(m=><li key={m.id}><button onClick={()=>setActiveModule(m.id)} className={activeModule===m.id?'dashboard-sidebar-link active':'dashboard-sidebar-link'}>{m.icon} {m.name}</button></li>)}</ul>
          </aside>
          <main className="dashboard-content">{renderContent()}</main>
        </div>

        <Notification message={notification.message} type={notification.type} isVisible={notification.isVisible} onClose={hideNotification}/>
        <ClientModal isOpen={isClientModalOpen} onClose={()=>setIsClientModalOpen(false)} onSave={handleSaveClient}/>
        <FournisseurModal isOpen={isFournisseurModalOpen} onClose={()=>setIsFournisseurModalOpen(false)} onSave={handleSaveFournisseur}/>
        <UserModal isOpen={isUserModalOpen} onClose={()=>setIsUserModalOpen(false)} onSave={handleSaveUser}/>
      </div>
  );
};

export default Dashboard;
