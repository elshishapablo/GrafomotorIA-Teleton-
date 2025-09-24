import React, { useState } from 'react';
import { evaluarTrazadoAmigable, evaluarTrazadoMedico } from '../utils/evaluacionMejorada';
import { convertirPuntuacionAEstrellas } from '../utils/evaluacionSimple';

/**
 * Componente para probar la evaluación mejorada
 */
const PruebaEvaluacionMejorada: React.FC = () => {
  const [resultado, setResultado] = useState<any>(null);

  // Coordenadas de ejemplo
  const coordenadasEjemplo = {
    cuadrado: [
      { x: 100, y: 100 }, { x: 200, y: 100 }, { x: 200, y: 200 }, 
      { x: 100, y: 200 }, { x: 100, y: 100 }
    ],
    circulo: [
      { x: 150, y: 100 }, { x: 180, y: 120 }, { x: 200, y: 150 },
      { x: 180, y: 180 }, { x: 150, y: 200 }, { x: 120, y: 180 },
      { x: 100, y: 150 }, { x: 120, y: 120 }, { x: 150, y: 100 }
    ],
    modelo: [
      { x: 50, y: 50 }, { x: 150, y: 50 }, { x: 150, y: 150 }, 
      { x: 50, y: 150 }, { x: 50, y: 50 }
    ]
  };

  const probarEvaluacion = (figura: string) => {
    const usuario = coordenadasEjemplo[figura as keyof typeof coordenadasEjemplo];
    const modelo = coordenadasEjemplo.modelo;
    
    const puntuacionAmigable = evaluarTrazadoAmigable(usuario, modelo, figura);
    const puntuacionMedica = evaluarTrazadoMedico(usuario, modelo, figura);
    
    setResultado({
      figura,
      puntuacionAmigable,
      puntuacionMedica,
      estrellasAmigable: convertirPuntuacionAEstrellas(puntuacionAmigable),
      estrellasMedica: convertirPuntuacionAEstrellas(puntuacionMedica)
    });
  };

  return (
    <div style={{ padding: '20px', maxWidth: '600px', margin: '0 auto' }}>
      <h2>🧪 Prueba de Evaluación Mejorada</h2>
      
      <div style={{ marginBottom: '20px' }}>
        <button onClick={() => probarEvaluacion('cuadrado')} style={{ marginRight: '10px' }}>
          Probar Cuadrado
        </button>
        <button onClick={() => probarEvaluacion('circulo')}>
          Probar Círculo
        </button>
      </div>

      {resultado && (
        <div style={{ 
          backgroundColor: '#f8f9fa', 
          padding: '15px', 
          borderRadius: '10px',
          border: '1px solid #dee2e6'
        }}>
          <h3>Resultado para {resultado.figura}:</h3>
          <p><strong>Puntuación Amigable:</strong> {resultado.puntuacionAmigable} puntos ({resultado.estrellasAmigable} estrellas)</p>
          <p><strong>Puntuación Médica:</strong> {resultado.puntuacionMedica} puntos ({resultado.estrellasMedica} estrellas)</p>
          
          <div style={{ marginTop: '10px' }}>
            <strong>Estrellas Amigable:</strong> {'⭐'.repeat(resultado.estrellasAmigable)}
          </div>
          <div>
            <strong>Estrellas Médica:</strong> {'⭐'.repeat(resultado.estrellasMedica)}
          </div>
        </div>
      )}
    </div>
  );
};

export default PruebaEvaluacionMejorada;
