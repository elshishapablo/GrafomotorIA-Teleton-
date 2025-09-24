import React, { useState } from 'react';

/**
 * Componente de prueba para verificar la integración con ChatGPT
 * Permite probar la evaluación comprensiva sin hacer ejercicios completos
 */
const PruebaChatGPT: React.FC = () => {
  const [resultado, setResultado] = useState<any>(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Coordenadas de ejemplo para probar
  const coordenadasEjemplo = {
    cuadrado: {
      usuario: [
        { x: 100, y: 100 }, { x: 200, y: 100 }, { x: 200, y: 200 }, 
        { x: 100, y: 200 }, { x: 100, y: 100 }
      ],
      modelo: [
        { x: 50, y: 50 }, { x: 150, y: 50 }, { x: 150, y: 150 }, 
        { x: 50, y: 150 }, { x: 50, y: 50 }
      ]
    },
    circulo: {
      usuario: [
        { x: 150, y: 100 }, { x: 180, y: 120 }, { x: 200, y: 150 },
        { x: 180, y: 180 }, { x: 150, y: 200 }, { x: 120, y: 180 },
        { x: 100, y: 150 }, { x: 120, y: 120 }, { x: 150, y: 100 }
      ],
      modelo: [
        { x: 100, y: 100 }, { x: 120, y: 120 }, { x: 140, y: 140 },
        { x: 120, y: 160 }, { x: 100, y: 180 }, { x: 80, y: 160 },
        { x: 60, y: 140 }, { x: 80, y: 120 }, { x: 100, y: 100 }
      ]
    }
  };

  const probarEvaluacion = async (figura: string) => {
    setCargando(true);
    setError(null);
    setResultado(null);

    try {
      const coords = coordenadasEjemplo[figura as keyof typeof coordenadasEjemplo];
      
      const respuesta = await fetch('/api/evaluaciones/crearevaluaciones', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          fecha: new Date().toISOString(),
          tipo_escala: 'Escala_de_motricidad_fina',
          coordenadasUsuario: coords.usuario,
          coordenadasModelo: coords.modelo,
          figuraEsperada: figura,
          usarChatGPT: true,
          contexto: {
            paciente: 'Paciente de prueba',
            sesion: 'Sesión de prueba',
            nivel: 'básico'
          },
          id_paciente: 'ID_PACIENTE_PRUEBA',
          id_ejercicio: 'ID_EJERCICIO_PRUEBA'
        })
      });

      if (respuesta.ok) {
        const evaluacion = await respuesta.json();
        setResultado(evaluacion);
        console.log('✅ Evaluación exitosa:', evaluacion);
      } else {
        const errorData = await respuesta.json();
        setError(`Error ${respuesta.status}: ${errorData.error || 'Error desconocido'}`);
        console.error('❌ Error en evaluación:', errorData);
      }
    } catch (err) {
      setError(`Error de conexión: ${err}`);
      console.error('❌ Error de conexión:', err);
    } finally {
      setCargando(false);
    }
  };

  const verificarStatus = async () => {
    try {
      const respuesta = await fetch('/api/evaluaciones/chatgpt/status', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (respuesta.ok) {
        const status = await respuesta.json();
        console.log('✅ Status ChatGPT:', status);
        alert(`ChatGPT está ${status.disponible ? 'disponible' : 'no disponible'}`);
      } else {
        alert('Error al verificar status de ChatGPT');
      }
    } catch (err) {
      alert(`Error de conexión: ${err}`);
    }
  };

  return (
    <div style={{
      padding: '20px',
      maxWidth: '800px',
      margin: '0 auto',
      fontFamily: 'Arial, sans-serif'
    }}>
      <h2 style={{ color: '#28a745', textAlign: 'center' }}>
        🤖 Prueba de Integración ChatGPT
      </h2>
      
      <div style={{
        backgroundColor: '#f8f9fa',
        border: '1px solid #dee2e6',
        borderRadius: '10px',
        padding: '20px',
        marginBottom: '20px'
      }}>
        <h3>🎯 Funcionalidades de Prueba:</h3>
        <ul>
          <li>✅ Evaluación comprensiva con ChatGPT</li>
          <li>✅ Mínimo 2 estrellas si hay esfuerzo</li>
          <li>✅ Análisis motivacional para niños</li>
          <li>✅ Fallback al sistema tradicional</li>
        </ul>
      </div>

      <div style={{
        display: 'flex',
        gap: '10px',
        marginBottom: '20px',
        flexWrap: 'wrap'
      }}>
        <button
          onClick={() => probarEvaluacion('cuadrado')}
          disabled={cargando}
          style={{
            padding: '10px 20px',
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: cargando ? 'not-allowed' : 'pointer',
            opacity: cargando ? 0.6 : 1
          }}
        >
          🔲 Probar Cuadrado
        </button>
        
        <button
          onClick={() => probarEvaluacion('circulo')}
          disabled={cargando}
          style={{
            padding: '10px 20px',
            backgroundColor: '#28a745',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: cargando ? 'not-allowed' : 'pointer',
            opacity: cargando ? 0.6 : 1
          }}
        >
          ⭕ Probar Círculo
        </button>
        
        <button
          onClick={verificarStatus}
          style={{
            padding: '10px 20px',
            backgroundColor: '#17a2b8',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer'
          }}
        >
          🔍 Verificar Status
        </button>
      </div>

      {cargando && (
        <div style={{
          textAlign: 'center',
          padding: '20px',
          backgroundColor: '#e7f3ff',
          borderRadius: '10px',
          marginBottom: '20px'
        }}>
          <div style={{ fontSize: '18px', color: '#004085' }}>
            🤖 Evaluando con ChatGPT...
          </div>
          <div style={{ fontSize: '14px', color: '#6c757d', marginTop: '10px' }}>
            Esto puede tomar unos segundos
          </div>
        </div>
      )}

      {error && (
        <div style={{
          backgroundColor: '#f8d7da',
          border: '1px solid #f5c6cb',
          borderRadius: '10px',
          padding: '15px',
          marginBottom: '20px',
          color: '#721c24'
        }}>
          <h4>❌ Error:</h4>
          <p>{error}</p>
        </div>
      )}

      {resultado && (
        <div style={{
          backgroundColor: '#d4edda',
          border: '1px solid #c3e6cb',
          borderRadius: '10px',
          padding: '20px',
          marginBottom: '20px'
        }}>
          <h3 style={{ color: '#155724', marginTop: 0 }}>
            ✅ Evaluación Exitosa
          </h3>
          
          <div style={{ marginBottom: '15px' }}>
            <strong>Puntuación:</strong> {resultado.puntaje || resultado.resultado?.puntuacion_chatgpt} puntos
          </div>
          
          <div style={{ marginBottom: '15px' }}>
            <strong>Análisis:</strong>
            <div style={{
              backgroundColor: 'white',
              padding: '10px',
              borderRadius: '5px',
              marginTop: '5px',
              fontStyle: 'italic'
            }}>
              {resultado.resultado?.analisis_chatgpt || 'Análisis no disponible'}
            </div>
          </div>
          
          <div style={{ marginBottom: '15px' }}>
            <strong>Forma detectada:</strong> {resultado.resultado?.forma_detectada || 'No detectada'}
          </div>
          
          <div style={{ marginBottom: '15px' }}>
            <strong>Precisión:</strong> {Math.round((resultado.resultado?.precision || 0) * 100)}%
          </div>
          
          <div style={{ marginBottom: '15px' }}>
            <strong>Cobertura:</strong> {Math.round((resultado.resultado?.cobertura || 0) * 100)}%
          </div>
          
          {resultado.resultado?.sugerencias_chatgpt && (
            <div>
              <strong>Sugerencias:</strong>
              <ul style={{ marginTop: '5px' }}>
                {resultado.resultado.sugerencias_chatgpt.map((sugerencia: string, index: number) => (
                  <li key={index}>{sugerencia}</li>
                ))}
              </ul>
            </div>
          )}
          
          <details style={{ marginTop: '15px' }}>
            <summary style={{ cursor: 'pointer', fontWeight: 'bold' }}>
              📋 Ver datos completos
            </summary>
            <pre style={{
              backgroundColor: 'white',
              padding: '10px',
              borderRadius: '5px',
              overflow: 'auto',
              fontSize: '12px',
              marginTop: '10px'
            }}>
              {JSON.stringify(resultado, null, 2)}
            </pre>
          </details>
        </div>
      )}

      <div style={{
        backgroundColor: '#fff3cd',
        border: '1px solid #ffeaa7',
        borderRadius: '10px',
        padding: '15px',
        marginTop: '20px'
      }}>
        <h4 style={{ color: '#856404', marginTop: 0 }}>
          💡 Notas importantes:
        </h4>
        <ul style={{ color: '#856404', marginBottom: 0 }}>
          <li>Esta es una prueba de integración con ChatGPT</li>
          <li>Los datos de ejemplo son coordenadas predefinidas</li>
          <li>En producción, se usarán las coordenadas reales del usuario</li>
          <li>El sistema tiene fallback al algoritmo tradicional si ChatGPT falla</li>
        </ul>
      </div>
    </div>
  );
};

export default PruebaChatGPT;
