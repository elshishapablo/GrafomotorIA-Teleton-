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
  }, []);

  const niveles = [
    {
      numero: 1,
      titulo: 'Nivel Básico',
      descripcion: 'Ejercicios fundamentales de coordinación',
      ejercicios: ['Líneas Horizontales'],
      color: '#A0BF3A' // Verde Lima del manual de marca
    },
    {
      numero: 2,
      titulo: 'Nivel Intermedio',
      descripcion: 'Patrones de coordinación más complejos',
      ejercicios: ['Líneas Verticales', 'Líneas Diagonales'],
      color: '#E9C243' // Amarillo Dorado del manual de marca
    },
    {
      numero: 3,
      titulo: 'Nivel Avanzado',
      descripcion: 'Coordinación motriz especializada',
      ejercicios: ['Líneas Horizontales', 'Líneas Verticales', 'Líneas Diagonales'],
      color: '#D33741' // Rojo del manual de marca
    }
  ];

  const handleNivelClick = (nivel: number) => {
    const ejercicios = [
      ['lineas_horizontales'],
      ['lineas_verticales', 'lineas_diagonales'],
      ['lineas_horizontales', 'lineas_verticales', 'lineas_diagonales']
    ];
    
    const primerEjercicio = ejercicios[nivel - 1][0];
    navigate(`/coordinacion-motriz/nivel${nivel}/${primerEjercicio}`);
  };

  return (
    <div className="seleccion-coordinacion-wrapper">
      <HeaderPaciente nombre_paciente={nombre!} />
      
      <main className="seleccion-coordinacion-content">
        <div className="seleccion-coordinacion-header">
          <h1>Coordinación Motriz</h1>
          <p>Desarrolla la fluidez, precisión y consistencia en el movimiento</p>
        </div>

        <div className="niveles-grid">
          {niveles.map((nivel) => (
            <div 
              key={nivel.numero}
              className="nivel-card"
              onClick={() => handleNivelClick(nivel.numero)}
              style={{ borderColor: nivel.color }}
            >
              <div className="nivel-header">
                <h2 style={{ color: nivel.color }}>{nivel.titulo}</h2>
                <span className="nivel-numero">{nivel.numero}</span>
              </div>
              
              <p className="nivel-descripcion">{nivel.descripcion}</p>
              
              <div className="ejercicios-lista">
                <h4>Ejercicios incluidos:</h4>
                <ul>
                  {nivel.ejercicios.map((ejercicio, index) => (
                    <li key={index}>{ejercicio}</li>
                  ))}
                </ul>
              </div>
              
              <button 
                className="nivel-btn"
                style={{ backgroundColor: nivel.color }}
              >
                Comenzar Nivel {nivel.numero}
              </button>
            </div>
          ))}
        </div>

      </main>
    </div>
  );
};

export default SeleccionCoordinacion;
