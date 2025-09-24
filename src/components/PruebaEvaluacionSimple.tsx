import React, { useState } from 'react';
import { evaluarTrazadoAmigableSimple, evaluarTrazadoMedicoSimple } from '../utils/evaluacionSimple';

/**
 * Componente para probar la evaluación simple
 */
const PruebaEvaluacionSimple: React.FC = () => {
  const [resultado, setResultado] = useState<any>(null);

  // Coordenadas de ejemplo más realistas
  const coordenadasEjemplo = {
    cuadrado: [
      { x: 100, y: 100 }, { x: 150, y: 100 }, { x: 200, y: 100 }, 
      { x: 200, y: 150 }, { x: 200, y: 200 }, { x: 150, y: 200 },
      { x: 100, y: 200 }, { x: 100, y: 150 }, { x: 100, y: 100 }
    ],
    circulo: [
      { x: 150, y: 100 }, { x: 170, y: 110 }, { x: 190, y: 130 },
      { x: 200, y: 150 }, { x: 190, y: 170 }, { x: 170, y: 190 },
      { x: 150, y: 200 }, { x: 130, y: 190 }, { x: 110, y: 170 },
      { x: 100, y: 150 }, { x: 110, y: 130 }, { x: 130, y: 110 },
      { x: 150, y: 100 }
    ],
    triangulo: [
      { x: 150, y: 100 }, { x: 200, y: 200 }, { x: 100, y: 200 },
      { x: 150, y: 100 }
    ],
    modelo: [
      { x: 50, y: 50 }, { x: 100, y: 50 }, { x: 100, y: 100 }, 
      { x: 50, y: 100 }, { x: 50, y: 50 }
    ]
  };

  const probarEvaluacion = (figura: string) => {
    const usuario = coordenadasEjemplo[figura as keyof typeof coordenadasEjemplo];
    const modelo = coordenadasEjemplo.modelo;
    
    const puntuacionAmigable = evaluarTrazadoAmigableSimple(usuario, modelo, figura);
    const puntuacionMedica = evaluarTrazadoMedicoSimple(usuario, modelo, figura);
    
    setResultado({
      figura,
      puntuacionAmigable,
      puntuacionMedica,
      estrellasAmigable: Math.ceil(puntuacionAmigable / 20),
      estrellasMedica: Math.ceil(puntuacionMedica / 20)
    });
  };

  const calcularEstrellas = (puntuacion: number): number => {
    if (puntuacion >= 90) return 5;
    if (puntuacion >= 80) return 4;
    if (puntuacion >= 70) return 3;
    if (puntuacion >= 60) return 2;
    if (puntuacion >= 40) return 1;
    return 0;
  };

  return (
    <div style={{ 
      padding: '20px', 
      maxWidth: '800px', 
      margin: '0 auto',
      fontFamily: 'Arial, sans-serif'
    }}>
      <h2 style={{ color: '#28a745', textAlign: 'center' }}>
        🧪 Prueba de Evaluación Simple
      </h2>
      
      <div style={{
        backgroundColor: '#f8f9fa',
        border: '1px solid #dee2e6',
        borderRadius: '10px',
        padding: '15px',
        marginBottom: '20px'
      }}>
        <h3>🎯 Características de la Nueva Evaluación:</h3>
        <ul>
          <li>✅ <strong>Simple y efectiva</strong> - Solo 3 métricas principales</li>
          <li>✅ <strong>Comprensiva</strong> - Mínimo 2 estrellas si hay esfuerzo</li>
          <li>✅ <strong>Proximidad</strong> - Qué tan cerca está del modelo (40%)</li>
          <li>✅ <strong>Continuidad</strong> - Qué tan fluido es el trazo (30%)</li>
          <li>✅ <strong>Forma básica</strong> - Si tiene la forma correcta (30%)</li>
        </ul>
      </div>
      
      <div style={{ marginBottom: '20px' }}>
        <button 
          onClick={() => probarEvaluacion('cuadrado')} 
          style={{ 
            marginRight: '10px', 
            padding: '10px 20px',
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer'
          }}
        >
          🔲 Probar Cuadrado
        </button>
        <button 
          onClick={() => probarEvaluacion('circulo')}
          style={{ 
            marginRight: '10px', 
            padding: '10px 20px',
            backgroundColor: '#28a745',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer'
          }}
        >
          ⭕ Probar Círculo
        </button>
        <button 
          onClick={() => probarEvaluacion('triangulo')}
          style={{ 
            padding: '10px 20px',
            backgroundColor: '#ffc107',
            color: 'black',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer'
          }}
        >
          🔺 Probar Triángulo
        </button>
      </div>

      {resultado && (
        <div style={{ 
          backgroundColor: '#d4edda', 
          padding: '20px', 
          borderRadius: '10px',
          border: '1px solid #c3e6cb'
        }}>
          <h3 style={{ color: '#155724', marginTop: 0 }}>
            📊 Resultado para {resultado.figura}:
          </h3>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div>
              <h4 style={{ color: '#155724' }}>👶 Evaluación Amigable (para niños)</h4>
              <p><strong>Puntuación:</strong> {resultado.puntuacionAmigable} puntos</p>
              <p><strong>Estrellas:</strong> {resultado.estrellasAmigable} ⭐</p>
              <div style={{ fontSize: '24px', marginTop: '10px' }}>
                {'⭐'.repeat(calcularEstrellas(resultado.puntuacionAmigable))}
              </div>
            </div>
            
            <div>
              <h4 style={{ color: '#155724' }}>👩‍⚕️ Evaluación Médica (para terapeutas)</h4>
              <p><strong>Puntuación:</strong> {resultado.puntuacionMedica} puntos</p>
              <p><strong>Estrellas:</strong> {resultado.estrellasMedica} ⭐</p>
              <div style={{ fontSize: '24px', marginTop: '10px' }}>
                {'⭐'.repeat(calcularEstrellas(resultado.puntuacionMedica))}
              </div>
            </div>
          </div>
          
          <div style={{
            marginTop: '15px',
            padding: '10px',
            backgroundColor: 'white',
            borderRadius: '5px',
            border: '1px solid #c3e6cb'
          }}>
            <strong>💡 Interpretación:</strong>
            <ul style={{ margin: '5px 0 0 20px' }}>
              <li>Si hay esfuerzo (más de 5 puntos), mínimo 2 estrellas</li>
              <li>La evaluación médica es 10% más estricta</li>
              <li>Se considera proximidad, continuidad y forma básica</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};

export default PruebaEvaluacionSimple;
