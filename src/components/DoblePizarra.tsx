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
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const coordsRef = useRef<{ x: number; y: number }[]>([]);
  const [penModeActive, setPenModeActive] = useState(false);
  const lastModeloSigRef = useRef<string>("");

  useImperativeHandle(ref, () => ({
    limpiar: () => {
      const ctx = ctxRef.current;
      if (!ctx) return;
      ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
      coordsRef.current = [];
      drawModeloCentrado(ctx);
    }
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    canvas.style.width = '100vw';
    canvas.style.height = '100vh';
    ctx.scale(dpr, dpr);

    ctxRef.current = ctx;
    drawModeloCentrado(ctx);
  }, [coordsModelo, coordsModeloMulti, cerrarTrazo, grosorModelo, colorModelo, rellenarModelo, suavizarModelo, posicionFigura]);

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
  };

  const getExactPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  };

  const startDrawing = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerType === 'pen' && !penModeActive) {
      setPenModeActive(true);
    }

    if (penModeActive && e.pointerType !== 'pen') {
      return;
    }

    const ctx = ctxRef.current;
    if (!ctx) return;

    const pos = getExactPos(e);

    // Prevenir dibujar en el área de la figura de referencia
    const pizarraWidth = window.innerWidth / 2;
    const pizarraDibujo = posicionFigura === 'izquierda' ? 'derecha' : 'izquierda';
    
    // Logs de debug para rastrear permisos de dibujo
    console.log('🎨 startDrawing:', {
      posicionFigura,
      clientX: pos.x,
      canvasWidth: pizarraWidth,
      permitido: posicionFigura === 'izquierda' ? pos.x >= pizarraWidth : pos.x < pizarraWidth
    });
    
    if (pizarraDibujo === 'izquierda' && pos.x >= pizarraWidth) {
      console.log('🚫 Dibujo bloqueado: área de referencia');
      return; // No dibujar en la pizarra derecha si la figura está a la izquierda
    }
    if (pizarraDibujo === 'derecha' && pos.x < pizarraWidth) {
      console.log('🚫 Dibujo bloqueado: área de referencia');
      return; // No dibujar en la pizarra izquierda si la figura está a la derecha
    }

    ctx.lineWidth = lineWidth;
    ctx.strokeStyle = color;
  // Separar claramente el trazo del usuario del modelo y otros trazos
  ctx.beginPath();
  // Asegurar esquinas y extremos rectos para el trazo del usuario
  ctx.lineJoin = 'miter';
  ctx.lineCap = 'butt';
    ctx.moveTo(pos.x, pos.y);
    coordsRef.current = [pos];
    setIsDrawing(true);
  };

  const draw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (penModeActive && e.pointerType !== 'pen') {
      if (isDrawing) {
        stopDrawing();
      }
      return;
    }

    if (!isDrawing || !ctxRef.current) return;
    const pos = getExactPos(e);
    const ctx = ctxRef.current;
    const prev = coordsRef.current[coordsRef.current.length - 1];
    if (prev) {
      const midX = (prev.x + pos.x) / 2;
      const midY = (prev.y + pos.y) / 2;
      ctx.quadraticCurveTo(prev.x, prev.y, midX, midY);
      ctx.stroke();
    }
    coordsRef.current.push(pos);
  };

  const stopDrawing = () => {
    if (cerrarTrazo) ctxRef.current?.closePath();
    setIsDrawing(false);
    
    // Enviar todas las coordenadas - la evaluación se encargará de filtrar
    if (onFinishDraw) onFinishDraw(coordsRef.current);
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
      
      <canvas
        ref={canvasRef}
        onPointerDown={startDrawing}
        onPointerMove={draw}
        onPointerUp={stopDrawing}
        style={{
          width: '100vw',
          height: '100vh',
          background,
          touchAction: 'none',
          display: 'block'
        }}
      />
    </div>
  );
});

export default DoblePizarra;
