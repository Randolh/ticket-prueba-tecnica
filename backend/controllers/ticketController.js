const Ticket = require("../models/Ticket");

exports.getTickets = async (req, res) => {
  try {
    const { estado, prioridad } = req.query;
    let query = {};
    if (estado) query.estado = estado;
    if (prioridad) query.prioridad = prioridad;

    const tickets = await Ticket.find(query).sort({ fechaCreacion: -1 });
    res.json(tickets);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener tickets", error: error.message });
  }
};

exports.createTicket = async (req, res) => {
  try {
    const newTicket = new Ticket(req.body);
    const savedTicket = await newTicket.save();
    
    // Emitir evento mediante Socket.io
    if (req.io) {
      req.io.emit("ticketCreated", savedTicket);
    }

    res.status(201).json(savedTicket);
  } catch (error) {
    res.status(400).json({ message: "Error al crear ticket", error: error.message });
  }
};

exports.updateTicketStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { estado } = req.body;
    
    const updatedTicket = await Ticket.findByIdAndUpdate(
      id,
      { estado },
      { returnDocument: 'after' }
    );

    if (!updatedTicket) {
      return res.status(404).json({ message: "Ticket no encontrado" });
    }

    // Emitir evento de actualización
    if (req.io) {
      req.io.emit("ticketUpdated", updatedTicket);
    }

    res.json(updatedTicket);
  } catch (error) {
    res.status(400).json({ message: "Error al actualizar estado", error: error.message });
  }
};
