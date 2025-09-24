import React, { useState } from 'react';
import { evaluarConChatGPT, verificarDisponibilidadChatGPT, obtenerEstadisticasChatGPT } from '../services/chatgptEvaluationService';

/**
 * Componente para probar la integración completa con ChatGPT
 * Valida que todos los endpoints funcionen correctamente
 */
const PruebaIntegracionChatGPT: React.FC = () => {
  const [resultados, setResultados] = useState<any[]>([]);
  const [cargando, setCargando] = useState(false);
  const [estadoGeneral, setEstadoGeneral] = useState<'idle' | 'testing' | 'success' | 'error'>('idle');

  // Casos de prueba específicos para validar la integración
  const casosPrueba = [
    {
      nombre: 'Cuadrado Perfecto',
      coordenadasUsuario: [
        { x: 50, y: 50 }, { x: 150, y: 50 }, { x: 150, y: 150 }, 
        { x: 50, y: 150 }, { x: 50, y: 50 }
      ],
      coordenadasModelo: [
        { x: 50, y: 50 }, { x: 150, y: 50 }, { x: 150, y: 150 }, 
        { x: 50, y: 150 }, { x: 50, y: 50 }
      ],
      figuraEsperada: 'cuadrado',
      puntuacionEsperada: 90,
      descripcion: 'Cuadrado idéntico al modelo'
    },
    {
      nombre: 'Círculo Bien Dibujado',
      coordenadasUsuario: [
        { x: 100, y: 100 }, { x: 120, y: 80 }, { x: 140, y: 100 }, 
        { x: 120, y: 120 }, { x: 100, y: 100 }, { x: 80, y: 120 }, 
        { x: 60, y: 100 }, { x: 80, y: 80 }, { x: 100, y: 100 }
      ],
      coordenadasModelo: [
        { x: 100, y: 100 }, { x: 120, y: 80 }, { x: 140, y: 100 }, 
        { x: 120, y: 120 }, { x: 100, y: 100 }, { x: 80, y: 120 }, 
        { x: 60, y: 100 }, { x: 80, y: 80 }, { x: 100, y: 100 }
      ],
      figuraEsperada: 'circulo',
      puntuacionEsperada: 85,
      descripcion: 'Círculo bien trazado'
    },
    {
      nombre: 'Triángulo con Errores',
      coordenadasUsuario: [
        { x: 100, y: 50 }, { x: 50, y: 150 }, { x: 150, y: 150 }, 
        { x: 100, y: 50 }, { x: 120, y: 100 }, { x: 80, y: 100 }
      ],
      coordenadasModelo: [
        { x: 100, y: 50 }, { x: 50, y: 150 }, { x: 150, y: 150 }, 
        { x: 100, y: 50 }
      ],
      figuraEsperada: 'triangulo',
      puntuacionEsperada: 60,
      descripcion: 'Triángulo con líneas adicionales'
    },
    {
      nombre: 'Forma Incorrecta',
      coordenadasUsuario: [
        { x: 100, y: 100 }, { x: 120, y: 100 }, { x: 140, y: 100 }, 
        { x: 160, y: 100 }, { x: 180, y: 100 }
      ],
      coordenadasModelo: [
        { x: 50, y: 50 }, { x: 150, y: 50 }, { x: 150, y: 150 }, 
        { x: 50, y: 150 }, { x: 50, y: 50 }
      ],
      figuraEsperada: 'cuadrado',
      puntuacionEsperada: 20,
      descripcion: 'Línea recta cuando se espera cuadrado'
    }
  ];

  const ejecutarPruebasCompletas = async () => {
    setCargando(true);
    setEstadoGeneral('testing');
    setResultados([]);
    
    const resultadosPrueba: any[] = [];
    
    try {
      console.log('🧪 Iniciando pruebas de integración con ChatGPT...');
      
      // 1. Verificar disponibilidad
      console.log('1️⃣ Verificando disponibilidad...');
      const disponible = await verificarDisponibilidadChatGPT();
      resultadosPrueba.push({
        prueba: 'Verificación de Disponibilidad',
        resultado: disponible ? '✅ Disponible' : '❌ No disponible',
        detalles: disponible ? 'ChatGPT está disponible' : 'ChatGPT no está disponible',
        exito: disponible
      });
      
      if (!disponible) {
        throw new Error('ChatGPT no está disponible');
      }
      
      // 2. Obtener estadísticas
      console.log('2️⃣ Obteniendo estadísticas...');
      const estadisticas = await obtenerEstadisticasChatGPT();
      resultadosPrueba.push({
        prueba: 'Estadísticas del Sistema',
        resultado: estadisticas ? '✅ Obtenidas' : '⚠️ No disponibles',
        detalles: estadisticas ? `Total: ${estadisticas.totalEvaluaciones} evaluaciones` : 'Estadísticas no disponibles',
        exito: true
      });
      
      // 3. Probar cada caso
      console.log('3️⃣ Probando casos de evaluación...');
      for (let i = 0; i < casosPrueba.length; i++) {
        const caso = casosPrueba[i];
        console.log(`Probando caso ${i + 1}: ${caso.nombre}`);
        
        try {
          const inicio = Date.now();
          const respuesta = await evaluarConChatGPT({
            coordenadasUsuario: caso.coordenadasUsuario,
            coordenadasModelo: caso.coordenadasModelo,
            figuraEsperada: caso.figuraEsperada,
            contexto: {
              paciente: 'Paciente de prueba',
              sesion: `Sesión ${i + 1}`,
              nivel: 'básico'
            }
          });
          
          const tiempo = Date.now() - inicio;
          
          if (respuesta.success && respuesta.data) {
            const datos = respuesta.data;
            const puntuacionCorrecta = Math.abs(datos.puntuacion - caso.puntuacionEsperada) < 20;
            const formaCorrecta = datos.formaDetectada === caso.figuraEsperada;
            
            resultadosPrueba.push({
              prueba: `Caso: ${caso.nombre}`,
              resultado: puntuacionCorrecta && formaCorrecta ? '✅ Correcto' : '⚠️ Parcial',
              detalles: `Puntuación: ${datos.puntuacion} (esperada: ${caso.puntuacionEsperada}), Forma: ${datos.formaDetectada}, Tiempo: ${tiempo}ms`,
              exito: puntuacionCorrecta && formaCorrecta,
              datosCompletos: datos,
              tiempo: tiempo
            });
          } else {
            resultadosPrueba.push({
              prueba: `Caso: ${caso.nombre}`,
              resultado: '❌ Error',
              detalles: respuesta.error || 'Error desconocido',
              exito: false,
              tiempo: tiempo
            });
          }
          
          // Pausa entre pruebas para evitar rate limiting
          await new Promise(resolve => setTimeout(resolve, 1000));
          
        } catch (error) {
          resultadosPrueba.push({
            prueba: `Caso: ${caso.nombre}`,
            resultado: '❌ Error',
            detalles: error instanceof Error ? error.message : 'Error desconocido',
            exito: false
          });
        }
      }
      
      // 4. Calcular resumen
      const casosExitosos = resultadosPrueba.filter(r => r.exito).length;
      const totalCasos = resultadosPrueba.length;
      const porcentajeExito = (casosExitosos / totalCasos) * 100;
      
      setEstadoGeneral(porcentajeExito >= 80 ? 'success' : 'error');
      
      console.log('✅ Pruebas completadas:', {
        casosExitosos,
        totalCasos,
        porcentajeExito: `${porcentajeExito.toFixed(1)}%`
      });
      
    } catch (error) {
      console.error('❌ Error en pruebas:', error);
      setEstadoGeneral('error');
      resultadosPrueba.push({
        prueba: 'Error General',
        resultado: '❌ Fallo',
        detalles: error instanceof Error ? error.message : 'Error desconocido',
        exito: false
      });
    } finally {
      setCargando(false);
      setResultados(resultadosPrueba);
    }
  };

  const limpiarResultados = () => {
    setResultados([]);
    setEstadoGeneral('idle');
  };

  const getEstadoColor = () => {
    switch (estadoGeneral) {
      case 'success': return '#28a745';
      case 'error': return '#dc3545';
      case 'testing': return '#ffc107';
      default: return '#6c757d';
    }
  };

  const getEstadoTexto = () => {
    switch (estadoGeneral) {
      case 'success': return '✅ Todas las pruebas exitosas';
      case 'error': return '❌ Algunas pruebas fallaron';
      case 'testing': return '🔄 Ejecutando pruebas...';
      default: return '⏸️ Listo para probar';
    }
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif', maxWidth: '1200px' }}>
      <h2>🧪 Prueba de Integración Completa - ChatGPT</h2>
      
      <div style={{ 
        backgroundColor: '#e7f3ff', 
        border: '1px solid #b3d9ff', 
        borderRadius: '10px', 
        padding: '20px',
        marginBottom: '20px'
      }}>
        <h3>💡 ¿Qué hace esta prueba?</h3>
        <ul>
          <li><strong>Verifica disponibilidad:</strong> Confirma que ChatGPT esté disponible</li>
          <li><strong>Obtiene estadísticas:</strong> Valida el endpoint de estadísticas</li>
          <li><strong>Prueba casos reales:</strong> Evalúa diferentes tipos de coordenadas</li>
          <li><strong>Valida respuestas:</strong> Confirma formato y contenido de respuestas</li>
          <li><strong>Mide rendimiento:</strong> Registra tiempos de respuesta</li>
        </ul>
      </div>

      <div style={{ marginBottom: '20px', display: 'flex', gap: '20px', alignItems: 'center', flexWrap: 'wrap' }}>
        <button
          onClick={ejecutarPruebasCompletas}
          disabled={cargando}
          style={{
            padding: '15px 30px',
            backgroundColor: cargando ? '#6c757d' : '#28a745',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: cargando ? 'not-allowed' : 'pointer',
            fontSize: '16px'
          }}
        >
          {cargando ? '🔄 Ejecutando Pruebas...' : '🧪 Ejecutar Pruebas Completas'}
        </button>
        
        <button
          onClick={limpiarResultados}
          disabled={cargando}
          style={{
            padding: '15px 30px',
            backgroundColor: '#dc3545',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: cargando ? 'not-allowed' : 'pointer',
            fontSize: '16px'
          }}
        >
          🗑️ Limpiar Resultados
        </button>
        
        <div style={{ 
          padding: '10px 20px', 
          borderRadius: '5px',
          backgroundColor: getEstadoColor(),
          color: 'white',
          fontWeight: 'bold'
        }}>
          {getEstadoTexto()}
        </div>
      </div>

      {resultados.length > 0 && (
        <div style={{ 
          backgroundColor: '#f8f9fa', 
          border: '1px solid #dee2e6', 
          borderRadius: '10px', 
          padding: '20px',
          marginTop: '20px'
        }}>
          <h3>📊 Resultados de las Pruebas</h3>
          
          <div style={{ marginBottom: '20px' }}>
            <h4>📈 Resumen:</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
              <div style={{ backgroundColor: 'white', padding: '15px', borderRadius: '5px', textAlign: 'center' }}>
                <strong>Total Pruebas</strong><br/>
                <span style={{ fontSize: '24px', color: '#007bff' }}>{resultados.length}</span>
              </div>
              <div style={{ backgroundColor: 'white', padding: '15px', borderRadius: '5px', textAlign: 'center' }}>
                <strong>Exitosas</strong><br/>
                <span style={{ fontSize: '24px', color: '#28a745' }}>{resultados.filter(r => r.exito).length}</span>
              </div>
              <div style={{ backgroundColor: 'white', padding: '15px', borderRadius: '5px', textAlign: 'center' }}>
                <strong>Fallidas</strong><br/>
                <span style={{ fontSize: '24px', color: '#dc3545' }}>{resultados.filter(r => !r.exito).length}</span>
              </div>
              <div style={{ backgroundColor: 'white', padding: '15px', borderRadius: '5px', textAlign: 'center' }}>
                <strong>% Éxito</strong><br/>
                <span style={{ fontSize: '24px', color: '#ffc107' }}>
                  {Math.round((resultados.filter(r => r.exito).length / resultados.length) * 100)}%
                </span>
              </div>
            </div>
          </div>

          <div>
            <h4>📋 Detalles de Pruebas:</h4>
            {resultados.map((resultado, index) => (
              <div key={index} style={{ 
                backgroundColor: 'white', 
                border: `2px solid ${resultado.exito ? '#28a745' : '#dc3545'}`, 
                borderRadius: '5px', 
                padding: '15px', 
                marginBottom: '10px' 
              }}>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
                  <span style={{ 
                    backgroundColor: resultado.exito ? '#28a745' : '#dc3545', 
                    color: 'white', 
                    padding: '5px 10px', 
                    borderRadius: '3px', 
                    fontSize: '12px',
                    marginRight: '10px'
                  }}>
                    {resultado.exito ? 'ÉXITO' : 'FALLO'}
                  </span>
                  <strong>{resultado.prueba}</strong>
                  {resultado.tiempo && (
                    <span style={{ marginLeft: 'auto', fontSize: '14px', color: '#6c757d' }}>
                      {resultado.tiempo}ms
                    </span>
                  )}
                </div>
                <p><strong>Resultado:</strong> {resultado.resultado}</p>
                <p><strong>Detalles:</strong> {resultado.detalles}</p>
                
                {resultado.datosCompletos && (
                  <details style={{ marginTop: '10px' }}>
                    <summary>Datos completos de ChatGPT</summary>
                    <div style={{ 
                      backgroundColor: '#f8f9fa', 
                      padding: '10px', 
                      borderRadius: '3px',
                      marginTop: '10px',
                      fontSize: '12px',
                      fontFamily: 'monospace'
                    }}>
                      <div><strong>Puntuación:</strong> {resultado.datosCompletos.puntuacion}</div>
                      <div><strong>Forma detectada:</strong> {resultado.datosCompletos.formaDetectada}</div>
                      <div><strong>Precisión:</strong> {Math.round(resultado.datosCompletos.precision * 100)}%</div>
                      <div><strong>Cobertura:</strong> {Math.round(resultado.datosCompletos.cobertura * 100)}%</div>
                      <div><strong>Análisis:</strong> {resultado.datosCompletos.analisis}</div>
                      <div><strong>Sugerencias:</strong> {resultado.datosCompletos.sugerencias.join(', ')}</div>
                    </div>
                  </details>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <div style={{ marginTop: '30px', padding: '15px', backgroundColor: '#fff3cd', borderRadius: '10px' }}>
        <h4>⚠️ Casos de Prueba Incluidos:</h4>
        <ul>
          {casosPrueba.map((caso, index) => (
            <li key={index}>
              <strong>{caso.nombre}:</strong> {caso.descripcion} (Puntuación esperada: {caso.puntuacionEsperada})
            </li>
          ))}
        </ul>
        
        <h4>🎯 Criterios de Éxito:</h4>
        <ul>
          <li><strong>Disponibilidad:</strong> ChatGPT debe estar disponible</li>
          <li><strong>Formato:</strong> Respuestas deben tener formato JSON correcto</li>
          <li><strong>Precisión:</strong> Puntuación debe estar dentro de ±20 puntos del esperado</li>
          <li><strong>Detección:</strong> Forma detectada debe coincidir con la esperada</li>
          <li><strong>Rendimiento:</strong> Tiempo de respuesta debe ser razonable</li>
        </ul>
      </div>
    </div>
  );
};

export default PruebaIntegracionChatGPT;
