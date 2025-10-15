import React, {
  useRef,
  useEffect,
  useState,
  useImperativeHandle,
  forwardRef
} from 'react';
import './DoblePizarra.css';

interface DoblePizarraProps {
  color?: string;
  lineWidth?: number;
  background?: string;
  onFinishDraw?: (coords: { x: number; y: number }[]) => void;
  // Backward compatible: flattened model path
  onModeloTransformado?: (coords: { x: number; y: number }[]) => void;
  coordsModelo?: [number, number][];
  // New: multi-stroke support
  onModeloTransformadoMulti?: (strokes: { x: number; y: number }[][]) => void;
  coordsModeloMulti?: [number, number][][];
  colorModelo?: string;
  grosorModelo?: number;
  rellenarModelo?: boolean;
  cerrarTrazo?: boolean;
  suavizarModelo?: boolean;
  posicionFigura?: 'izquierda' | 'derecha';
  cambiarPosicionFigura?: (nuevaPosicion: 'izquierda' | 'derecha') => void;
}

const DoblePizarra = forwardRef(({
  color = 'black',
  lineWidth = 2,
  background = '#fff',
  onFinishDraw,
  onModeloTransformado,
  coordsModelo = [],
  onModeloTransformadoMulti,
  coordsModeloMulti,
  colorModelo = '#aaaaaa',
  grosorModelo = 6,
  rellenarModelo = false,
  cerrarTrazo = true,
  suavizarModelo = true,
  posicionFigura = 'izquierda',
  cambiarPosicionFigura
}: DoblePizarraProps, ref) => {
  // Dos capas: modelo (fondo) y dibujo del usuario (superior)
  const modelCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const modelCtxRef = useRef<CanvasRenderingContext2D | null>(null);
  const drawCtxRef = useRef<CanvasRenderingContext2D | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  // Guardaremos todos los trazos del usuario en estado para redibujar siempre desde la fuente de verdad
  const [userStrokes, setUserStrokes] = useState<{ x: number; y: number }[][]>([]);
  const lastModeloSigRef = useRef<string>("");
  const lastPointerIdRef = useRef<number | null>(null);

  useImperativeHandle(ref, () => ({
    limpiar: () => {
      const dctx = drawCtxRef.current;
      if (!dctx) return;
      // Limpiar estado y canvas de usuario
      setUserStrokes([]);
      dctx.clearRect(0, 0, dctx.canvas.width, dctx.canvas.height);
      // Redibujar modelo en caso de que sea necesario
      const mctx = modelCtxRef.current;
      if (mctx) drawModeloCentrado(mctx);
    }
  }));

  // Inicialización y resize: configurar tamaños
  useEffect(() => {
    const setup = () => {
      const mCanvas = modelCanvasRef.current;
      const dCanvas = drawCanvasRef.current;
      if (!mCanvas || !dCanvas) return;

      const dpr = window.devicePixelRatio || 1;
      // Config modelo
      mCanvas.width = window.innerWidth * dpr;
      mCanvas.height = window.innerHeight * dpr;
      mCanvas.style.width = '100vw';
      mCanvas.style.height = '100vh';
      const mctx = mCanvas.getContext('2d');
      if (!mctx) return;
      mctx.setTransform(1, 0, 0, 1, 0, 0);
      mctx.scale(dpr, dpr);
      modelCtxRef.current = mctx;

      // Config dibujo usuario
      dCanvas.width = window.innerWidth * dpr;
      dCanvas.height = window.innerHeight * dpr;
      dCanvas.style.width = '100vw';
      dCanvas.style.height = '100vh';
      const dctx = dCanvas.getContext('2d');
      if (!dctx) return;
      dctx.setTransform(1, 0, 0, 1, 0, 0);
      dctx.scale(dpr, dpr);
      drawCtxRef.current = dctx;

      // Redibujar modelo
      drawModeloCentrado(mctx);
      // Redibujar los trazos del usuario vigentes en el nuevo contexto
      redrawUserCanvas();
    };

    setup();
    const onResize = () => setup();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Redibujar el modelo cuando cambian sus props/estilos, sin tocar el canvas de usuario
  useEffect(() => {
    const mctx = modelCtxRef.current;
    if (mctx) drawModeloCentrado(mctx);
  }, [coordsModelo, coordsModeloMulti, cerrarTrazo, grosorModelo, colorModelo, rellenarModelo, suavizarModelo, posicionFigura, background]);

  const getBoundingBox = (coords: [number, number][]) => {
    const xs = coords.map(c => c[0]);
    const ys = coords.map(c => c[1]);
    return {
      minX: Math.min(...xs),
      maxX: Math.max(...xs),
      minY: Math.min(...ys),
      maxY: Math.max(...ys)
    };
  };

  const drawModeloCentrado = (ctx: CanvasRenderingContext2D) => {
    // Solo limpia y pinta el canvas del modelo
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    
    // Determinar fuente de modelo: multi-stroke o simple
    const strokesRaw: [number, number][][] = coordsModeloMulti && coordsModeloMulti.length
      ? coordsModeloMulti
      : (coordsModelo.length ? [coordsModelo] : []);
    if (strokesRaw.length === 0) return;

    // Bounding box sobre todos los puntos
    const allPoints: [number, number][] = strokesRaw.flat();
    const bbox = getBoundingBox(allPoints);
    const modelWidth = bbox.maxX - bbox.minX;
    const modelHeight = bbox.maxY - bbox.minY;

    // Para doble pizarra, cada pizarra ocupa la mitad del ancho
    const pizarraWidth = window.innerWidth / 2;
    const pizarraHeight = window.innerHeight;

    const scaleX = pizarraWidth * 0.8 / modelWidth;
    const scaleY = pizarraHeight * 0.6 / modelHeight;
    const scale = Math.min(scaleX, scaleY);

    // Calcular offset basado en la posición de la figura
    const offsetX = posicionFigura === 'izquierda' 
      ? (pizarraWidth - modelWidth * scale) / 2
      : pizarraWidth + (pizarraWidth - modelWidth * scale) / 2;
    
    const offsetY = (pizarraHeight - modelHeight * scale) / 2;

    const transformX = (x: number) => (x - bbox.minX) * scale + offsetX;
    const transformY = (y: number) => (y - bbox.minY) * scale + offsetY;

    // Transformar cada trazo
    const strokesTransformadas = strokesRaw.map(stroke =>
      stroke.map(([x, y]) => ({ x: transformX(x), y: transformY(y) }))
    );

    // Dibujar cada trazo de forma independiente
    ctx.strokeStyle = colorModelo;
    ctx.lineWidth = grosorModelo * (window.devicePixelRatio || 1);
    for (const trazo of strokesTransformadas) {
      if (trazo.length < 2) continue;
      ctx.beginPath();
      // Asegurar esquinas y extremos rectos para el modelo
      ctx.lineJoin = 'miter';
      ctx.lineCap = 'butt';
      ctx.moveTo(trazo[0].x, trazo[0].y);

      if (suavizarModelo) {
        for (let i = 1; i < trazo.length - 1; i++) {
          const p1 = trazo[i];
          const p2 = trazo[i + 1];
          const midX = (p1.x + p2.x) / 2;
          const midY = (p1.y + p2.y) / 2;
          ctx.quadraticCurveTo(p1.x, p1.y, midX, midY);
        }
        const last = trazo[trazo.length - 1];
        ctx.lineTo(last.x, last.y);
      } else {
        for (let i = 1; i < trazo.length; i++) {
          const p = trazo[i];
          ctx.lineTo(p.x, p.y);
        }
      }

      if (cerrarTrazo) ctx.closePath();
      if (rellenarModelo) {
        ctx.fillStyle = 'rgba(200, 200, 200, 0.2)';
        ctx.fill();
      }
      ctx.stroke();
    }

    // Emitir transformado (flatten + multi)
    const flatten = strokesTransformadas.flat();
    if (onModeloTransformado) {
      const sig = JSON.stringify(flatten.map(p => [Math.round(p.x), Math.round(p.y)]));
      if (sig !== lastModeloSigRef.current) {
        lastModeloSigRef.current = sig;
        console.log('🔍 DoblePizarra - Enviando modelo transformado:', flatten.length, 'puntos');
        onModeloTransformado(flatten);
      }
    }
    if (onModeloTransformadoMulti) {
      onModeloTransformadoMulti(strokesTransformadas);
    }
    // No tocar el path del canvas de dibujo aquí
  };

  // Redibujar trazo(s) del usuario desde el estado en su propio canvas
  const redrawUserCanvas = () => {
    const dctx = drawCtxRef.current;
    const dCanvas = drawCanvasRef.current;
    if (!dctx || !dCanvas) return;
    dctx.clearRect(0, 0, dCanvas.width, dCanvas.height);
    dctx.strokeStyle = color;
    dctx.lineWidth = lineWidth * (window.devicePixelRatio || 1) / (window.devicePixelRatio || 1); // lineWidth en unidades CSS
    dctx.lineJoin = 'miter';
    dctx.lineCap = 'butt';

    for (const stroke of userStrokes) {
      if (stroke.length === 0) continue;
      dctx.beginPath();
      dctx.moveTo(stroke[0].x, stroke[0].y);
      for (let i = 1; i < stroke.length; i++) {
        dctx.lineTo(stroke[i].x, stroke[i].y);
      }
      if (cerrarTrazo) dctx.closePath();
      dctx.stroke();
    }
  };

  // Redibuja el canvas de usuario cuando cambian los trazos o el estilo
  useEffect(() => {
    redrawUserCanvas();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userStrokes, color, lineWidth, cerrarTrazo]);

  const getExactPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
  const canvas = drawCanvasRef.current!;
  const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  };

  const startDrawing = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    // Permitir cualquier tipo de puntero (mouse/touch/pen)

  const ctx = drawCtxRef.current;
    if (!ctx) return;

    const pos = getExactPos(e);
      // Iniciar un nuevo trazo en estado; la redibujada ocurre en useEffect
    setUserStrokes(prev => [...prev, [pos]]);
    // Capturar eventos de puntero incluso si salen del canvas mientras está presionado
    try {
      (e.target as HTMLCanvasElement).setPointerCapture?.(e.pointerId);
      lastPointerIdRef.current = e.pointerId;
    } catch {}
    setIsDrawing(true);
  };

  const draw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.preventDefault();
  if (!isDrawing || !drawCtxRef.current) return;
    const pos = getExactPos(e);
    // Añadir punto al último trazo en estado
    setUserStrokes(prev => {
      if (prev.length === 0) return [[pos]];
      const copy = prev.map(stroke => stroke.slice());
      copy[copy.length - 1].push(pos);
      return copy;
    });
  };

  const stopDrawing = () => {
  // El cierre del path se maneja en el redibujado; aquí solo detenemos la interacción
    setIsDrawing(false);
    try {
      if (lastPointerIdRef.current != null) {
        drawCanvasRef.current?.releasePointerCapture?.(lastPointerIdRef.current);
        lastPointerIdRef.current = null;
      }
    } catch {}
    
    // Enviar las coordenadas del último trazo finalizado
    if (onFinishDraw) {
      const lastStroke = userStrokes[userStrokes.length - 1] || [];
      onFinishDraw(lastStroke);
    }
  };

  return (
    <div 
      className="doble-pizarra-container" 
      data-posicion-figura={posicionFigura}
    >
      <div className="etiqueta-dibujo">Área de dibujo</div>
      
      {/* Botón para cambiar posición de la figura */}
      {cambiarPosicionFigura && (
        <button
          className="cambiar-posicion-btn"
          onClick={() => cambiarPosicionFigura(posicionFigura === 'izquierda' ? 'derecha' : 'izquierda')}
          style={{
            position: 'absolute',
            top: '20px',
            right: '20px',
            zIndex: 1000,
            background: 'linear-gradient(135deg, #e30613, #c5050f)',
            color: 'white',
            border: 'none',
            padding: '10px 15px',
            borderRadius: '8px',
            fontSize: '14px',
            fontWeight: '600',
            cursor: 'pointer',
            boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
            transition: 'transform 0.2s'
          }}
          onMouseDown={(e) => e.preventDefault()}
        >
          {posicionFigura === 'izquierda' ? 'Figura →' : '← Figura'}
        </button>
      )}
      
      {/* Capa modelo */}
      <canvas
        ref={modelCanvasRef}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100vw',
          height: '100vh',
          background,
          display: 'block'
        }}
        aria-hidden
      />
      {/* Capa dibujo usuario */}
      <canvas
        ref={drawCanvasRef}
        onPointerDown={startDrawing}
        onPointerMove={draw}
        onPointerUp={stopDrawing}
        onPointerLeave={stopDrawing}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100vw',
          height: '100vh',
          background: 'transparent',
          touchAction: 'none',
          display: 'block'
        }}
      />
    </div>
  );
});

export default DoblePizarra;
