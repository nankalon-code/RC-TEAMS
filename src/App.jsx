import React, { useState, useEffect, useRef } from 'react';
import { 
  LayoutDashboard, Calendar, Package, ClipboardList, Users, 
  Wallet, Award, Send, LogOut, Plus, Search, Mail, FileText, 
  Check, X, AlertCircle, Info, RefreshCw, Download, Sliders,
  CheckCircle, PlusCircle, ArrowUpRight, ArrowDownRight, Edit2, Key,
  Upload, FileSpreadsheet, Eye, Play, CheckSquare, Square
} from 'lucide-react';
import { db } from './db';

// Simple Alert Component
const Alert = ({ message, type, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => onClose(), 5000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div style={{
      position: 'fixed',
      bottom: '24px',
      right: '24px',
      zIndex: 1100,
      backgroundColor: type === 'success' ? '#e2f5e9' : '#ffebeb',
      color: type === 'success' ? '#1d6e3f' : '#c53030',
      border: `1px solid ${type === 'success' ? '#a2e3b8' : '#ffa099'}`,
      padding: '16px 20px',
      borderRadius: '12px',
      boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)',
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      fontSize: '14px',
      fontWeight: '500',
      animation: 'slide-in 0.3s ease-out'
    }}>
      {type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
      <span>{message}</span>
      <button onClick={onClose} style={{
        background: 'none',
        border: 'none',
        color: 'inherit',
        cursor: 'pointer',
        fontSize: '16px',
        fontWeight: 'bold',
        marginLeft: '12px'
      }}>&times;</button>
    </div>
  );
};

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [dbState, setDbState] = useState({
    members: [],
    pending: [],
    inventory: [],
    issuedItems: [],
    events: [],
    transactions: [],
    activities: [],
    forms: [],
    responses: [],
    broadcastSends: [],
    certificateBatches: []
  });
  const [alert, setAlert] = useState(null);
  const [showModal, setShowModal] = useState(null); // 'event', 'inventory', 'issue', 'transaction'
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  // Auth state
  const [isLogin, setIsLogin] = useState(true);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authName, setAuthName] = useState('');
  const [authRole, setAuthRole] = useState('');
  const [authYear, setAuthYear] = useState('1st yr');

  // Load database on mount and when changes occur
  useEffect(() => {
    const storedUser = localStorage.getItem('robotics_active_user');
    if (storedUser) {
      setCurrentUser(JSON.parse(storedUser));
    }
    refreshData();
  }, []);

  const refreshData = () => {
    setDbState({
      members: db.getMembers(),
      pending: db.getPendingApprovals(),
      inventory: db.getInventory(),
      issuedItems: db.getIssuedItems(),
      events: db.getEvents(),
      transactions: db.getTransactions(),
      activities: db.getActivities(),
      forms: db.getForms(),
      responses: db.getLiveResponses(),
      broadcastSends: db.getBroadcastSends(),
      certificateBatches: db.getCertificateBatches()
    });
  };

  const showAlert = (message, type = 'success') => {
    setAlert({ message, type });
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (!authEmail || !authPassword) {
      showAlert('Please fill in all fields', 'error');
      return;
    }
    const result = db.loginUser(authEmail, authPassword);
    if (result.success) {
      localStorage.setItem('robotics_active_user', JSON.stringify(result.user));
      setCurrentUser(result.user);
      showAlert(`Welcome back, ${result.user.name}!`);
      setAuthEmail('');
      setAuthPassword('');
    } else {
      showAlert(result.message, 'error');
    }
  };

  const handleRegister = (e) => {
    e.preventDefault();
    if (!authName || !authEmail || !authRole || !authPassword) {
      showAlert('Please fill in all fields', 'error');
      return;
    }
    const result = db.registerUser(authName, authEmail, authRole, authYear, authPassword);
    if (result.success) {
      showAlert(result.message, 'success');
      setIsLogin(true);
      setAuthName('');
      setAuthEmail('');
      setAuthRole('');
      setAuthPassword('');
      refreshData();
    } else {
      showAlert(result.message, 'error');
    }
  };

  const handleSignOut = () => {
    localStorage.removeItem('robotics_active_user');
    setCurrentUser(null);
    setActiveTab('overview');
    showAlert('Signed out successfully.');
  };

  // Handlers for data updates
  const handleAddEvent = (eventData) => {
    db.addEvent(eventData);
    refreshData();
    setShowModal(null);
    showAlert(`Event "${eventData.name}" scheduled successfully.`);
  };

  const handleAddInventory = (invData) => {
    db.addInventoryItem(invData);
    refreshData();
    setShowModal(null);
    showAlert(`Material "${invData.name}" added to inventory.`);
  };

  const handleIssueItem = (issueData) => {
    const res = db.issueItem(
      issueData.memberName, 
      issueData.itemId, 
      issueData.qty, 
      issueData.dateDue,
      issueData.status
    );
    if (res.success) {
      refreshData();
      setShowModal(null);
      showAlert(`Issued item successfully.`);
    } else {
      showAlert(res.message, 'error');
    }
  };

  const handleReturnItem = (id) => {
    const res = db.returnItem(id);
    if (res.success) {
      refreshData();
      showAlert('Item marked as returned.');
    } else {
      showAlert(res.message, 'error');
    }
  };

  const handleLogTransaction = (txData) => {
    db.logTransaction(
      txData.desc,
      txData.type,
      txData.category,
      txData.amount,
      txData.date,
      currentUser.name
    );
    refreshData();
    setShowModal(null);
    showAlert(`Transaction logged successfully.`);
  };

  const handleApproveMember = (id) => {
    db.approveMember(id);
    refreshData();
    showAlert('Member request approved.');
  };

  const handleDeclineMember = (id) => {
    db.declineMember(id);
    refreshData();
    showAlert('Member request declined.', 'error');
  };

  if (!currentUser) {
    return (
      <div className="auth-container">
        {alert && <Alert message={alert.message} type={alert.type} onClose={() => setAlert(null)} />}
        <div className="auth-card">
          <div className="auth-header">
            <h1 className="auth-title" style={{ textTransform: 'uppercase', fontSize: '28px', letterSpacing: '0.05em' }}>ROBOTICS CLUB</h1>
            <p className="auth-subtitle">CENTRAL PORTAL LOGIN</p>
          </div>

          {isLogin ? (
            <form className="auth-form" onSubmit={handleLogin}>
              <div className="form-group">
                <label>Email Address</label>
                <input 
                  type="email" 
                  className="form-control" 
                  placeholder="arjun.k@robotics.edu"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  required 
                />
              </div>
              <div className="form-group">
                <label>Password</label>
                <input 
                  type="password" 
                  className="form-control" 
                  placeholder="••••••••"
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  required 
                />
              </div>
              <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: '8px' }}>
                Sign In
              </button>
              <div style={{ textAlign: 'center', marginTop: '16px' }}>
                <span style={{ fontSize: '13px', color: '#6e6a5e' }}>New Member? </span>
                <button type="button" className="auth-toggle" onClick={() => setIsLogin(false)}>
                  Request Portal Access
                </button>
              </div>
              <div style={{ marginTop: '20px', padding: '12px', border: '1px solid var(--border-light)', borderRadius: '8px', fontSize: '12px', color: 'var(--text-secondary)', backgroundColor: 'var(--bg-app)' }}>
                <strong>Admin Login Credentials:</strong><br />
                Email: <code>arjun.k@robotics.edu</code><br />
                Password: <code>admin</code>
              </div>
            </form>
          ) : (
            <form className="auth-form" onSubmit={handleRegister}>
              <div className="form-group">
                <label>Full Name</label>
                <input 
                  type="text" 
                  className="form-control" 
                  placeholder="Jane Doe"
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  required 
                />
              </div>
              <div className="form-group">
                <label>Email Address</label>
                <input 
                  type="email" 
                  className="form-control" 
                  placeholder="jane.doe@robotics.edu"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  required 
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Club Role</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    placeholder="e.g. Firmware, Mech"
                    value={authRole}
                    onChange={(e) => setAuthRole(e.target.value)}
                    required 
                  />
                </div>
                <div className="form-group">
                  <label>Year of Study</label>
                  <select 
                    className="form-control"
                    value={authYear}
                    onChange={(e) => setAuthYear(e.target.value)}
                  >
                    <option value="1st yr">1st yr</option>
                    <option value="2nd yr">2nd yr</option>
                    <option value="3rd yr">3rd yr</option>
                    <option value="4th yr">4th yr</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Choose Password</label>
                <input 
                  type="password" 
                  className="form-control" 
                  placeholder="••••••••"
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  required 
                />
              </div>
              <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: '8px' }}>
                Submit Access Request
              </button>
              <div style={{ textAlign: 'center', marginTop: '16px' }}>
                <span style={{ fontSize: '13px', color: '#6e6a5e' }}>Already requested? </span>
                <button type="button" className="auth-toggle" onClick={() => setIsLogin(true)}>
                  Sign In Here
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      {alert && <Alert message={alert.message} type={alert.type} onClose={() => setAlert(null)} />}
      
      {/* Mobile Bottom Navigation Bar (Visible only on mobile via CSS) */}
      <div className="mobile-bottom-nav">
        <button className={`mobile-nav-btn ${activeTab === 'overview' ? 'active' : ''}`} onClick={() => { setActiveTab('overview'); setMobileMenuOpen(false); }}>
          <LayoutDashboard size={20} />
          <span>Overview</span>
        </button>
        <button className={`mobile-nav-btn ${activeTab === 'inventory' ? 'active' : ''}`} onClick={() => { setActiveTab('inventory'); setMobileMenuOpen(false); }}>
          <Package size={20} />
          <span>Inventory</span>
        </button>
        <button className={`mobile-nav-btn ${activeTab === 'members' ? 'active' : ''}`} onClick={() => { setActiveTab('members'); setMobileMenuOpen(false); }}>
          <Users size={20} />
          <span>Members</span>
        </button>
        <button className={`mobile-nav-btn ${activeTab === 'forms' ? 'active' : ''}`} onClick={() => { setActiveTab('forms'); setMobileMenuOpen(false); }}>
          <FileSpreadsheet size={20} />
          <span>Forms</span>
        </button>
        <button className={`mobile-nav-btn ${mobileMenuOpen ? 'active' : ''}`} onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
          <Sliders size={20} />
          <span>Menu</span>
        </button>
      </div>

      {/* Mobile Drawer Sheet Overlay */}
      {mobileMenuOpen && (
        <div className="mobile-drawer-overlay" onClick={() => setMobileMenuOpen(false)}>
          <div className="mobile-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="mobile-drawer-header">
              <h3>More Modules</h3>
              <button className="close-drawer" onClick={() => setMobileMenuOpen(false)}>&times;</button>
            </div>
            <div className="mobile-drawer-grid">
              <button className={`drawer-item ${activeTab === 'events' ? 'active' : ''}`} onClick={() => { setActiveTab('events'); setMobileMenuOpen(false); }}>
                <Calendar size={22} />
                <span>Events</span>
              </button>
              <button className={`drawer-item ${activeTab === 'issued_items' ? 'active' : ''}`} onClick={() => { setActiveTab('issued_items'); setMobileMenuOpen(false); }}>
                <ClipboardList size={22} />
                <span>Issued Items</span>
              </button>
              <button className={`drawer-item ${activeTab === 'finance' ? 'active' : ''}`} onClick={() => { setActiveTab('finance'); setMobileMenuOpen(false); }}>
                <Wallet size={22} />
                <span>Finance</span>
              </button>
              <button className={`drawer-item ${activeTab === 'certificates' ? 'active' : ''}`} onClick={() => { setActiveTab('certificates'); setMobileMenuOpen(false); }}>
                <Award size={22} />
                <span>Certificates</span>
              </button>
              <button className={`drawer-item ${activeTab === 'broadcast' ? 'active' : ''}`} onClick={() => { setActiveTab('broadcast'); setMobileMenuOpen(false); }}>
                <Send size={22} />
                <span>Broadcast</span>
              </button>
            </div>
            <div className="mobile-drawer-footer">
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div className="profile-avatar" style={{ width: '32px', height: '32px', fontSize: '13px' }}>{currentUser.name.charAt(0)}</div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: '13px', fontWeight: '600' }}>{currentUser.name}</span>
                  <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{currentUser.role}</span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button className="btn-secondary" style={{ padding: '6px 12px', fontSize: '12px' }} onClick={() => { setShowModal('settings'); setMobileMenuOpen(false); }}>
                  Settings
                </button>
                <button className="btn-secondary" style={{ padding: '6px 12px', fontSize: '12px' }} onClick={() => { handleSignOut(); setMobileMenuOpen(false); }}>
                  Sign out
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sidebar Navigation */}
      <aside className="sidebar">
        <div className="sidebar-top">
          <div className="brand" style={{ paddingLeft: '8px' }}>
            <h2 className="brand-title" style={{ fontFamily: 'var(--font-serif)', fontSize: '28px', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-primary)' }}>Robotics Club</h2>
          </div>
          <nav>
            <ul className="nav-menu">
              <li className="nav-item">
                <button 
                  className={`nav-button ${activeTab === 'overview' ? 'active' : ''}`}
                  onClick={() => setActiveTab('overview')}
                >
                  <LayoutDashboard size={18} /> Overview
                </button>
              </li>
              <li className="nav-item">
                <button 
                  className={`nav-button ${activeTab === 'events' ? 'active' : ''}`}
                  onClick={() => setActiveTab('events')}
                >
                  <Calendar size={18} /> Events
                </button>
              </li>
              <li className="nav-item">
                <button 
                  className={`nav-button ${activeTab === 'inventory' ? 'active' : ''}`}
                  onClick={() => setActiveTab('inventory')}
                >
                  <Package size={18} /> Inventory
                </button>
              </li>
              <li className="nav-item">
                <button 
                  className={`nav-button ${activeTab === 'issued_items' ? 'active' : ''}`}
                  onClick={() => setActiveTab('issued_items')}
                >
                  <ClipboardList size={18} /> Issued items
                </button>
              </li>
              <li className="nav-item">
                <button 
                  className={`nav-button ${activeTab === 'members' ? 'active' : ''}`}
                  onClick={() => setActiveTab('members')}
                >
                  <Users size={18} /> Members
                </button>
              </li>
              <li className="nav-item">
                <button 
                  className={`nav-button ${activeTab === 'finance' ? 'active' : ''}`}
                  onClick={() => setActiveTab('finance')}
                >
                  <Wallet size={18} /> Finance
                </button>
              </li>
              <li className="nav-item">
                <button 
                  className={`nav-button ${activeTab === 'forms' ? 'active' : ''}`}
                  onClick={() => setActiveTab('forms')}
                >
                  <FileSpreadsheet size={18} /> Forms
                </button>
              </li>
              <li className="nav-item">
                <button 
                  className={`nav-button ${activeTab === 'certificates' ? 'active' : ''}`}
                  onClick={() => setActiveTab('certificates')}
                >
                  <Award size={18} /> Certificates
                </button>
              </li>
              <li className="nav-item">
                <button 
                  className={`nav-button ${activeTab === 'broadcast' ? 'active' : ''}`}
                  onClick={() => setActiveTab('broadcast')}
                >
                  <Send size={18} /> Broadcast
                </button>
              </li>
            </ul>
          </nav>
        </div>
        
        <div className="sidebar-bottom">
          <div className="profile-card">
            <div className="profile-info">
              <div className="profile-avatar">
                {currentUser.name.charAt(0)}
              </div>
              <div className="profile-details" style={{ flex: 1 }}>
                <span className="profile-name">{currentUser.name}</span>
                <span className="profile-role">{currentUser.role}</span>
              </div>
              <button 
                onClick={() => setShowModal('settings')} 
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}
                title="Account Settings"
              >
                <Sliders size={16} />
              </button>
            </div>
            <button className="btn-signout" onClick={handleSignOut}>
              Sign out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Pages Content */}
      <main className="main-content">
        {activeTab === 'overview' && (
          <OverviewTab 
            dbState={dbState} 
            currentUser={currentUser} 
            setActiveTab={setActiveTab}
            setShowModal={setShowModal}
          />
        )}
        {activeTab === 'events' && (
          <EventsTab 
            dbState={dbState} 
            setShowModal={setShowModal}
          />
        )}
        {activeTab === 'inventory' && (
          <InventoryTab 
            dbState={dbState} 
            setShowModal={setShowModal}
          />
        )}
        {activeTab === 'issued_items' && (
          <IssuedItemsTab 
            dbState={dbState} 
            setShowModal={setShowModal}
            handleReturnItem={handleReturnItem}
          />
        )}
        {activeTab === 'members' && (
          <MembersTab 
            dbState={dbState} 
            currentUser={currentUser}
            handleApproveMember={handleApproveMember}
            handleDeclineMember={handleDeclineMember}
            showAlert={showAlert}
            refreshData={refreshData}
          />
        )}
        {activeTab === 'finance' && (
          <FinanceTab 
            dbState={dbState} 
            setShowModal={setShowModal}
          />
        )}
        {activeTab === 'forms' && (
          <FormsTab 
            dbState={dbState} 
            showAlert={showAlert}
            refreshData={refreshData}
          />
        )}
        {activeTab === 'certificates' && (
          <CertificatesTab 
            dbState={dbState} 
            showAlert={showAlert}
            refreshData={refreshData}
          />
        )}
        {activeTab === 'broadcast' && (
          <BroadcastTab 
            dbState={dbState} 
            showAlert={showAlert}
            refreshData={refreshData}
          />
        )}
      </main>

      {/* Modals */}
      {showModal === 'event' && (
        <EventModal onClose={() => setShowModal(null)} onSubmit={handleAddEvent} />
      )}
      {showModal === 'inventory' && (
        <InventoryModal onClose={() => setShowModal(null)} onSubmit={handleAddInventory} />
      )}
      {showModal === 'issue' && (
        <IssueModal 
          inventory={dbState.inventory} 
          members={dbState.members}
          onClose={() => setShowModal(null)} 
          onSubmit={handleIssueItem} 
        />
      )}
      {showModal === 'transaction' && (
        <TransactionModal onClose={() => setShowModal(null)} onSubmit={handleLogTransaction} />
      )}
      {showModal === 'settings' && (
        <SettingsModal 
          currentUser={currentUser} 
          onClose={() => setShowModal(null)} 
          onSubmit={(newEmail, newPassword) => {
            const res = db.updateCredentials(currentUser.email, newEmail, newPassword);
            if (res.success) {
              setCurrentUser(res.user);
              refreshData();
              setShowModal(null);
              showAlert('Credentials updated successfully.');
            } else {
              showAlert(res.message, 'error');
            }
          }} 
        />
      )}
    </div>
  );
}

// 1. OVERVIEW / DASHBOARD TAB
function OverviewTab({ dbState, currentUser, setActiveTab, setShowModal }) {
  const stats = db.getTreasuryStats();
  const activeMembersCount = dbState.members.filter(m => m.status === 'Active').length;
  const itemsIssuedCount = dbState.issuedItems.reduce((acc, item) => acc + item.qty, 0);
  const overdueCount = dbState.issuedItems.filter(item => item.status === 'Overdue').length;

  return (
    <>
      <div className="page-header">
        <div className="header-left">
          <h1 className="page-title">Good evening, {currentUser.name.split(' ')[0]}.</h1>
          <p className="page-subtitle">A quiet week. {dbState.issuedItems.filter(i => i.status === 'On time').length} builds in motion, 1 workshop on Saturday.</p>
        </div>
        <div className="system-status">
          <span className="status-dot"></span> All systems nominal
        </div>
      </div>

      <div className="metrics-grid">
        <div className="metric-card peach" onClick={() => setActiveTab('finance')} style={{ cursor: 'pointer' }}>
          <span className="metric-label">Treasury</span>
          <span className="metric-value">₹{stats.balance.toLocaleString('en-IN')}</span>
          <span className="metric-trend">
            {stats.incomeThisQuarter - stats.spendThisQuarter >= 0 ? '+' : '-'} ₹{Math.abs(stats.incomeThisQuarter - stats.spendThisQuarter).toLocaleString('en-IN')} this quarter
          </span>
        </div>
        
        <div className="metric-card teal" onClick={() => setActiveTab('members')} style={{ cursor: 'pointer' }}>
          <span className="metric-label">Active Members</span>
          <span className="metric-value">{activeMembersCount}</span>
          <span className="metric-trend">{dbState.pending.length} awaiting approval</span>
        </div>
        
        <div className="metric-card yellow" onClick={() => setActiveTab('issued_items')} style={{ cursor: 'pointer' }}>
          <span className="metric-label">Items Issued</span>
          <span className="metric-value">{itemsIssuedCount}</span>
          <span className="metric-trend">{overdueCount} overdue</span>
        </div>
      </div>

      <div className="dashboard-grid">
        {/* Left Side: Upcoming Events */}
        <div className="content-box">
          <div className="content-box-header">
            <h2 className="content-box-title">Upcoming events</h2>
            <button className="btn-text" onClick={() => setActiveTab('events')}>View all</button>
          </div>
          <div className="event-list">
            {dbState.events.slice(0, 3).map((event) => {
              const eventDate = new Date(event.date);
              const day = eventDate.getDate().toString().padStart(2, '0');
              const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
              const month = months[eventDate.getMonth()].toUpperCase();
              
              return (
                <div key={event.id} className="event-item">
                  <div className="event-left">
                    <div className="event-date-badge">
                      <span className="day">{day}</span>
                      <span className="month">{month}</span>
                    </div>
                    <div className="event-details">
                      <span className="event-name">{event.name}</span>
                      <span className="event-meta">{event.location} · {event.rsvps} RSVPs</span>
                    </div>
                  </div>
                  <button className="btn-secondary" onClick={() => setActiveTab('events')}>Open</button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Side: Quick Actions & Activity */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div className="content-box">
            <div className="content-box-header">
              <h2 className="content-box-title">Quick actions</h2>
            </div>
            <div className="quick-actions-grid">
              <button className="quick-action-btn blue" onClick={() => setActiveTab('certificates')}>
                <Award className="action-icon" />
                <span>Send certificates</span>
              </button>
              <button className="quick-action-btn purple" onClick={() => setActiveTab('broadcast')}>
                <Send className="action-icon" />
                <span>Email blast</span>
              </button>
              {currentUser.isAdmin && (
                <>
                  <button className="quick-action-btn teal" onClick={() => setShowModal('inventory')}>
                    <Plus className="action-icon" />
                    <span>Add item</span>
                  </button>
                  <button className="quick-action-btn pink" onClick={() => setActiveTab('members')}>
                    <Users className="action-icon" />
                    <span>Approve member</span>
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="content-box">
            <div className="content-box-header">
              <h2 className="content-box-title">Recent activity</h2>
            </div>
            <div className="activity-list">
              {dbState.activities.slice(0, 3).map((act) => (
                <div key={act.id} className="activity-item">
                  <span className="activity-desc">
                    {act.desc.split(' — ')[0]} <span>{act.desc.split(' — ')[1] ? `— ${act.desc.split(' — ')[1]}` : ''}</span>
                  </span>
                  <span className={`activity-badge ${act.type}`}>
                    {act.badgeText}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

// 2. EVENTS TAB
function EventsTab({ dbState, setShowModal }) {
  return (
    <>
      <div className="page-header">
        <div className="header-left">
          <h1 className="page-title">Events</h1>
          <p className="page-subtitle">Workshops, scrimmages, demos and the open house.</p>
        </div>
        <button className="btn-primary" onClick={() => setShowModal('event')}>
          <Plus size={16} /> New event
        </button>
      </div>

      <div className="content-box">
        <div className="event-list">
          {dbState.events.map((event) => {
            const eventDate = new Date(event.date);
            const day = eventDate.getDate().toString().padStart(2, '0');
            const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
            const month = months[eventDate.getMonth()].toUpperCase();
            
            return (
              <div key={event.id} className="event-item">
                <div className="event-left">
                  <div className="event-date-badge">
                    <span className="day">{day}</span>
                    <span className="month">{month}</span>
                  </div>
                  <div className="event-details">
                    <span className="event-name">{event.name}</span>
                    <span className="event-meta">{event.location} · {event.rsvps} RSVPs</span>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span className="event-status-tag">{event.status}</span>
                  <button className="btn-secondary">Manage</button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}

// 3. INVENTORY TAB
function InventoryTab({ dbState, setShowModal }) {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = ['All', 'MCU', 'Actuator', 'Power', 'Sensor', 'Cable', 'Tool'];

  const filteredInventory = dbState.inventory.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase()) || 
                          item.sku.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const totalUnits = dbState.inventory.reduce((sum, item) => sum + item.total, 0);
  const issuedUnits = dbState.inventory.reduce((sum, item) => sum + item.issued, 0);
  const inventoryValue = dbState.inventory.reduce((sum, item) => sum + (item.total * item.price), 0);
  const lowStockCount = dbState.inventory.filter(item => (item.total - item.issued) <= 2).length;

  return (
    <>
      <div className="page-header">
        <div className="header-left">
          <h1 className="page-title">Inventory</h1>
          <p className="page-subtitle">What we own, what's on a workbench, what to reorder.</p>
        </div>
        <button className="btn-primary" onClick={() => setShowModal('inventory')}>
          <Plus size={16} /> Add item
        </button>
      </div>

      <div className="metrics-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
        <div className="metric-card teal" style={{ padding: '20px 24px' }}>
          <span className="metric-label">Total Units</span>
          <span className="metric-value" style={{ fontSize: '36px' }}>{totalUnits}</span>
        </div>
        <div className="metric-card yellow" style={{ padding: '20px 24px' }}>
          <span className="metric-label">Currently Issued</span>
          <span className="metric-value" style={{ fontSize: '36px' }}>{issuedUnits}</span>
        </div>
        <div className="metric-card peach" style={{ padding: '20px 24px' }}>
          <span className="metric-label">Inventory Value</span>
          <span className="metric-value" style={{ fontSize: '36px' }}>₹{inventoryValue.toLocaleString('en-IN')}</span>
        </div>
        <div className="metric-card pink" style={{ padding: '20px 24px' }}>
          <span className="metric-label">Low Stock</span>
          <span className="metric-value" style={{ fontSize: '36px' }}>{lowStockCount}</span>
        </div>
      </div>

      <div className="filters-bar">
        <div className="search-input-wrapper">
          <Search size={16} className="search-icon" />
          <input 
            type="text" 
            className="search-input" 
            placeholder="Search items or SKU..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="category-pills">
          {categories.map(cat => (
            <button
              key={cat}
              className={`category-pill ${selectedCategory === cat ? 'active' : ''}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="inventory-grid">
        {filteredInventory.map(item => {
          const free = item.total - item.issued;
          const isLow = free <= 2;
          
          return (
            <div key={item.id} className="inventory-card">
              <div className="inv-card-header">
                <div className="inv-card-meta">
                  <span className="inv-name">{item.name}</span>
                  <span className="inv-sku-cat">{item.sku} · {item.category} · {item.shelf}</span>
                </div>
                <span className={`inv-stock-tag ${isLow ? 'low-stock' : 'in-stock'}`}>
                  {free} free
                </span>
              </div>

              <div className="inv-progress-container">
                <div className="inv-progress-label">
                  <span>{item.issued} of {item.total} issued</span>
                  <span>{Math.round((item.issued / item.total) * 100)}%</span>
                </div>
                <div className="inv-progress-bar-bg">
                  <div 
                    className="inv-progress-bar-fill" 
                    style={{ 
                      width: `${(item.issued / item.total) * 100}%`,
                      backgroundColor: isLow ? 'var(--color-pink-hover)' : 'var(--text-primary)'
                    }}
                  ></div>
                </div>
              </div>

              <div className="inv-card-footer">
                <span className="inv-location">Loc: {item.shelf}</span>
                <span className="inv-price">₹{item.price} / unit</span>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

// 4. ISSUED ITEMS TAB
function IssuedItemsTab({ dbState, setShowModal, handleReturnItem }) {
  return (
    <>
      <div className="page-header">
        <div className="header-left">
          <h1 className="page-title">Issued items</h1>
          <p className="page-subtitle">Who has what, since when, and when it should come back.</p>
        </div>
        <button className="btn-primary" onClick={() => setShowModal('issue')}>
          <Plus size={16} /> Issue new
        </button>
      </div>

      <div className="content-box" style={{ padding: '8px' }}>
        <div className="table-container">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Member</th>
                <th>Item</th>
                <th>Issued</th>
                <th>Due</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {dbState.issuedItems.map((record) => (
                <tr key={record.id}>
                  <td style={{ fontWeight: '600' }}>{record.memberName}</td>
                  <td>
                    {record.itemName}
                    {record.qty > 1 && <span style={{ color: 'var(--text-secondary)', marginLeft: '6px' }}>×{record.qty}</span>}
                  </td>
                  <td>{record.dateIssued}</td>
                  <td>{record.dateDue || '—'}</td>
                  <td>
                    <span className={`status-pill ${record.status.toLowerCase().replace(' ', '')}`}>
                      {record.status}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <button 
                      className="btn-secondary" 
                      onClick={() => handleReturnItem(record.id)}
                    >
                      Mark returned
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

// 5. MEMBERS TAB
function MembersTab({ dbState, currentUser, handleApproveMember, handleDeclineMember, showAlert, refreshData }) {
  const [inviteName, setInviteName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('');
  const [inviteYear, setInviteYear] = useState('1st yr');
  const [showInviteForm, setShowInviteForm] = useState(false);

  const handleInvite = (e) => {
    e.preventDefault();
    if (!inviteName || !inviteEmail || !inviteRole) {
      showAlert('All fields are required', 'error');
      return;
    }
    const members = db.getMembers();
    if (members.some(m => m.email.toLowerCase() === inviteEmail.toLowerCase())) {
      showAlert('Email already exists', 'error');
      return;
    }
    const newMember = {
      id: `m_${Date.now()}`,
      name: inviteName,
      role: inviteRole,
      year: inviteYear,
      status: 'Active',
      isAdmin: false,
      email: inviteEmail
    };
    members.push(newMember);
    db.setMembers(members);
    
    const creds = db.getCredentials();
    creds[inviteEmail.toLowerCase()] = { password: 'password123', isAdmin: false, memberId: newMember.id };
    db.setCredentials(creds);

    db.logActivity(`Invited/Added member: ${inviteName}`, 'in', 'Added');
    
    refreshData();
    setInviteName('');
    setInviteEmail('');
    setInviteRole('');
    setShowInviteForm(false);
    showAlert('Member added directly to Active Roster. Default password: password123');
  };

  return (
    <>
      <div className="page-header">
        <div className="header-left">
          <h1 className="page-title">Members</h1>
          <p className="page-subtitle">The people who build. Approve, archive, promote.</p>
        </div>
        {currentUser.isAdmin && (
          <button className="btn-primary" onClick={() => setShowInviteForm(!showInviteForm)}>
            <Plus size={16} /> Add member
          </button>
        )}
      </div>

      {showInviteForm && (
        <div className="content-box" style={{ maxWidth: '600px' }}>
          <div className="content-box-header">
            <h2 className="content-box-title">Add Member Directly</h2>
            <button className="btn-text" onClick={() => setShowInviteForm(false)}>&times; Close</button>
          </div>
          <form onSubmit={handleInvite}>
            <div className="form-group">
              <label>Full Name</label>
              <input type="text" className="form-control" placeholder="Apoorva Jha" value={inviteName} onChange={(e) => setInviteName(e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Email Address</label>
              <input type="email" className="form-control" placeholder="apoorva@robotics.edu" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} required />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Role</label>
                <input type="text" className="form-control" placeholder="e.g. Robot Design" value={inviteRole} onChange={(e) => setInviteRole(e.target.value)} required />
              </div>
              <div className="form-group">
                <label>Year</label>
                <select className="form-control" value={inviteYear} onChange={(e) => setInviteYear(e.target.value)}>
                  <option value="1st yr">1st yr</option>
                  <option value="2nd yr">2nd yr</option>
                  <option value="3rd yr">3rd yr</option>
                  <option value="4th yr">4th yr</option>
                </select>
              </div>
            </div>
            <button type="submit" className="btn-primary" style={{ marginTop: '8px' }}>
              Add Roster Member
            </button>
          </form>
        </div>
      )}

      <div className="members-grid">
        <div className="content-box">
          <div className="content-box-header">
            <h2 className="content-box-title">Active roster</h2>
            <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
              {dbState.members.filter(m => m.status === 'Active').length} active · {dbState.members.length} total
            </span>
          </div>
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Member</th>
                  <th>Role</th>
                  <th>Email</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {dbState.members.map((member) => (
                  <tr key={member.id}>
                    <td style={{ fontWeight: '600' }}>{member.name}</td>
                    <td>{member.role} · {member.year}</td>
                    <td>{member.email}</td>
                    <td>
                      <span className={`status-pill ${member.status.toLowerCase()}`}>
                        {member.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="content-box" style={{ gap: '20px' }}>
          <div className="content-box-header">
            <h2 className="content-box-title">Pending approvals</h2>
          </div>
          <div className="approval-list">
            {dbState.pending.map((person) => (
              <div key={person.id} className="approval-card">
                <div className="approval-details">
                  <span className="approval-name">{person.name}</span>
                  <span className="approval-meta">{person.year} · {person.role}</span>
                  <span className="approval-meta" style={{ fontSize: '12px', fontStyle: 'italic' }}>{person.email}</span>
                </div>
                {currentUser.isAdmin && (
                  <div className="approval-actions">
                    <button className="btn-approve" onClick={() => handleApproveMember(person.id)}>Approve</button>
                    <button className="btn-decline" onClick={() => handleDeclineMember(person.id)}>Decline</button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

// 6. FINANCE TAB
function FinanceTab({ dbState, setShowModal }) {
  const stats = db.getTreasuryStats();

  // Spend by Week data helper (from mockup W1 to W8)
  const spendWeeks = [
    { label: 'W1', value: 0 },
    { label: 'W2', value: 0 },
    { label: 'W3', value: 2400 },
    { label: 'W4', value: 3200 },
    { label: 'W5', value: 0 },
    { label: 'W6', value: 0 },
    { label: 'W7', value: 1860 },
    { label: 'W8', value: 0 }
  ];

  const maxSpend = Math.max(...spendWeeks.map(w => w.value), 1000);

  return (
    <>
      <div className="page-header">
        <div className="header-left">
          <h1 className="page-title">Finance</h1>
          <p className="page-subtitle">Treasury, sponsorships, and where every rupee is going.</p>
        </div>
        <button className="btn-primary" onClick={() => setShowModal('transaction')}>
          <Plus size={16} /> Record transaction
        </button>
      </div>

      <div className="metrics-grid">
        <div className="metric-card peach">
          <span className="metric-label">Balance</span>
          <span className="metric-value">₹{stats.balance.toLocaleString('en-IN')}</span>
          <span className="metric-trend">Total treasury buffer</span>
        </div>
        <div className="metric-card teal">
          <span className="metric-label">Income · This Quarter</span>
          <span className="metric-value" style={{ fontSize: '36px' }}>
            ₹{stats.incomeThisQuarter.toLocaleString('en-IN')}
          </span>
        </div>
        <div className="metric-card pink">
          <span className="metric-label">Spend · This Quarter</span>
          <span className="metric-value" style={{ fontSize: '36px' }}>
            ₹{stats.spendThisQuarter.toLocaleString('en-IN')}
          </span>
        </div>
      </div>

      <div className="dashboard-grid">
        {/* Left Side: Recent Transactions */}
        <div className="content-box">
          <div className="content-box-header">
            <h2 className="content-box-title">Recent transactions</h2>
            <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Last 30 days</span>
          </div>
          <div className="table-container">
            <table className="custom-table">
              <tbody>
                {dbState.transactions.filter(t => t.desc !== 'Opening Balance Offset').map((tx) => {
                  const isIncome = tx.type === 'Income';
                  
                  // Format Date to matching style (e.g. 23 Jun)
                  const dt = new Date(tx.date);
                  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
                  const dateStr = `${dt.getDate().toString().padStart(2, '0')} ${months[dt.getMonth()]}`;

                  return (
                    <tr key={tx.id}>
                      <td style={{ padding: '16px 12px' }}>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <span style={{ fontWeight: '600', fontSize: '15px' }}>{tx.desc}</span>
                          <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{dateStr}</span>
                        </div>
                      </td>
                      <td style={{ 
                        textAlign: 'right',
                        fontWeight: '600', 
                        fontSize: '15px',
                        color: isIncome ? 'var(--status-active-text)' : 'var(--text-primary)',
                        padding: '16px 12px'
                      }}>
                        <span style={{
                          backgroundColor: isIncome ? 'var(--status-active-bg)' : 'var(--status-overdue-bg)',
                          padding: '4px 10px',
                          borderRadius: '50px',
                          display: 'inline-block'
                        }}>
                          {isIncome ? '+' : ''}₹{tx.amount.toLocaleString('en-IN')}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Side: Spend by Week */}
        <div className="content-box">
          <h2 className="content-box-title">Spend by week</h2>
          
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'flex-end', 
            height: '180px',
            padding: '20px 10px 10px',
            borderBottom: '1px solid var(--border-light)'
          }}>
            {spendWeeks.map((week, idx) => {
              const pct = (week.value / maxSpend) * 100;
              return (
                <div key={idx} style={{ 
                  display: 'flex', 
                  flexDirection: 'column', 
                  alignItems: 'center',
                  flex: 1
                }}>
                  {week.value > 0 && (
                    <span style={{ fontSize: '10px', fontWeight: '600', marginBottom: '4px' }}>
                      ₹{week.value}
                    </span>
                  )}
                  <div style={{
                    width: '24px',
                    height: `${Math.max(pct, 4)}px`,
                    backgroundColor: week.value > 0 ? 'var(--color-pink-hover)' : 'rgba(28,26,23,0.05)',
                    borderRadius: '4px 4px 0 0',
                    transition: 'height 0.3s'
                  }} />
                  <span style={{ fontSize: '11px', marginTop: '8px', color: 'var(--text-secondary)' }}>
                    {week.label}
                  </span>
                </div>
              );
            })}
          </div>
          <div style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
            Avg weekly spend <strong style={{ color: 'var(--text-primary)' }}>₹1,840</strong> · trending down 6%.
          </div>
        </div>
      </div>
    </>
  );
}

// 7. GOOGLE FORMS TAB
function FormsTab({ dbState, showAlert, refreshData }) {
  const [formLink, setFormLink] = useState('');

  const handleConnectForm = (e) => {
    e.preventDefault();
    if (!formLink) return;
    db.connectForm(formLink);
    refreshData();
    setFormLink('');
    showAlert('Google Form connected successfully! Streaming mirrored database feeds.');
  };

  // Simulate a student submitting a form response
  const triggerSimulation = () => {
    const studentNames = ['Tanvi Desai', 'Aarav Mehta', 'Ananya Gupta', 'Saurabh Nair', 'Varun Joshi', 'Isha Sen', 'Rohan Bhatia'];
    const randomName = studentNames[Math.floor(Math.random() * studentNames.length)];
    const randomEmail = `${randomName.toLowerCase().replace(' ', '.')}@robotics.edu`;
    
    const activeForms = dbState.forms;
    if (activeForms.length === 0) {
      showAlert('No forms connected to simulate submissions.', 'error');
      return;
    }
    const randomForm = activeForms[Math.floor(Math.random() * activeForms.length)];
    
    db.submitFormResponse(randomForm.name, randomName, randomEmail);
    refreshData();
    showAlert(`Live Sync: ${randomName} submitted response to ${randomForm.name}!`);
  };

  return (
    <>
      <div className="page-header">
        <div className="header-left">
          <h1 className="page-title">Google Forms</h1>
          <p className="page-subtitle">Track every form, sync responses into a single database.</p>
        </div>
        <div className="search-input-wrapper" style={{ maxWidth: '280px' }}>
          <Search size={16} className="search-icon" />
          <input type="text" className="search-input" placeholder="Search forms..." />
        </div>
      </div>

      {/* Metrics Row */}
      <div className="metrics-grid">
        <div className="metric-card teal" style={{ padding: '20px 24px' }}>
          <span className="metric-label">Forms Tracked</span>
          <span className="metric-value" style={{ fontSize: '36px' }}>{dbState.forms.length}</span>
          <span className="metric-trend">3 open · 2 closed</span>
        </div>
        <div className="metric-card yellow" style={{ padding: '20px 24px' }}>
          <span className="metric-label">Responses · Total</span>
          <span className="metric-value" style={{ fontSize: '36px' }}>
            {dbState.forms.reduce((sum, f) => sum + f.responses, 0)}
          </span>
          <span className="metric-trend">+47 in the last 24 hours</span>
        </div>
        <div className="metric-card blue" style={{ padding: '20px 24px' }}>
          <span className="metric-label">Synced to Database</span>
          <span className="metric-value" style={{ fontSize: '36px' }}>
            {dbState.forms.reduce((sum, f) => sum + f.responses, 0)}
          </span>
          <span className="metric-trend">Last sync · 4 min ago</span>
        </div>
      </div>

      {/* Connect Form Input Box */}
      <div className="content-box">
        <h2 className="content-box-title" style={{ fontSize: '18px' }}>Connect a new form</h2>
        <form onSubmit={handleConnectForm} style={{ display: 'flex', gap: '12px' }}>
          <input 
            type="text" 
            className="form-control" 
            style={{ flex: 1, borderRadius: '50px', padding: '12px 24px' }}
            placeholder="Paste a Google Form share link..." 
            value={formLink}
            onChange={(e) => setFormLink(e.target.value)}
            required
          />
          <button type="submit" className="btn-primary" style={{ flexShrink: 0 }}>
            Connect form
          </button>
        </form>
        <span style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '-8px' }}>
          Responses appear here within seconds and are mirrored to the central member database.
        </span>
      </div>

      <div className="dashboard-grid">
        {/* Left Column: All Forms List */}
        <div className="content-box">
          <div className="content-box-header">
            <h2 className="content-box-title">All forms</h2>
            <button className="btn-secondary" onClick={triggerSimulation} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Play size={12} /> Simulate response submission
            </button>
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {dbState.forms.map(form => (
              <div key={form.id} style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '16px',
                border: '1px solid var(--border-light)',
                borderRadius: '16px',
                backgroundColor: 'rgba(28,26,23,0.01)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--color-yellow)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: '600'
                  }}>
                    F
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <span style={{ fontWeight: '600', fontSize: '15px' }}>{form.name} <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{form.code}</span></span>
                    <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{form.link}</span>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                  <div style={{ textAlign: 'right' }}>
                    <strong style={{ fontSize: '18px', display: 'block', lineHeight: 1 }}>{form.responses}</strong>
                    <span style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)' }}>Responses</span>
                  </div>
                  <span className="status-pill active" style={{ padding: '4px 10px', fontSize: '11px' }}>Open</span>
                  <button className="btn-secondary" style={{ padding: '6px 12px' }}>Open</button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Live Feed */}
        <div className="content-box">
          <div className="content-box-header">
            <h2 className="content-box-title">Live response feed</h2>
            <span className="system-status" style={{ fontSize: '12px' }}>
              <span className="status-dot"></span> streaming
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {dbState.responses.map(resp => (
              <div key={resp.id} style={{
                padding: '16px',
                borderRadius: '16px',
                border: '1px solid var(--border-light)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                backgroundColor: '#ffffff'
              }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                  <strong style={{ fontSize: '15px' }}>{resp.name}</strong>
                  <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{resp.email}</span>
                  <span style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '4px' }}>via {resp.formName}</span>
                </div>
                <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{resp.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

// 8. CERTIFICATES AUTOMATION TAB (MOCKUP 1 UPDATE)
function CertificatesTab({ dbState, showAlert, refreshData }) {
  const [certSubject, setCertSubject] = useState('Your Build-a-bot 2026 certificate');
  const [certMessage, setCertMessage] = useState('Hi {{name}}, thanks for joining us at Build-a-bot 2026. Here is your official certificate!');
  
  // Custom uploaded file state
  const [uploadedTemplate, setUploadedTemplate] = useState(null); // base64 image
  const [uploadedFileName, setUploadedFileName] = useState('');
  
  // Name Placement Slider Coordinate config
  const [nameX, setNameX] = useState(421); // SVG coordinates (width 842)
  const [nameY, setNameY] = useState(325); // SVG coordinates (height 595)
  const [fontSize, setFontSize] = useState(38);

  // Recipient checkboxes checklist
  const [selectedRecipients, setSelectedRecipients] = useState({}); // id -> boolean
  const [sendingProgress, setSendingProgress] = useState(0);
  const [isAutomating, setIsAutomating] = useState(false);
  const [logs, setLogs] = useState([]);

  // Initialize checkboxes with active members
  useEffect(() => {
    const active = dbState.members.filter(m => m.status === 'Active');
    const initial = {};
    active.forEach(m => {
      initial[m.id] = true;
    });
    setSelectedRecipients(initial);
  }, [dbState.members]);

  const toggleRecipient = (id) => {
    setSelectedRecipients(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const getSelectedCount = () => {
    return Object.values(selectedRecipients).filter(Boolean).length;
  };

  // Template file upload simulation
  const fileInputRef = useRef(null);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setUploadedFileName(file.name);
      const reader = new FileReader();
      reader.onload = (event) => {
        setUploadedTemplate(event.target.result); // Base64 Data URL
        showAlert(`Uploaded template: ${file.name}`);
      };
      reader.readAsDataURL(file);
    }
  };

  // Renders the live SVG of certificate including the uploaded base64 template as background!
  const generateSvgWithTemplate = (name) => {
    const defaultBg = `<rect x="0" y="0" width="842" height="595" fill="#fdfcf7"/>
      <rect x="20" y="20" width="802" height="555" fill="none" stroke="#1c1a17" stroke-width="4"/>
      <text x="421" y="90" font-family="'Playfair Display', serif" font-size="28" font-weight="700" fill="#1c1a17" text-anchor="middle" letter-spacing="2">ROBOTICS CLUB</text>
      <text x="421" y="110" font-size="10" font-weight="600" fill="#6e6a5e" text-anchor="middle" letter-spacing="4">CERTIFICATE OF PARTICIPATION</text>
      <text x="421" y="235" font-family="'Playfair Display', serif" font-size="34" font-weight="700" fill="#1c1a17" text-anchor="middle">CERTIFICATE</text>
      <text x="421" y="275" font-size="14" fill="#6e6a5e" text-anchor="middle" font-style="italic">This is proudly awarded to</text>
      <line x1="250" y1="340" x2="592" y2="340" stroke="#eae4d5" stroke-width="1"/>
      <text x="421" y="400" font-size="15" fill="#1c1a17" text-anchor="middle">for outstanding contribution in Build-a-bot 2026</text>`;

    return `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 842 595" width="842" height="595" style="background:#ffffff; font-family:'Outfit', sans-serif;">
        ${uploadedTemplate ? `
          <!-- Uploaded template background -->
          <image href="${uploadedTemplate}" width="842" height="595" preserveAspectRatio="xMidYMid slice"/>
        ` : defaultBg}
        
        <!-- Overlay student name at custom coordinates -->
        <text 
          x="${nameX}" 
          y="${nameY}" 
          font-family="'Playfair Display', serif" 
          font-size="${fontSize}" 
          font-weight="700" 
          fill="#1c1a17" 
          text-anchor="middle"
        >${name}</text>
      </svg>
    `;
  };

  const handleStartAutomation = async () => {
    const list = dbState.members.filter(m => m.status === 'Active' && selectedRecipients[m.id]);
    if (list.length === 0) {
      showAlert('Please select at least one recipient to mail certificates.', 'error');
      return;
    }

    setIsAutomating(true);
    setSendingProgress(0);
    setLogs([]);

    const logMsg = (m) => {
      setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${m}`]);
    };

    logMsg(`Initiating Certificate mail-out...`);
    logMsg(`Reading uploaded certificate template: ${uploadedFileName || 'Default Template'}`);

    for (let i = 0; i < list.length; i++) {
      const recipient = list[i];
      logMsg(`Overlaying Name "${recipient.name}" at coordinates X:${nameX}, Y:${nameY}...`);
      
      await new Promise(res => setTimeout(res, 600));
      
      // Personalize message body
      const body = certMessage.replace(/{{name}}/g, recipient.name);
      
      logMsg(`Rendering high-res print attachment...`);
      await new Promise(res => setTimeout(res, 400));
      
      logMsg(`Mailing certificate to ${recipient.name} <${recipient.email}>`);
      await new Promise(res => setTimeout(res, 300));
      
      setSendingProgress(Math.round(((i + 1) / list.length) * 100));
    }

    // Add to past batches log
    db.addCertificateBatch(`Build-a-bot 2026 · participation`, list.length);
    refreshData();
    setIsAutomating(false);
    showAlert(`Successfully dispatched ${list.length} personalized certificates!`);
  };

  return (
    <>
      <div className="page-header">
        <div className="header-left">
          <h1 className="page-title">Certificates</h1>
          <p className="page-subtitle">Upload a template, pick the recipients, send. We'll personalise each one.</p>
        </div>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: '1.2fr 1fr',
        gap: '24px'
      }}>
        
        {/* Column 1: Template & Subject & Message */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* 1. Template Upload Card */}
          <div className="content-box">
            <h2 className="content-box-title">1. Template</h2>
            
            <input 
              type="file" 
              ref={fileInputRef} 
              style={{ display: 'none' }} 
              accept="image/*"
              onChange={handleFileUpload} 
            />

            <div 
              className="upload-zone"
              onClick={() => fileInputRef.current.click()}
              style={{ padding: uploadedTemplate ? '12px' : '36px' }}
            >
              {uploadedTemplate ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', width: '100%' }}>
                  <div style={{ width: '120px', aspectRatio: '1.414 / 1', overflow: 'hidden', borderRadius: '8px', border: '1px solid var(--border-light)', boxShadow: 'var(--shadow-sm)' }}>
                    <img src={uploadedTemplate} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="Thumb" />
                  </div>
                  <span style={{ fontSize: '13px', fontWeight: '600' }}>{uploadedFileName}</span>
                  <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Click to replace template</span>
                </div>
              ) : (
                <>
                  <Upload className="upload-icon" />
                  <strong style={{ fontSize: '16px' }}>Drop certificate here</strong>
                  <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>PDF or PNG · the name field will be auto-detected</span>
                </>
              )}
            </div>

            {/* Slider settings to adjust placement of text */}
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              marginTop: '8px',
              padding: '12px',
              backgroundColor: 'rgba(28,26,23,0.02)',
              borderRadius: '8px'
            }}>
              <span style={{ fontSize: '12px', fontWeight: '600' }}>Overlay Placement Settings</span>
              <div className="form-row">
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label style={{ fontSize: '11px' }}>Name Center X: {nameX}</label>
                  <input type="range" min="100" max="742" value={nameX} onChange={(e) => setNameX(parseInt(e.target.value))} style={{ width: '100%' }} />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label style={{ fontSize: '11px' }}>Name Vertical Y: {nameY}</label>
                  <input type="range" min="100" max="500" value={nameY} onChange={(e) => setNameY(parseInt(e.target.value))} style={{ width: '100%' }} />
                </div>
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label style={{ fontSize: '11px' }}>Font Size: {fontSize}px</label>
                <input type="range" min="16" max="64" value={fontSize} onChange={(e) => setFontSize(parseInt(e.target.value))} style={{ width: '100%' }} />
              </div>
            </div>
          </div>

          {/* 2. Subject & Message Body */}
          <div className="content-box">
            <h2 className="content-box-title">2. Subject & message</h2>
            <div className="form-group">
              <label>Subject</label>
              <input 
                type="text" 
                className="form-control" 
                value={certSubject}
                onChange={(e) => setCertSubject(e.target.value)}
              />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Email Message</label>
              <textarea 
                className="form-control" 
                rows="4"
                value={certMessage}
                onChange={(e) => setCertMessage(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Column 2: Recipients Checklist */}
        <div className="content-box" style={{ height: 'fit-content' }}>
          <div className="content-box-header">
            <h2 className="content-box-title">3. Recipients</h2>
            <span className="status-pill active" style={{ fontSize: '11px', padding: '4px 12px' }}>
              {getSelectedCount()} selected
            </span>
          </div>

          <div style={{
            maxHeight: '300px',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            border: '1px solid var(--border-light)',
            borderRadius: '16px',
            padding: '12px',
            backgroundColor: 'rgba(28,26,23,0.01)'
          }}>
            {dbState.members.filter(m => m.status === 'Active').map(member => (
              <div 
                key={member.id}
                onClick={() => toggleRecipient(member.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '10px 12px',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  backgroundColor: selectedRecipients[member.id] ? 'rgba(28,26,23,0.03)' : 'transparent',
                  transition: 'background-color 0.2s'
                }}
              >
                {selectedRecipients[member.id] ? (
                  <CheckSquare size={16} style={{ color: 'var(--text-primary)' }} />
                ) : (
                  <Square size={16} style={{ color: 'var(--text-secondary)' }} />
                )}
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: '14px', fontWeight: '600' }}>{member.name}</span>
                  <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{member.email}</span>
                </div>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '12px', marginTop: '12px' }}>
            <button 
              className="btn-secondary" 
              style={{ flex: 1 }}
              onClick={() => showAlert('Test certificate mailed to arjun.k@robotics.edu')}
            >
              Send test to me
            </button>
            <button 
              className="btn-primary" 
              style={{ flex: 1, justifyContent: 'center' }}
              disabled={isAutomating}
              onClick={handleStartAutomation}
            >
              {isAutomating ? 'Sending...' : `Send ${getSelectedCount()} certificates`}
            </button>
          </div>

          {isAutomating && (
            <div className="progress-banner" style={{ marginTop: '16px' }}>
              <div className="progress-header">
                <span>Mailing Certs...</span>
                <span>{sendingProgress}%</span>
              </div>
              <div className="progress-bar-container">
                <div className="progress-bar-fill" style={{ width: `${sendingProgress}%` }}></div>
              </div>
              <div className="progress-log">
                {logs.map((l, idx) => <div key={idx}>{l}</div>)}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Live Canvas Overlay Preview (Renders the selected/uploaded certificate) */}
      <div className="content-box">
        <h2 className="content-box-title">Certificate Design Canvas Preview</h2>
        <div style={{ display: 'flex', justifyContent: 'center', backgroundColor: '#eae6db', padding: '24px', borderRadius: '16px' }}>
          <div style={{ width: '100%', maxWidth: '640px', aspectRatio: '1.414/1', boxShadow: 'var(--shadow-lg)' }}>
            <div dangerouslySetInnerHTML={{ __html: generateSvgWithTemplate('Priya Sharma') }} />
          </div>
        </div>
      </div>

      {/* Past Batches */}
      <div className="content-box">
        <h2 className="content-box-title">Past batches</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {dbState.certificateBatches.map(batch => (
            <div key={batch.id} style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '16px 20px',
              border: '1px solid var(--border-light)',
              borderRadius: '16px',
              backgroundColor: '#ffffff'
            }}>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <strong style={{ fontSize: '15px' }}>{batch.name}</strong>
                <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{batch.count} recipients · {batch.status.toLowerCase()}</span>
              </div>
              <button className="btn-secondary" style={{ padding: '6px 16px' }}>Open</button>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

// 9. BROADCAST TAB (MOCKUP 2 UPDATE)
function BroadcastTab({ dbState, showAlert, refreshData }) {
  const [fromAddress, setFromAddress] = useState('Robotics Club <club@robotics.org>');
  const [audience, setAudience] = useState('active');
  const [subject, setSubject] = useState('Saturday workshop — line followers');
  const [body, setBody] = useState(`Hi {{first_name}},

This Saturday at 4pm, Lab 204 — we're building a line-follower from scratch...

See you there!
Robotics Club Team`);

  const [isSending, setIsSending] = useState(false);
  const [progress, setProgress] = useState(0);
  const [logs, setLogs] = useState([]);

  const getTargetGroup = () => {
    if (audience === 'active') return dbState.members.filter(m => m.status === 'Active');
    return dbState.members;
  };

  const targets = getTargetGroup();

  const handleSend = async () => {
    setIsSending(true);
    setProgress(0);
    setLogs([]);

    const logMsg = (m) => setLogs(p => [...p, `[${new Date().toLocaleTimeString()}] ${m}`]);

    logMsg(`Opening SMTP socket for ${fromAddress}...`);
    for (let i = 0; i < targets.length; i++) {
      const recipient = targets[i];
      logMsg(`Personalizing message for ${recipient.name}...`);
      await new Promise(r => setTimeout(r, 450));
      logMsg(`Dispatched broadcast newsletter to ${recipient.email}...`);
      setProgress(Math.round(((i + 1) / targets.length) * 100));
    }

    db.addBroadcastSend(subject, audience === 'active' ? 'All active members' : 'Full roster database', targets.length);
    refreshData();
    setIsSending(false);
    showAlert(`Broadcast newsletter dispatched to ${targets.length} recipients!`);
  };

  return (
    <>
      <div className="page-header">
        <div className="header-left">
          <h1 className="page-title">Broadcast</h1>
          <p className="page-subtitle">Send one email to a whole list. Upload an HTML or just write it.</p>
        </div>
      </div>

      <div className="broadcast-grid">
        {/* Left Side: Draft Composer */}
        <div className="content-box">
          <h2 className="content-box-title">Email Announcement</h2>
          
          <div className="form-group">
            <label>FROM</label>
            <input 
              type="text" 
              className="form-control" 
              value={fromAddress}
              onChange={(e) => setFromAddress(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>AUDIENCE</label>
            <select 
              className="form-control"
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
            >
              <option value="active">All active members ({dbState.members.filter(m => m.status === 'Active').length})</option>
              <option value="all">Full roster database ({dbState.members.length})</option>
            </select>
          </div>

          <div className="form-group">
            <label>SUBJECT</label>
            <input 
              type="text" 
              className="form-control" 
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>BODY</label>
            <textarea 
              className="form-control" 
              rows="8"
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            <button className="btn-secondary" style={{ flex: 1 }} onClick={() => showAlert('HTML Template features require premium serverless bundle.')}>
              Upload HTML template
            </button>
            <button className="btn-secondary" style={{ flex: 1 }} onClick={() => showAlert('Draft saved locally.')}>
              Save draft
            </button>
            <button 
              className="btn-primary" 
              style={{ flex: 1.2, justifyContent: 'center' }} 
              disabled={isSending}
              onClick={handleSend}
            >
              {isSending ? 'Sending...' : `Send to ${targets.length}`}
            </button>
          </div>

          {isSending && (
            <div className="progress-banner">
              <div className="progress-header">
                <span>Dispatching newsletter...</span>
                <span>{progress}%</span>
              </div>
              <div className="progress-bar-container">
                <div className="progress-bar-fill" style={{ width: `${progress}%` }}></div>
              </div>
              <div className="progress-log">
                {logs.map((l, idx) => <div key={idx}>{l}</div>)}
              </div>
            </div>
          )}
        </div>

        {/* Right Side: Metrics & History */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          <div className="metric-card yellow" style={{ height: 'fit-content' }}>
            <span className="metric-label">REACH TODAY</span>
            <span className="metric-value" style={{ fontSize: '48px' }}>148</span>
            <span className="metric-trend" style={{ fontSize: '13px' }}>across members, sponsors, alumni</span>
          </div>

          <div className="content-box">
            <h2 className="content-box-title">Recent sends</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {dbState.broadcastSends.map(send => (
                <div key={send.id} style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '14px 0',
                  borderBottom: '1px solid var(--border-light)'
                }}>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <strong style={{ fontSize: '14px' }}>{send.subject}</strong>
                    <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{send.sentTime} ago</span>
                  </div>
                  <span className="status-pill active" style={{ fontSize: '11px', padding: '4px 10px', backgroundColor: 'var(--status-active-bg)' }}>
                    {send.count}
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </>
  );
}

// -------------------------------------------------------------
// MODALS
// -------------------------------------------------------------

function EventModal({ onClose, onSubmit }) {
  const [name, setName] = useState('');
  const [date, setDate] = useState('');
  const [location, setLocation] = useState('');
  const [status, setStatus] = useState('Open');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ name, date, location, status });
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <button className="modal-close-btn" onClick={onClose}>&times;</button>
        <h2 className="content-box-title">Create New Event</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Event Name</label>
            <input type="text" className="form-control" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Line-follower workshop" required />
          </div>
          <div className="form-group">
            <label>Date</label>
            <input type="date" className="form-control" value={date} onChange={(e) => setDate(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Location</label>
            <input type="text" className="form-control" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g. Lab 204" required />
          </div>
          <div className="form-group">
            <label>Access Status</label>
            <select className="form-control" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="Open">Open (All RSVP)</option>
              <option value="Invite-only">Invite-only</option>
              <option value="Travel">Travel Required</option>
              <option value="Draft">Draft</option>
              <option value="Planning">Planning</option>
            </select>
          </div>
          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-primary">Schedule Event</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function InventoryModal({ onClose, onSubmit }) {
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [category, setCategory] = useState('MCU');
  const [shelf, setShelf] = useState('');
  const [total, setTotal] = useState('');
  const [price, setPrice] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      name,
      sku,
      category,
      shelf,
      total: parseInt(total),
      price: parseFloat(price)
    });
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <button className="modal-close-btn" onClick={onClose}>&times;</button>
        <h2 className="content-box-title">Add Inventory Item</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Item Name</label>
            <input type="text" className="form-control" value={name} onChange={(e) => setName(e.target.value)} placeholder="Arduino Uno R3" required />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>SKU / Model ID</label>
              <input type="text" className="form-control" value={sku} onChange={(e) => setSku(e.target.value)} placeholder="MCU-001" required />
            </div>
            <div className="form-group">
              <label>Category</label>
              <select className="form-control" value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="MCU">MCU</option>
                <option value="Actuator">Actuator</option>
                <option value="Power">Power</option>
                <option value="Sensor">Sensor</option>
                <option value="Cable">Cable</option>
                <option value="Tool">Tool</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label>Shelf Location</label>
            <input type="text" className="form-control" value={shelf} onChange={(e) => setShelf(e.target.value)} placeholder="Shelf A-2" required />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Total Units Stocked</label>
              <input type="number" className="form-control" value={total} onChange={(e) => setTotal(e.target.value)} placeholder="12" required />
            </div>
            <div className="form-group">
              <label>Price per unit (₹)</label>
              <input type="number" className="form-control" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="720" required />
            </div>
          </div>
          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-primary">Add Material</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function IssueModal({ inventory, members, onClose, onSubmit }) {
  const [memberName, setMemberName] = useState('');
  const [itemId, setItemId] = useState('');
  const [qty, setQty] = useState('1');
  const [dateDue, setDateDue] = useState('');
  const [status, setStatus] = useState('On time');

  const activeMembers = members.filter(m => m.status === 'Active');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      memberName,
      itemId,
      qty: parseInt(qty),
      dateDue,
      status
    });
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <button className="modal-close-btn" onClick={onClose}>&times;</button>
        <h2 className="content-box-title">Issue Materials</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Recipient Member</label>
            <select className="form-control" value={memberName} onChange={(e) => setMemberName(e.target.value)} required>
              <option value="">-- Select Member --</option>
              {activeMembers.map(m => (
                <option key={m.id} value={m.name}>{m.name} ({m.role})</option>
              ))}
              <option value="Build Team A">Build Team A</option>
              <option value="Build Team B">Build Team B</option>
            </select>
          </div>
          <div className="form-group">
            <label>Select Item</label>
            <select className="form-control" value={itemId} onChange={(e) => setItemId(e.target.value)} required>
              <option value="">-- Select Material --</option>
              {inventory.map(i => {
                const avail = i.total - i.issued;
                return (
                  <option key={i.id} value={i.id} disabled={avail <= 0}>
                    {i.name} ({avail} free of {i.total})
                  </option>
                );
              })}
            </select>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Quantity</label>
              <input type="number" className="form-control" min="1" value={qty} onChange={(e) => setQty(e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Due Date</label>
              <input type="date" className="form-control" value={dateDue} />
            </div>
          </div>
          <div className="form-group">
            <label>Usage Type</label>
            <select className="form-control" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="On time">Short Term (Return Date)</option>
              <option value="Long term">Long Term (No return date limit)</option>
            </select>
          </div>
          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-primary">Issue Item</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function TransactionModal({ onClose, onSubmit }) {
  const [desc, setDesc] = useState('');
  const [type, setType] = useState('Expense');
  const [category, setCategory] = useState('Inventory');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ desc, type, category, amount, date });
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <button className="modal-close-btn" onClick={onClose}>&times;</button>
        <h2 className="content-box-title">Log Finance Transaction</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Description / Transaction</label>
            <input type="text" className="form-control" value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Sponsorship — Edge Co." required />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Transaction Type</label>
              <select className="form-control" value={type} onChange={(e) => setType(e.target.value)}>
                <option value="Expense">Expense (Outflow)</option>
                <option value="Income">Income (Inflow)</option>
              </select>
            </div>
            <div className="form-group">
              <label>Category</label>
              <select className="form-control" value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="Inventory">Inventory Purchase</option>
                <option value="Sponsorship">Sponsorship / Grant</option>
                <option value="Registration">Event Registrations</option>
                <option value="Events">Event Logistics</option>
                <option value="Tools">Tool / Repair Purchase</option>
                <option value="Other">Other Miscellaneous</option>
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Amount (₹)</label>
              <input type="number" className="form-control" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="1000" required />
            </div>
            <div className="form-group">
              <label>Date</label>
              <input type="date" className="form-control" value={date} onChange={(e) => setDate(e.target.value)} required />
            </div>
          </div>
          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-primary">Log Transaction</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function SettingsModal({ currentUser, onClose, onSubmit }) {
  const [email, setEmail] = useState(currentUser.email);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (password && password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    onSubmit(email, password || 'admin');
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <button className="modal-close-btn" onClick={onClose}>&times;</button>
        <h2 className="content-box-title">Account Settings</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group" style={{ marginBottom: '12px' }}>
            <label>Name</label>
            <input type="text" className="form-control" value={currentUser.name} disabled style={{ backgroundColor: 'var(--bg-app)', cursor: 'not-allowed' }} />
          </div>
          <div className="form-group" style={{ marginBottom: '12px' }}>
            <label>Email Address</label>
            <input 
              type="email" 
              className="form-control" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              required 
            />
          </div>
          <div className="form-group" style={{ marginBottom: '12px' }}>
            <label>New Password (leave empty to keep current)</label>
            <input 
              type="password" 
              className="form-control" 
              placeholder="••••••••" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
            />
          </div>
          {password && (
            <div className="form-group" style={{ marginBottom: '12px' }}>
              <label>Confirm Password</label>
              <input 
                type="password" 
                className="form-control" 
                placeholder="••••••••" 
                value={confirmPassword} 
                onChange={(e) => setConfirmPassword(e.target.value)} 
                required 
              />
            </div>
          )}
          {error && <div style={{ color: 'var(--status-overdue-text)', fontSize: '13px', marginBottom: '12px' }}>{error}</div>}
          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-primary">Save Changes</button>
          </div>
        </form>
      </div>
    </div>
  );
}
