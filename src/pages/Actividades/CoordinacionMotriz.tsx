import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import DoblePizarra from '../../components/DoblePizarra';
import { modelosCoordinacion } from '../../components/coordenadasModelos';
import Stars from '../../components/Stars';
import MenuEjercicio from '../../components/MenuEjercicio';
import EvaluacionIA from '../../components/EvaluacionIA';
import ResumenIA from '../../components/ResumenIA';
import IconoIA from '../../components/IconoIA';
import { evaluarCoordinacionMotriz } from '../../utils/evaluacionSimple';
import { ModalActualizacion } from '../../components/ModalActualizacion';
import AnalisisChatGPT from '../../components/AnalisisChatGPT';
import { useGlobalPaciente } from '../../context/PacienteContext';
import { crearEvaluacionEscala } from '../../services/evaluacionEscalaService';
import type { EvaluacionEscala } from '../../models/EvaluacionEscala';
import './CopiaFigura.css'; // Reutilizar el CSS de CopiaFigura

const nombresBonitos: Record<string, string> = {
  lineas_horizontales: 'Líneas Horizontales',
  lineas_verticales: 'Líneas Verticales',
  lineas_diagonales: 'Líneas Diagonales',
  curvas_suaves: 'Curvas Suaves',
  zigzag: 'Zigzag',
  espiral_simple: 'Espiral Simple',
  laberinto_basico: 'Laberinto Básico',
  figuras_geometricas: 'Figuras Geométricas',
  patrones_complejos: 'Patrones Complejos'
};

const CoordinacionMotriz: React.FC = () => {
  const { id } = useGlobalPaciente();
  const { nivel, ejercicio } = useParams();
  const navigate = useNavigate();
  const modelo = modelosCoordinacion[ejercicio || ''];

  const [coords, setCoords] = useState<{ x: number; y: number }[]>([]);
  const [modeloTransformado, setModeloTransformado] = useState<{ x: number; y: number }[]>([]);
  const [puntuacion, setPuntuacion] = useState<number | null>(null);
  const [grosorLinea, setGrosorLinea] = useState(4);
  const [precisiones, setPrecisiones] = useState<number[]>([]);
  const [resetKey, setResetKey] = useState(0);
  const [posicionFigura, setPosicionFigura] = useState<'izquierda' | 'derecha'>('izquierda');
  const [mostrarEvaluacionIA, setMostrarEvaluacionIA] = useState(false);
  const [, setPuntuacionIA] = useState<number | null>(null);
  const [mostrarResumenIA, setMostrarResumenIA] = useState(false);
  const [puntuacionesUsuario, setPuntuacionesUsuario] = useState<number[]>([]);
  const [analisisChatGPT, setAnalisisChatGPT] = useState<any>(null);
  const [mostrarModalActualizacion, setMostrarModalActualizacion] = useState(false);

  const ejerciciosNivel: Record<number, string[]> = {
    1: ['lineas_horizontales'],
    2: ['lineas_verticales', 'lineas_diagonales'],
    3: ['lineas_horizontales', 'lineas_verticales', 'lineas_diagonales'],
  };

  const nivelNumero = Number((nivel || '').replace(/[^\d]/g, ''));
  const ejercicios = ejerciciosNivel[nivelNumero] || [];
  const actualIndex = ejercicios.indexOf(ejercicio || '');

  useEffect(() => {
    if (!modelo || modelo.length === 0) {
      alert('❌ Modelo no encontrado');
    }
  }, [modelo]);

  // Función para manejo inteligente del cambio de posición
  const manejarCambioPosicionFigura = (nuevaPosicion: 'izquierda' | 'derecha') => {
    console.log('🔄 CoordinacionMotriz - Cambio de posición:', {
      posicionActual: posicionFigura,
      nuevaPosicion: nuevaPosicion
    });
    
    if (nuevaPosicion === 'derecha') {
      console.log('🚀 CoordinacionMotriz - Mostrando modal de mantenimiento');
      setMostrarModalActualizacion(true);
      return;
    }
    
    setPosicionFigura(nuevaPosicion);
    setResetKey(prev => prev + 1);
  };

  // Función para filtrar coordenadas del área de dibujo correcta
  const filtrarCoordenadasAreaDibujo = (coords: { x: number; y: number }[], posicion: 'izquierda' | 'derecha') => {
    const pizarraWidth = window.innerWidth / 2;
    
    return coords.filter(coord => {
      if (posicion === 'izquierda') {
        return coord.x > pizarraWidth;
      } else {
        return coord.x < pizarraWidth;
      }
    });
  };

  // Función para escalar coordenadas del usuario
  const escalarCoordenadasUsuario = (coords: { x: number; y: number }[]) => {
    if (coords.length === 0 || modeloTransformado.length === 0) return [];
    
    const pizarraWidth = window.innerWidth / 2;
    const areaDibujoUsuario = posicionFigura === 'izquierda' ? 'derecha' : 'izquierda';
    const offsetX = areaDibujoUsuario === 'derecha' ? -pizarraWidth : pizarraWidth;
    
    return coords.map(coord => ({
      x: coord.x + offsetX,
      y: coord.y
    }));
  };

  // Función async separada para evaluar coordenadas
  const evaluarCoordenadas = async () => {
    if (coords.length > 20 && modeloTransformado.length > 0) {
      const coordsFiltradas = filtrarCoordenadasAreaDibujo(coords, posicionFigura);
      const coordsEscaladas = escalarCoordenadasUsuario(coordsFiltradas);
      
      if (coordsEscaladas.length > 10) {
        await calcularPrecision(coordsEscaladas, modeloTransformado);
      } else {
        setPuntuacion(null);
      }
    } else {
      setPuntuacion(null);
    }
  };

  useEffect(() => {
    evaluarCoordenadas();
  }, [coords, modeloTransformado, posicionFigura]);

  const calcularPrecision = async (
    usuario: { x: number; y: number }[],
    modelo: { x: number; y: number }[]
  ) => {
    try {
      const puntuacionLocal = evaluarCoordinacionMotriz(usuario, modelo, ejercicio);
      const puntuacionMedica = evaluarCoordinacionMotriz(usuario, modelo, ejercicio);
      
      setPuntuacion(puntuacionLocal);
      setPrecisiones(prev => [...prev, puntuacionMedica]);
      setPuntuacionesUsuario(prev => [...prev, puntuacionLocal]);
      
      const analisisCompleto = {
        puntuacion: puntuacionLocal,
        analisis: `Evaluación local para ${ejercicio}`,
        formaDetectada: ejercicio,
        precision: puntuacionMedica / 100,
        cobertura: puntuacionLocal / 100,
        sugerencias: ['Continúa practicando la coordinación'],
        errores: [],
        fortalezas: ['Buen intento de coordinación']
      };
      
      setAnalisisChatGPT(analisisCompleto);
    } catch (error) {
      console.error('❌ Error en evaluación CoordinacionMotriz:', error);
      setPuntuacion(null);
    }
  };

  const guardarCoordenadas = async () => {
    if (!ejercicio || !nivel || puntuacion === null) return;

    try {
      const formateado = coords.map(p => `[${Math.round(p.x)}, ${Math.round(p.y)}]`).join(',\n');
      const contenido = `[\n${formateado}\n]`;
      const jsonData = JSON.parse(contenido);

      const puntuacionMedica = precisiones[precisiones.length - 1] || 0;

      const datos: EvaluacionEscala = {
        fecha: new Date().toISOString().split("T")[0],
        tipo_escala: "coordinacion motriz",
        resultado: jsonData,
        puntaje: puntuacionMedica,
        id_paciente: Number(id),
        id_ejercicio: actualIndex + 1 + (nivelNumero - 1) * 3
      };

      console.log('Enviando datos de CoordinacionMotriz:', datos);

      const resultado = await crearEvaluacionEscala(datos);
      console.log("✅ Evaluación MÉDICA creada:", datos);
      console.log(resultado ? "✅ Coordenadas guardadas" : "❌ Error al guardar");
    } catch (e) {
      console.error("❌ Error en POST:", e);
    }
  };

  const siguienteEjercicio = async () => {
    await guardarCoordenadas();
    const siguiente = ejercicios[actualIndex + 1];
    if (siguiente) {
      setCoords([]);
      setPuntuacion(null);
      setResetKey(prev => prev + 1);
      navigate(`/coordinacion-motriz/nivel${nivelNumero}/${siguiente}`);
    } else {
      setMostrarResumenIA(true);
    }
  };

  const promedioUsuario = Math.round(
    puntuacionesUsuario.reduce((a, b) => a + b, 0) / (puntuacionesUsuario.length || 1)
  );

  const anterior = ejercicios[actualIndex - 1];
  const siguiente = ejercicios[actualIndex + 1];

  const getColorClass = (puntaje: number | null) => {
    if (puntaje === null) return '';
    if (puntaje >= 80) return 'verde';
    if (puntaje >= 60) return 'amarillo';
    return 'rojo';
  };

  const getMensaje = (puntaje: number | null) => {
    if (puntaje === null) return '';
    if (puntaje >= 80) return '¡Excelente coordinación!';
    if (puntaje >= 60) return '¡Muy buena coordinación!';
    return '¡Sigue practicando!';
  };

  const manejarEvaluarConIA = () => {
    if (coords.length > 20 && modeloTransformado.length > 0) {
      setMostrarEvaluacionIA(true);
    }
  };

  const manejarAceptarEvaluacionIA = (estrellasIA: number) => {
    setPuntuacionIA(estrellasIA);
    const nuevaPuntuacion = Math.round((estrellasIA / 5) * 100);
    setPuntuacion(nuevaPuntuacion);
  };
  

  return (
    <div className="figura-wrapper">
      <MenuEjercicio
        onReiniciar={() => {
          setCoords([]);
          setPuntuacion(null);
          setGrosorLinea(4);
          setResetKey(prev => prev + 1);
        }}
        onVolverSeleccion={() => navigate('/coordinacion')}
        onCambiarAncho={(valor) => setGrosorLinea(valor)}
        onCambiarPosicionFigura={manejarCambioPosicionFigura}
        posicionFigura={posicionFigura}
        mostrarOpcionPosicion={true}
      />

      <div className="selector-nivel">
        {anterior && (
          <button onClick={() => navigate(`/coordinacion-motriz/nivel${nivelNumero}/${anterior}`)}>
            ← {nombresBonitos[anterior] || anterior}
          </button>
        )}
        <span className="actual">{nombresBonitos[ejercicio || ''] || ejercicio}</span>
        {siguiente && (
          <button onClick={siguienteEjercicio}>
            {nombresBonitos[siguiente] || siguiente} →
          </button>
        )}
      </div>

      <DoblePizarra
        key={resetKey}
        onFinishDraw={setCoords}
        coordsModelo={modelo}
        onModeloTransformado={(coords) => {
          console.log('🔍 CoordinacionMotriz - Recibiendo modelo transformado:', coords.length, 'puntos');
          setModeloTransformado(coords);
        }}
        background="#fff"
        color="black"
        lineWidth={grosorLinea}
        colorModelo="#aaaaaa"
        grosorModelo={10}
        rellenarModelo={false}
        cerrarTrazo={false}
        posicionFigura={posicionFigura}
        cambiarPosicionFigura={manejarCambioPosicionFigura}
      />

      {/* Botón Siguiente arriba a la derecha */}
      {coords.length > 20 && (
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
      )}
      
      {/* Botón de evaluación IA abajo a la derecha */}
      {coords.length > 20 && (
        <button 
          onClick={manejarEvaluarConIA}
          style={{
            position: 'fixed',
            bottom: '20px',
            right: '20px',
            background: '#dc2626',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            padding: '8px 12px',
            fontSize: '12px',
            fontWeight: 'bold',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            zIndex: 1000,
            boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
            width: 'auto',
            height: 'auto',
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = '#b91c1c';
            e.currentTarget.style.transform = 'scale(1.05)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = '#dc2626';
            e.currentTarget.style.transform = 'scale(1)';
          }}
        >
          <IconoIA size={24} className="compacto" />
          IA
        </button>
      )}
      
      {puntuacion !== null && (
        <div className={`resultado-box ${getColorClass(puntuacion)}`}>
          <Stars porcentaje={puntuacion} />
          <div className="resultado-mensaje">{getMensaje(puntuacion)}</div>
        </div>
      )}

      {analisisChatGPT && (
        <AnalisisChatGPT
          puntuacion={analisisChatGPT.puntuacion}
          analisis={analisisChatGPT.analisis}
          formaDetectada={analisisChatGPT.formaDetectada}
          precision={analisisChatGPT.precision}
          cobertura={analisisChatGPT.cobertura}
          sugerencias={analisisChatGPT.sugerencias}
          errores={analisisChatGPT.errores}
          fortalezas={analisisChatGPT.fortalezas}
        />
      )}

      {/* Evaluación IA */}
      {mostrarEvaluacionIA && modeloTransformado.length > 0 && (
        <EvaluacionIA
          coordenadasModelo={modeloTransformado}
          coordenadasPaciente={escalarCoordenadasUsuario(filtrarCoordenadasAreaDibujo(coords, posicionFigura))}
          figuraObjetivo={nombresBonitos[ejercicio || ''] || ejercicio || 'Ejercicio'}
          puntuacionOriginal={puntuacion ? Math.round((puntuacion / 100) * 5) : 1}
          onClose={() => setMostrarEvaluacionIA(false)}
          onAceptarEvaluacion={manejarAceptarEvaluacionIA}
        />
      )}

      {/* Resumen IA */}
      {mostrarResumenIA && (
        <ResumenIA
          tipoEjercicio="Coordinación Motriz"
          nivel={nivelNumero}
          precisiones={puntuacionesUsuario}
          promedioPrecision={promedioUsuario}
          ejerciciosCompletados={puntuacionesUsuario.length}
          onClose={() => {
            setMostrarResumenIA(false);
            navigate('/coordinacion');
          }}
        />
      )}

      {/* Modal de actualización futura */}
      <ModalActualizacion
        isOpen={mostrarModalActualizacion}
        onClose={() => {
          console.log('❌ Cerrando modal');
          setMostrarModalActualizacion(false);
        }}
        titulo="Área de Dibujo a la Izquierda"
        mensaje="La funcionalidad de evaluación cuando el área de dibujo está a la izquierda será implementada en las siguientes actualizaciones del sistema."
      />

    </div>
  );
};

export default CoordinacionMotriz;
