import React, { useEffect, useState } from 'react';
import { getTickets, updateTicketStatus } from '../services/api';

function Dashboard({ socket }) {
  const [tickets, setTickets] = useState([]);
  const [filterEstado, setFilterEstado] = useState('');
  const [filterPrioridad, setFilterPrioridad] = useState('');
  const [loading, setLoading] = useState(true);
  const [expandedTicketId, setExpandedTicketId] = useState(null);

  const toggleExpand = (id) => {
    setExpandedTicketId(expandedTicketId === id ? null : id);
  };

  const fetchTickets = async () => {
    try {
      setLoading(true);
      const data = await getTickets(filterEstado, filterPrioridad);
      setTickets(data);
    } catch (error) {
      console.error('Error fetching tickets:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterEstado, filterPrioridad]);

  useEffect(() => {
    if (!socket) return;

    // Escuchar eventos en tiempo real
    const handleTicketCreated = (newTicket) => {
      // Si cumple los filtros actuales, lo agregamos arriba
      const matchEstado = filterEstado ? newTicket.estado === filterEstado : true;
      const matchPrioridad = filterPrioridad ? newTicket.prioridad === filterPrioridad : true;
      
      if (matchEstado && matchPrioridad) {
        setTickets((prevTickets) => [newTicket, ...prevTickets]);
      }
    };

    const handleTicketUpdated = (updatedTicket) => {
      setTickets((prevTickets) => {
        // Verificar si después de la actualización aún cumple con los filtros
        const matchEstado = filterEstado ? updatedTicket.estado === filterEstado : true;
        const matchPrioridad = filterPrioridad ? updatedTicket.prioridad === filterPrioridad : true;

        if (!matchEstado || !matchPrioridad) {
          // Si ya no cumple los filtros, removerlo de la lista
          return prevTickets.filter((t) => t._id !== updatedTicket._id);
        }

        // Actualizarlo en la lista si cumple
        const exists = prevTickets.find(t => t._id === updatedTicket._id);
        if (exists) {
          return prevTickets.map((t) => (t._id === updatedTicket._id ? updatedTicket : t));
        } else {
          // Si antes no cumplía y ahora sí, y no estaba en la lista, lo agregamos
          // En un sistema real esto podría requerir re-ordenar la lista completa
          return [updatedTicket, ...prevTickets].sort((a, b) => new Date(b.fechaCreacion) - new Date(a.fechaCreacion));
        }
      });
    };

    socket.on('ticketCreated', handleTicketCreated);
    socket.on('ticketUpdated', handleTicketUpdated);

    return () => {
      socket.off('ticketCreated', handleTicketCreated);
      socket.off('ticketUpdated', handleTicketUpdated);
    };
  }, [socket, filterEstado, filterPrioridad]);

  const handleStatusChange = async (id, newStatus) => {
    try {
      // Optimistic Update o esperar respuesta (aquí esperamos por Socket.io, pero también podemos actualizar localmente)
      await updateTicketStatus(id, newStatus);
      // No modificamos estado local directo, Socket.io enviará el ticketUpdated
    } catch (error) {
      console.error('Error al actualizar estado:', error);
      alert('Hubo un error al actualizar el estado del ticket.');
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="card dashboard-container">
      <h2>Panel de Administración</h2>
      
      <div className="filters">
        <select 
          value={filterEstado} 
          onChange={(e) => setFilterEstado(e.target.value)}
        >
          <option value="">Todos los Estados</option>
          <option value="pendiente">Pendiente</option>
          <option value="en proceso">En Proceso</option>
          <option value="resuelto">Resuelto</option>
        </select>

        <select 
          value={filterPrioridad} 
          onChange={(e) => setFilterPrioridad(e.target.value)}
        >
          <option value="">Todas las Prioridades</option>
          <option value="baja">Baja</option>
          <option value="media">Media</option>
          <option value="alta">Alta</option>
        </select>
      </div>

      <div className="table-responsive">
        {loading ? (
          <p>Cargando tickets...</p>
        ) : tickets.length === 0 ? (
          <p>No se encontraron tickets.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Solicitante</th>
                <th>Dpto. / Problema</th>
                <th>Prioridad</th>
                <th>Fecha</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {tickets.map((ticket) => (
                <React.Fragment key={ticket._id}>
                  <tr>
                    <td>{ticket.nombreSolicitante}</td>
                    <td>
                      <strong>{ticket.departamento}</strong>
                      <br />
                      <small>{ticket.tipoProblema}</small>
                      <br />
                      <button 
                        onClick={() => toggleExpand(ticket._id)}
                        style={{ background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', padding: 0, marginTop: '4px', fontSize: '0.85rem', textDecoration: 'underline' }}
                      >
                        {expandedTicketId === ticket._id ? 'Ocultar mensaje' : 'Ver mensaje'}
                      </button>
                    </td>
                    <td>
                      <span className={`badge badge-${ticket.prioridad}`}>
                        {ticket.prioridad}
                      </span>
                    </td>
                    <td>{formatDate(ticket.fechaCreacion)}</td>
                    <td>
                      <select
                        className="status-select"
                        value={ticket.estado}
                        onChange={(e) => handleStatusChange(ticket._id, e.target.value)}
                      >
                        <option value="pendiente">Pendiente</option>
                        <option value="en proceso">En Proceso</option>
                        <option value="resuelto">Resuelto</option>
                      </select>
                    </td>
                  </tr>
                  {expandedTicketId === ticket._id && (
                    <tr style={{ backgroundColor: '#f8fafc' }}>
                      <td colSpan="5" style={{ padding: '1rem' }}>
                        <strong>Descripción del problema:</strong>
                        <p style={{ marginTop: '0.5rem', whiteSpace: 'pre-wrap', color: 'var(--secondary-color)' }}>
                          {ticket.descripcionProblema}
                        </p>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
