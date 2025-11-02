import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import DoblePizarra from '../../components/DoblePizarra';
import { getModeloVMIMulti, getInfoVMI, VMI_EJERCICIOS_1 } from '../../components/vmiModelos';
import type { Punto } from '../../components/vmiModelos';
import { evaluarTrazadoAmigableSimple, evaluarTrazadoMedicoSimple } from '../../utils/evaluacionSimple';
import type { EvaluacionEscala } from '../../models/EvaluacionEscala';
import { crearEvaluacionEscala } from '../../services/evaluacionEscalaService';
import { useGlobalPaciente } from '../../context/PacienteContext';
import MenuEjercicio from '../../components/MenuEjercicio';
import './CopiaFigura.css';
import { vmiService } from '../../services/vmiService';

const VMIParte1: React.FC = () => {
  const navigate = useNavigate();
  const { ejercicio } = useParams<{ ejercicio: string }>();
  const id = Number(ejercicio || '7');
  const info = getInfoVMI(id);
  const { id: pacienteId } = useGlobalPaciente();
  const [modeloMulti, setModeloMulti] = useState<Punto[][]>([]);
  const [modeloTransformado, setModeloTransformado] = useState<Punto[]>([]);
  const [ultimoTrazo, setUltimoTrazo] = useState<Punto[]>([]); // para debug/post backend
  const [puntuacion, setPuntuacion] = useState<number>(0);
  const [puntuacionMedica, setPuntuacionMedica] = useState<number>(0);
  const [posicionFigura, setPosicionFigura] = useState<'izquierda' | 'derecha'>('izquierda');
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [grosorLinea, setGrosorLinea] = useState(4);
  const [resetKey, setResetKey] = useState(0);
  const [debugVMI, setDebugVMI] = useState<any | null>(null);
  const pizarraRef = useRef<any>(null);
  const [reglaError, setReglaError] = useState<string | null>(null);
  const evalTimerRef = useRef<number | null>(null);
  const [esperandoEval, setEsperandoEval] = useState<boolean>(false);

  // Mapea info.figura/nombre a los identificadores soportados por el backend (cuando aplica)
  const figuraObjetivoCanon = useMemo(() => {
    const nombre = info?.nombre?.toLowerCase() || '';
    const fig = info?.figura?.toLowerCase() || '';
  if (fig === 'linea' && /vertical/.test(nombre)) return 'línea_vertical';
  if (fig === 'linea' && /horizontal/.test(nombre)) return 'línea_horizontal';
    if (fig === 'circulo') return 'circulo';
    if (fig === 'cuadrado') return 'cuadrado';
    if (fig === 'triangulo') return 'triangulo';
    // No mapeamos horizontales u oblicuas específicas si el backend aún no soporta reglas clínicas para esas
    return undefined;
  }, [info]);
  const coordsModeloMultiMemo = useMemo(
    () => modeloMulti.map(stroke => stroke.map(p => [p.x, p.y] as [number, number])),
    [modeloMulti]
  );

  useEffect(() => {
    const resize = () => {
      const width = Math.max(600, Math.round((window.innerWidth || 1200) / 2));
      const height = Math.max(400, window.innerHeight || 800);
      setModeloMulti(getModeloVMIMulti(id, width, height));
    };
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, [id]);

  const idx = useMemo(() => VMI_EJERCICIOS_1.findIndex(e => e.id === id), [id]);
  const anterior = VMI_EJERCICIOS_1[idx - 1]?.id;
  const siguiente = VMI_EJERCICIOS_1[idx + 1]?.id;

  // Helper para limpiar totalmente el estado del ejercicio actual
  const limpiarEjercicio = () => {
    try { pizarraRef.current?.limpiar?.(); } catch {}
    setPuntuacion(0);
    setPuntuacionMedica(0);
    setGrosorLinea(4);
    setUltimoTrazo([]);
    setDebugVMI(null);
    setResetKey(k => k + 1);
  };

  // Al cambiar de ejercicio via URL, limpiar estado
  useEffect(() => {
    limpiarEjercicio();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // Limpiar timer al desmontar
  useEffect(() => {
    return () => {
      if (evalTimerRef.current) window.clearTimeout(evalTimerRef.current);
    };
  }, []);

  // Helpers de CopiaFigura: filtrar y escalar a la mitad correcta
  const filtrarCoordenadasAreaDibujo = (lista: Punto[], posicion: 'izquierda' | 'derecha') => {
    const pizarraWidth = window.innerWidth / 2;
    return lista.filter(({ x }) => (posicion === 'izquierda' ? x > pizarraWidth : x < pizarraWidth));
  };

  const escalarCoordenadasUsuario = (lista: Punto[], posicion: 'izquierda' | 'derecha') => {
    const pizarraWidth = window.innerWidth / 2;
    const pizarraHeight = window.innerHeight;
    return lista.map(({ x, y }) => {
      let xRel, yRel, xFinal;
      if (posicion === 'izquierda') {
        xRel = (x - pizarraWidth) / pizarraWidth; // dibujo a la derecha -> traemos a la izquierda
        yRel = y / pizarraHeight;
        xFinal = xRel * pizarraWidth; // queda en mitad izquierda
      } else {
        xRel = x / pizarraWidth; // dibujo a la izquierda -> normalizamos
        yRel = y / pizarraHeight;
        xFinal = xRel * pizarraWidth + pizarraWidth; // desplazamos a mitad derecha donde está el modelo
      }
      return { x: xFinal, y: yRel * pizarraHeight };
    });
  };

  const getColorClass = (puntaje: number | null) => {
    if (puntaje === null) return '';
    if (puntaje >= 80) return 'verde';
    if (puntaje >= 60) return 'amarillo';
    return 'rojo';
  };

  const getMensaje = (puntaje: number | null) => {
    if (puntaje === null) return '';
    if (puntaje >= 80) return '¡Excelente!';
    if (puntaje >= 60) return '¡Muy bien!';
    return '¡Sigue intentando!';
  };

  // Programa evaluación 5s después del último "pen up" usando TODOS los trazos acumulados
  const programarEvaluacionTrasInactividad = () => {
    if (evalTimerRef.current) window.clearTimeout(evalTimerRef.current);
    setEsperandoEval(true);
    evalTimerRef.current = window.setTimeout(async () => {
      try {
        const strokesMulti: Punto[][] = (pizarraRef.current?.getStrokes?.() as Punto[][]) || [];
        const todos = strokesMulti.flat();
        if (!todos || todos.length < 10 || modeloTransformado.length === 0) {
          setPuntuacion(0);
          setPuntuacionMedica(0);
          setReglaError(null);
          setEsperandoEval(false);
          return;
        }
        const filtradas = filtrarCoordenadasAreaDibujo(todos, posicionFigura);
        const escaladas = escalarCoordenadasUsuario(filtradas, posicionFigura);

        // Reglas de orientación: vertical/horizontal cuando aplica
        const nombreLower = (info?.nombre || '').toLowerCase();
        const isLinea = (info?.figura || '').toLowerCase() === 'linea';
        const angleDeg = (() => {
          let a = 0;
          const first = escaladas[0];
          const last = escaladas[escaladas.length - 1];
          if (!first || !last) return 0;
          const dx = last.x - first.x;
          const dy = last.y - first.y;
          a = (Math.atan2(dy, dx) * 180) / Math.PI;
          a = (a + 360) % 360;
          if (a > 180) a -= 180;
          return a;
        })();
        const within = (x: number, center: number, tol: number) => Math.abs(x - center) <= tol;
        let reglaMsg: string | null = null;
        if (isLinea) {
          if (nombreLower.includes('vertical')) {
            if (!within(angleDeg, 90, 30)) {
              reglaMsg = 'La línea debe ser vertical (±30°)';
            }
          } else if (nombreLower.includes('horizontal')) {
            const ok = within(angleDeg, 0, 30) || within(angleDeg, 180, 30);
            if (!ok) {
              reglaMsg = 'La línea debe ser horizontal (±30°)';
            }
          }
        }

        const score = evaluarTrazadoAmigableSimple(escaladas, modeloTransformado, info?.figura);
        const med = evaluarTrazadoMedicoSimple(escaladas, modeloTransformado, info?.figura);
        setPuntuacion(score);
        setPuntuacionMedica(med);
        setReglaError(reglaMsg);
      } finally {
        setEsperandoEval(false);
        if (evalTimerRef.current) {
          window.clearTimeout(evalTimerRef.current);
          evalTimerRef.current = null;
        }
      }
    }, 5000);
  };

  const onFinishDraw = async (u: Punto[]) => {
    setUltimoTrazo(u);
    // No evaluar inmediatamente: esperar 5s de inactividad para permitir trazos separados
    programarEvaluacionTrasInactividad();
    return;
  };

  const guardarEvaluacion = async () => {
    if (!pacienteId || !info) return;
    try {
      const datos: EvaluacionEscala = {
        fecha: new Date().toISOString().split('T')[0],
        tipo_escala: 'VMI_Copia_Figuras_Parte1',
        resultado: JSON.parse(JSON.stringify({
          ejercicio: info.id,
          nombre: info.nombre,
          figura: info.figura,
          puntuacion_amigable: puntuacion,
          puntuacion_medica: puntuacionMedica
        })),
        puntaje: puntuacionMedica,
        id_paciente: Number(pacienteId),
        id_ejercicio: info.id
      };

      const ok = await crearEvaluacionEscala(datos);
      if (!ok) {
        console.warn('⚠️ No se pudo guardar la evaluación VMI, se continuará con la navegación');
      }

  const siguiente = VMI_EJERCICIOS_1.find(e => e.id > info.id)?.id;
  // Limpiar antes de navegar para evitar arrastre visual del trazo
  limpiarEjercicio();
  if (siguiente) navigate(`/actividad/vmi/parte1/${siguiente}`);
  else navigate('/actividades');
    } catch (e) {
      console.error('❌ Error guardando evaluación VMI:', e);
      // Fallback de navegación incluso si hay excepción
  const siguiente = VMI_EJERCICIOS_1.find(e => e.id > (info?.id || 0))?.id;
  limpiarEjercicio();
  if (siguiente) navigate(`/actividad/vmi/parte1/${siguiente}`);
  else navigate('/actividades');
    }
  };

  return (
    <div className="copiafigura-wrapper" ref={containerRef}>
      <MenuEjercicio
        onReiniciar={() => {
          setPuntuacion(0);
          setPuntuacionMedica(0);
          setGrosorLinea(4);
          setResetKey(k => k + 1);
          setUltimoTrazo([]);
          setDebugVMI(null);
        }}
        onVolverSeleccion={() => navigate('/actividades')}
        onCambiarAncho={setGrosorLinea}
        onCambiarPosicionFigura={setPosicionFigura}
        posicionFigura={posicionFigura}
        mostrarOpcionPosicion={true}
      />

      <div className="selector-nivel">
        {anterior && (
          <button onClick={() => navigate(`/actividad/vmi/parte1/${anterior}`)}>
            ← Ejercicio {anterior}
          </button>
        )}
        <span className="actual">{info ? `Ejercicio ${info.id}: ${info.nombre}` : `Ejercicio ${id}`}</span>
        {siguiente && (
          <button onClick={() => navigate(`/actividad/vmi/parte1/${siguiente}`)}>
            Ejercicio {siguiente} →
          </button>
        )}
      </div>

      <DoblePizarra
        ref={pizarraRef}
        key={`${resetKey}-${id}`}
        onFinishDraw={onFinishDraw}
        coordsModeloMulti={coordsModeloMultiMemo}
        onModeloTransformado={setModeloTransformado}
        background="#fff"
        color="black"
        lineWidth={grosorLinea}
        colorModelo="#aaaaaa"
        grosorModelo={10}
        rellenarModelo={true}
        cerrarTrazo={false}
        suavizarModelo={true}
        posicionFigura={posicionFigura}
      />

      {/* Botón de debug VMI (POST) */}
      <div style={{ position: 'absolute', left: 16, bottom: 16, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button
          onClick={async () => {
            try {
              // Tomamos TODOS los trazos dibujados (no solo el último) desde la pizarra
              const strokesMulti: Punto[][] = (pizarraRef.current?.getStrokes?.() as Punto[][]) || [];
              // Preservar índice de trazo en cada punto y escalar/filtrar
              const pacienteConStroke = strokesMulti.flatMap((stroke, i) => {
                const filtradas = filtrarCoordenadasAreaDibujo(stroke, posicionFigura);
                const escaladas = escalarCoordenadasUsuario(filtradas, posicionFigura);
                return escaladas.map(p => ({ ...p, stroke: i }));
              });
              const modeloConStroke = modeloTransformado.map(p => ({ ...p, stroke: 0 }));
              const payload = {
                coordenadas_modelo: modeloConStroke,
                coordenadas_paciente: pacienteConStroke,
                puntos_remuestreo: 300,
                figura_objetivo: figuraObjetivoCanon,
                procrustes_align: true,
                dtw: {
                  enabled: true,
                  window: 'sakoe-chiba',
                  window_param: 0.1,
                  normalize: 'path-length',
                  multi_stroke_mode: 'per_stroke_match',
                  stroke_resample_points: 60,
                  unmatched_stroke_penalty: 5.0
                },
                debug: true,
              } as const;

              // eslint-disable-next-line no-console
              console.log('VMI DEBUG - Enviando a backend (POST /dibujos/vmi-evaluar):', {
                modelo_pts: modeloConStroke.length,
                paciente_pts: pacienteConStroke.length,
                figura: info?.figura,
                sample_modelo: modeloConStroke.slice(0, 3), // solo muestra 3 para brevity
                sample_paciente: pacienteConStroke.slice(0, 3), // se envían TODAS, aquí se muestran 3
              });

              const res = await vmiService.evaluar(payload);
              setDebugVMI(res);
              // eslint-disable-next-line no-console
              console.log('VMI DEBUG - Respuesta backend:', res);
            } catch (e) {
              // eslint-disable-next-line no-console
              console.error('VMI DEBUG - Error en POST /dibujos/vmi-evaluar:', e);
              setDebugVMI({ error: (e as Error)?.message || 'Error desconocido' });
            }
          }}
          disabled={modeloTransformado.length === 0 || ((pizarraRef.current?.getStrokes?.() || []).flat().length < 2)}
          style={{
            background: '#0ea5e9', color: 'white', border: 'none', padding: '8px 12px', borderRadius: 8,
            fontWeight: 600, cursor: (modeloTransformado.length === 0 || ultimoTrazo.length < 2) ? 'not-allowed' : 'pointer',
            boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
          }}
        >
          Debug VMI (POST)
        </button>

        {debugVMI && (
          <div style={{
            background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, padding: 12,
            maxWidth: 480
          }}>
            <div style={{ fontWeight: 700, marginBottom: 8 }}>VMI Debug</div>
            <div style={{ fontSize: 13, color: '#334155', display: 'grid', gap: 6 }}>
              <div>
                <strong>figura_objetivo:</strong> {figuraObjetivoCanon ?? '—'}
              </div>
              <div>
                <strong>alignment.rotation_deg:</strong> {typeof debugVMI?.alignment?.rotation_deg === 'number' ? debugVMI.alignment.rotation_deg.toFixed(2) : '—'}
              </div>
              <div>
                <strong>score.total:</strong> {typeof debugVMI?.score?.total === 'number' ? debugVMI.score.total.toFixed(3) : '—'}
              </div>
              <div>
                <strong>components.orientation:</strong> {typeof debugVMI?.score?.components?.orientation === 'number' ? debugVMI.score.components.orientation.toFixed(3) : '—'}
              </div>
              <div>
                <strong>rules:</strong> {debugVMI?.geometria_clinica?.rules ? 'sí' : '—'}
              </div>
              <div>
                <strong>preview (aligned):</strong> paciente {debugVMI?.debug?.aligned_patient_preview ? '✓' : '—'} | modelo {debugVMI?.debug?.aligned_model_preview ? '✓' : '—'}
              </div>
              {debugVMI?.error && (
                <div style={{ color: '#b91c1c' }}><strong>Error:</strong> {String(debugVMI.error)}</div>
              )}
            </div>
          </div>
        )}
      </div>

      {puntuacion > 0 && (
        <div className={`resultado-box ${getColorClass(puntuacion)}`}>
          <div className="resultado-mensaje">{getMensaje(puntuacion)}</div>
        </div>
      )}

      {reglaError && (
        <div className="resultado-box rojo" style={{ marginTop: 8 }}>
          <div className="resultado-mensaje">{reglaError}</div>
        </div>
      )}

      {puntuacionMedica > 0 && !reglaError && (
        <button className="guardar-btn" onClick={guardarEvaluacion}>
          Siguiente
        </button>
      )}

      {esperandoEval && (
        <div className="resultado-box amarillo" style={{ marginTop: 8 }}>
          <div className="resultado-mensaje">Esperando 5s sin dibujar para evaluar…</div>
        </div>
      )}
    </div>
  );
};

export default VMIParte1;
