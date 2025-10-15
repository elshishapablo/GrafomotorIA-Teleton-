import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import DoblePizarra from '../../components/DoblePizarra';
import { getModeloVMIMulti, getInfoVMI, VMI_EJERCICIOS_1 } from '../../components/vmiModelos';
import type { Punto } from '../../components/vmiModelos';
import { evaluarTrazadoAmigableSimple, evaluarTrazadoMedicoSimple } from '../../utils/evaluacionSimple';
import Stars from '../../components/Stars';
import type { EvaluacionEscala } from '../../models/EvaluacionEscala';
import { crearEvaluacionEscala } from '../../services/evaluacionEscalaService';
import { useGlobalPaciente } from '../../context/PacienteContext';
import MenuEjercicio from '../../components/MenuEjercicio';
import './CopiaFigura.css';

const VMIParte1: React.FC = () => {
  const navigate = useNavigate();
  const { ejercicio } = useParams<{ ejercicio: string }>();
  const id = Number(ejercicio || '7');
  const info = getInfoVMI(id);
  const { id: pacienteId } = useGlobalPaciente();
  const [modeloMulti, setModeloMulti] = useState<Punto[][]>([]);
  const [modeloTransformado, setModeloTransformado] = useState<Punto[]>([]);
  const [puntuacion, setPuntuacion] = useState<number>(0);
  const [puntuacionMedica, setPuntuacionMedica] = useState<number>(0);
  const [posicionFigura, setPosicionFigura] = useState<'izquierda' | 'derecha'>('izquierda');
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [coords, setCoords] = useState<Punto[]>([]);
  const [grosorLinea, setGrosorLinea] = useState(4);
  const [resetKey, setResetKey] = useState(0);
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

  const onFinishDraw = async (u: Punto[]) => {
    setCoords(u);
    if (!u || u.length < 10 || modeloTransformado.length === 0) {
      setPuntuacion(0);
      setPuntuacionMedica(0);
      return;
    }
    const filtradas = filtrarCoordenadasAreaDibujo(u, posicionFigura);
    const escaladas = escalarCoordenadasUsuario(filtradas, posicionFigura);
    const score = evaluarTrazadoAmigableSimple(escaladas, modeloTransformado, info?.figura);
    const med = evaluarTrazadoMedicoSimple(escaladas, modeloTransformado, info?.figura);
    setPuntuacion(score);
    setPuntuacionMedica(med);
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
      if (siguiente) navigate(`/actividad/vmi/parte1/${siguiente}`);
      else navigate('/actividades');
    } catch (e) {
      console.error('❌ Error guardando evaluación VMI:', e);
      // Fallback de navegación incluso si hay excepción
      const siguiente = VMI_EJERCICIOS_1.find(e => e.id > (info?.id || 0))?.id;
      if (siguiente) navigate(`/actividad/vmi/parte1/${siguiente}`);
      else navigate('/actividades');
    }
  };

  return (
    <div className="copiafigura-wrapper" ref={containerRef}>
      <MenuEjercicio
        onReiniciar={() => {
          setCoords([]);
          setPuntuacion(0);
          setPuntuacionMedica(0);
          setGrosorLinea(4);
          setResetKey(k => k + 1);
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
        key={resetKey}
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

      {puntuacion > 0 && (
        <div className={`resultado-box ${getColorClass(puntuacion)}`}>
          <Stars porcentaje={puntuacion} />
          <div className="resultado-mensaje">{getMensaje(puntuacion)}</div>
        </div>
      )}

      {puntuacionMedica > 0 && (
        <button className="guardar-btn" onClick={guardarEvaluacion}>
          Siguiente
        </button>
      )}
    </div>
  );
};

export default VMIParte1;
