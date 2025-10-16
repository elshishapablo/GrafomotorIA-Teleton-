import React from 'react';
import { useNavigate } from 'react-router-dom';
//import { useParams, useNavigate } from 'react-router-dom';
//import { useGlobalPaciente } from '../../context/PacienteContext';
import ColumnaFiguras from '../../components/ColumnaFiguras';
import './CopiaFigura.css'; // Reutilizar el CSS de CopiaFigura

// Importar las figuras
import circulo from '../../assets/figuras/circulo.png';
import cuadrado from '../../assets/figuras/cuadrado.png';
import triangulo from '../../assets/figuras/triangulo.png';
import nube from '../../assets/figuras/nube.png';

const PercepcionVisual: React.FC = () => {
  //const { id } = useGlobalPaciente();
  //const { nivel, ejercicio } = useParams();
  //const navigate = useNavigate();

  //const nivelNumero = Number((nivel || '').replace(/[^\d]/g, ''));
  //const ejercicios = ejerciciosNivel[nivelNumero] || [];
  //const actualIndex = ejercicios.indexOf(ejercicio || '');

  const navigate = useNavigate();

  // Función para ir al siguiente ejercicio o finalizar
  const siguienteEjercicio = async () => {
    alert('Bieeennn');
  };

  const irAlHome = () => {
    navigate('/actividades');
  }

  return (
    <div style={{display: 'flex', justifyContent: 'center', backgroundColor: '#ffffffff', minHeight: '100vh'}}>

        {/* Botón Siguiente arriba a la derecha */}
        <button 
          className="home-btn" 
          onClick={irAlHome}
          style={{
            position: 'fixed',
            top: '20px',
            left: '20px',
            zIndex: 1000
          }}
        >
          Volver al home
        </button>

        {/* Columna de imagenes */}
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '50px', height: '100%', paddingTop: '10px' }}>
            <ColumnaFiguras images={[circulo, cuadrado, triangulo, circulo]} size={120} />
            <ColumnaFiguras images={[circulo, cuadrado, triangulo, circulo, nube]} size={80} />
            <ColumnaFiguras images={[circulo, cuadrado, triangulo, circulo, nube]} size={80} />
            <ColumnaFiguras images={[circulo, cuadrado, triangulo, circulo, nube]} size={80} />
            <ColumnaFiguras images={[circulo, cuadrado, triangulo, circulo, nube]} size={80} />
            <ColumnaFiguras images={[circulo, cuadrado, triangulo, circulo, nube, nube, cuadrado]} size={40} />
            <ColumnaFiguras images={[circulo, cuadrado, triangulo, circulo, nube, nube, cuadrado, circulo]} size={30} />
        </div>

        {/* Botón Siguiente arriba a la derecha */}
        <button 
          className="guardar-btn" 
          onClick={siguienteEjercicio}
          style={{
            position: 'fixed',
            top: '20px',
            right: '20px',
            zIndex: 1000
          }}
        >
          Siguiente
        </button>

    </div>
  );
};

export default PercepcionVisual;