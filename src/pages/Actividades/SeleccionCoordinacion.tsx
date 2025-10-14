import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import HeaderPaciente from '../../components/HeaderPacientes';
import { useGlobalPaciente } from '../../context/PacienteContext';
import './SeleccionCoordinacion.css';

const SeleccionCoordinacion: React.FC = () => {
  const { nombre } = useGlobalPaciente();
  const navigate = useNavigate();

  useEffect(() => {
    document.title = 'Grafomotor IA | Coordinación Motriz';
    // Redirigir directamente a la pizarra de líneas horizontales
    navigate('/coordinacion-motriz/nivel1/lineas_horizontales');
  }, [navigate]);

  return (
    <div className="seleccion-coordinacion-wrapper">
      <HeaderPaciente nombre_paciente={nombre!} />
      <main className="seleccion-coordinacion-content">
        <div className="seleccion-coordinacion-header">
          <h1>Coordinación Motriz</h1>
          <p>Desarrolla la fluidez, precisión y consistencia en el movimiento</p>
        </div>
        <div className="loading-message">
          <p>Cargando pizarra...</p>
        </div>
      </main>
    </div>
  );
};

export default SeleccionCoordinacion;