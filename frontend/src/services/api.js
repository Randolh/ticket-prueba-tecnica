const API_URL = '/api/tickets';

export const getTickets = async (estado, prioridad) => {
  const params = new URLSearchParams();
  if (estado) params.append('estado', estado);
  if (prioridad) params.append('prioridad', prioridad);
  
  const url = `${API_URL}${params.toString() ? `?${params.toString()}` : ''}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error('Error al obtener los tickets');
  return response.json();
};

export const createTicket = async (ticketData) => {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(ticketData),
  });
  if (!response.ok) throw new Error('Error al crear el ticket');
  return response.json();
};

export const updateTicketStatus = async (id, estado) => {
  const response = await fetch(`${API_URL}/${id}/status`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ estado }),
  });
  if (!response.ok) throw new Error('Error al actualizar el estado del ticket');
  return response.json();
};
