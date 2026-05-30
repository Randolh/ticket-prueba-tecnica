import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import io from 'socket.io-client';
import TicketForm from './components/TicketForm';
import Dashboard from './components/Dashboard';

// En producción el puerto y host es el mismo (servido por express), en dev apuntamos al 3000
const SOCKET_URL = window.location.hostname === 'localhost' && window.location.port !== '3000' 
  ? 'http://localhost:3000' 
  : '';

function App() {
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    // Inicializar conexión Socket.io
    const newSocket = io(SOCKET_URL);
    setSocket(newSocket);

    return () => newSocket.close();
  }, []);

  return (
    <Router>
      <div className="app-container">
        <header>
          <h1>Sistema de Soporte Interno</h1>
          <nav style={{ marginTop: '1rem' }}>
            <Link to="/" style={{ marginRight: '1rem', color: 'var(--primary-color)', textDecoration: 'none', fontWeight: '500' }}>Crear Ticket</Link>
            <Link to="/admin" style={{ color: 'var(--primary-color)', textDecoration: 'none', fontWeight: '500' }}>Panel de Administración</Link>
          </nav>
        </header>
        <main className="content-wrapper" style={{ display: 'block' }}>
          <Routes>
            <Route path="/" element={<TicketForm />} />
            <Route path="/admin" element={<Dashboard socket={socket} />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
