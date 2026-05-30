const mongoose = require("mongoose");

const ticketSchema = new mongoose.Schema({
  nombreSolicitante: { type: String, required: true, trim: true },
  departamento: { type: String, required: true, trim: true },
  tipoProblema: { type: String, required: true, trim: true },
  descripcionProblema: { type: String, required: true },
  prioridad: { type: String, enum: ["baja", "media", "alta"], default: "media", required: true },
  estado: { type: String, enum: ["pendiente", "en proceso", "resuelto"], default: "pendiente", required: true },
  fechaCreacion: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Ticket", ticketSchema);
