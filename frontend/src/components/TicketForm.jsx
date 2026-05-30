import React, { useState } from 'react';
import { createTicket } from '../services/api';

const initialFormState = {
  nombreSolicitante: '',
  departamento: '',
  tipoProblema: '',
  descripcionProblema: '',
  prioridad: 'media',
};

function TicketForm() {
  const [formData, setFormData] = useState(initialFormState);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Validaciones básicas
    if (!formData.nombreSolicitante.trim() || !formData.departamento.trim() || 
        !formData.tipoProblema.trim() || !formData.descripcionProblema.trim()) {
      setError('Por favor completa todos los campos requeridos.');
      return;
    }

    // Prevención de envíos duplicados usando estado de carga
    if (isSubmitting) return;

    setIsSubmitting(true);

    try {
      await createTicket(formData);
      setSuccess('Ticket creado exitosamente.');
      setFormData(initialFormState);
      
      // Limpiar mensaje de éxito después de 3 segundos
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.message || 'Error al enviar el ticket.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="card ticket-form-container">
      <h2>Nuevo Ticket</h2>
      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="nombreSolicitante">Nombre del Solicitante *</label>
          <input
            type="text"
            id="nombreSolicitante"
            name="nombreSolicitante"
            className="form-control"
            value={formData.nombreSolicitante}
            onChange={handleChange}
            required
            disabled={isSubmitting}
          />
        </div>

        <div className="form-group">
          <label htmlFor="departamento">Departamento *</label>
          <input
            type="text"
            id="departamento"
            name="departamento"
            className="form-control"
            value={formData.departamento}
            onChange={handleChange}
            required
            disabled={isSubmitting}
          />
        </div>

        <div className="form-group">
          <label htmlFor="tipoProblema">Tipo de Problema *</label>
          <input
            type="text"
            id="tipoProblema"
            name="tipoProblema"
            className="form-control"
            value={formData.tipoProblema}
            onChange={handleChange}
            required
            disabled={isSubmitting}
          />
        </div>

        <div className="form-group">
          <label htmlFor="prioridad">Prioridad</label>
          <select
            id="prioridad"
            name="prioridad"
            className="form-control"
            value={formData.prioridad}
            onChange={handleChange}
            disabled={isSubmitting}
          >
            <option value="baja">Baja</option>
            <option value="media">Media</option>
            <option value="alta">Alta</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="descripcionProblema">Descripción del Problema *</label>
          <textarea
            id="descripcionProblema"
            name="descripcionProblema"
            className="form-control"
            value={formData.descripcionProblema}
            onChange={handleChange}
            required
            disabled={isSubmitting}
          />
        </div>

        <button 
          type="submit" 
          className="btn btn-primary" 
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Enviando...' : 'Crear Ticket'}
        </button>
      </form>
    </div>
  );
}

export default TicketForm;
