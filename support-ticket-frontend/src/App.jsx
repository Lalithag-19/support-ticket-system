import { useState, useEffect, useRef } from 'react';
import keycloak from './keycloak';
import axios from 'axios';

function App() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  
  const isInitialized = useRef(false); 

  const getHeaders = () => ({ headers: { Authorization: `Bearer ${keycloak.token}` } });

  const getRoles = () => {
    if (!keycloak.token) return [];
    try {
      const payload = JSON.parse(atob(keycloak.token.split('.')[1]));
      return payload.realm_access?.roles || [];
    } catch (e) { return []; }
  };

  useEffect(() => {
    if (isInitialized.current) return;
    isInitialized.current = true;

    keycloak.init({
      onLoad: 'check-sso',
      checkLoginIframe: false // Prevents local dev iframe bugs
    }).then(auth => {
      if (auth) {
        fetchTickets();
      } else {
        keycloak.login(); // Redirects to official Keycloak login page
      }
    }).catch(err => {
      console.error("Keycloak init failed", err);
      setLoading(false);
    });
  }, []);

  const fetchTickets = () => {
    axios.get('http://localhost:8081/api/tickets', getHeaders())
      .then(res => {
        setTickets(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to load tickets", err);
        setLoading(false);
      });
  };

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:8081/api/tickets', 
        { title, description, category: 'IT' }, getHeaders());
      setTickets([...tickets, res.data]);
      setTitle(''); setDescription('');
    } catch (err) { alert('Failed to create ticket'); }
  };

  const handleUpdateStatus = async (ticketId, newStatus) => {
    try {
      const res = await axios.put(`http://localhost:8081/api/tickets/${ticketId}/status`, 
        { status: newStatus }, getHeaders());
      setTickets(tickets.map(t => t.id === ticketId ? res.data : t));
    } catch (err) { alert('Failed to update status'); }
  };

  const handleLogout = () => {
    keycloak.logout();
  };

  // --- STYLES ---
  const styles = {
    container: { maxWidth: '980px', width: '100%', margin: '0 auto', padding: '36px 28px 56px', boxSizing: 'border-box', color: 'var(--text)' },
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '24px', marginBottom: '30px', paddingBottom: '24px', borderBottom: '1px solid var(--border)' },
    card: { background: 'var(--surface)', borderRadius: '10px', padding: '24px', marginBottom: '18px', boxShadow: 'var(--shadow)', border: '1px solid var(--border)' },
    input: { width: '100%', padding: '13px 14px', marginBottom: '14px', border: '1px solid #cbd6d7', borderRadius: '6px', fontSize: '15px', boxSizing: 'border-box', fontFamily: 'inherit', color: 'var(--text-h)', background: '#fff' },
    btnPrimary: { background: 'var(--accent)', color: 'white', border: 'none', padding: '11px 18px', borderRadius: '6px', cursor: 'pointer', fontWeight: '700', fontSize: '14px' },
    btnDanger: { background: 'var(--danger-bg)', color: 'var(--danger)', border: '1px solid #efc6c1', padding: '9px 15px', borderRadius: '6px', cursor: 'pointer', fontWeight: '700' },
    btnSuccess: { background: 'var(--accent)', color: 'white', border: 'none', padding: '9px 15px', borderRadius: '6px', cursor: 'pointer', fontWeight: '700', marginRight: '8px' },
    badge: { padding: '5px 10px', borderRadius: '5px', fontSize: '11px', fontWeight: 'bold', letterSpacing: '0.6px', textTransform: 'uppercase' }
  };

  const getStatusColor = (status) => {
    if (status === 'APPROVED') return { background: '#dcfce7', color: '#166534' };
    if (status === 'REJECTED') return { background: 'var(--danger-bg)', color: '#963b39' };
    return { background: 'var(--warning-bg)', color: 'var(--warning-text)' };
  };

  if (loading) return <div style={{textAlign: 'center', marginTop: '50px'}}>Loading...</div>;

  const roles = getRoles();
  const isEmployee = roles.includes('EMPLOYEE');
  const isITStaff = roles.includes('IT_STAFF') || roles.includes('ADMIN_STAFF');
  const username = keycloak.tokenParsed?.preferred_username || 'User';

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h1 style={{ margin: 0, fontSize: '30px', color: 'var(--text-h)' }}>Support Ticket System</h1>
          <p style={{ margin: '5px 0 0 0', color: '#64748b', fontSize: '14px' }}>
            Welcome, <strong>{username}</strong> <span style={{color: '#94a3b8'}}>•</span> {roles.filter(r => r !== 'default-roles-support-ticket' && r !== 'offline_access' && r !== 'uma_authorization').join(', ')}
          </p>
        </div>
        <button onClick={handleLogout} style={styles.btnDanger}>Logout</button>
      </div>

      {isEmployee && (
        <div className="ticket-card" style={styles.card}>
          <h3 style={{ marginTop: 0, color: '#1e293b' }}>Create New Ticket</h3>
          <form onSubmit={handleCreateTicket}>
            <input type="text" placeholder="What is the issue? (Title)" value={title} onChange={e => setTitle(e.target.value)} required style={styles.input} />
            <textarea placeholder="Describe the problem in detail..." value={description} onChange={e => setDescription(e.target.value)} required rows="3" style={{...styles.input, resize: 'vertical'}} />
            <button type="submit" style={styles.btnPrimary}>Submit Ticket</button>
          </form>
        </div>
      )}

      <h2 style={{ fontSize: '18px', color: '#1e293b', marginBottom: '20px' }}>
        {isITStaff ? 'All Support Tickets' : 'My Tickets'}
      </h2>
      
      {tickets.length === 0 ? (
        <p style={{ color: '#64748b', textAlign: 'center', padding: '40px' }}>No tickets found.</p>
      ) : (
        tickets.map(ticket => (
          <div key={ticket.id} className="ticket-card" style={styles.card}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '15px' }}>
              <h3 style={{ margin: 0, fontSize: '18px', color: '#0f172a' }}>{ticket.title}</h3>
              <span style={{ ...styles.badge, ...getStatusColor(ticket.status) }}>{ticket.status}</span>
            </div>
            
            <p style={{ color: '#475569', lineHeight: '1.5', marginBottom: '15px' }}>{ticket.description}</p>
            
            <div className="ticket-meta" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '18px', borderTop: '1px solid var(--border)', paddingTop: '15px' }}>
              <small style={{ color: '#94a3b8', fontSize: '13px' }}>
                Category: <strong style={{color: '#64748b'}}>{ticket.category}</strong> 
                {isITStaff && ticket.requestedBy && (
                  <> • Requested by: <strong style={{color: '#2563eb'}}>{ticket.requestedBy}</strong></>
                )}
              </small>

              {isITStaff && ticket.status === 'PENDING' && (
                <div>
                  <button onClick={() => handleUpdateStatus(ticket.id, 'APPROVED')} style={styles.btnSuccess}>Approve</button>
                  <button onClick={() => handleUpdateStatus(ticket.id, 'REJECTED')} style={styles.btnDanger}>Reject</button>
                </div>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
}

export default App;