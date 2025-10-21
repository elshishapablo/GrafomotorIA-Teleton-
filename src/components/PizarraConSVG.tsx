import React, { useRef, useEffect, forwardRef, useImperativeHandle } from 'react';

interface PizarraConSVGProps {
  onFinishDraw: (coords: { x: number; y: number }[]) => void;
  coordsModelo: [number, number][];
  onModeloTransformado?: (coords: { x: number; y: number }[]) => void;
  background?: string;
  color?: string;
  lineWidth?: number;
  colorModelo?: string;
  grosorModelo?: number;
  grosorLineaCoordenadas?: number; 
  rellenarModelo?: boolean;
  cerrarTrazo?: boolean;
  suavizarModelo?: boolean;
}

const PizarraConSVG = forwardRef<any, PizarraConSVGProps>(({
  onFinishDraw,
  coordsModelo,
  onModeloTransformado,
  background = '#fff',
  color = 'black',
  lineWidth = 2,
  colorModelo = '#aaaaaa',
  grosorModelo = 2,
  grosorLineaCoordenadas,
  rellenarModelo = false,
  cerrarTrazo = false,
  suavizarModelo = false
}, ref) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const canvasSVGRef = useRef<HTMLCanvasElement>(null);
  const isDrawingRef = useRef(false);
  const coordsRef = useRef<{ x: number; y: number }[]>([]);

  useImperativeHandle(ref, () => ({
    clearCanvas: () => {
      if (canvasRef.current && canvasSVGRef.current) {
        const ctx = canvasRef.current.getContext('2d')!;
        const ctxSVG = canvasSVGRef.current.getContext('2d')!;
        ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
        ctxSVG.clearRect(0, 0, canvasSVGRef.current.width, canvasSVGRef.current.height);
        coordsRef.current = [];
        drawModeloCentrado(ctxSVG);
      }
    }
  }));

  const getBoundingBox = (coords: [number, number][]) => {
    const xs = coords.map(([x]) => x);
    const ys = coords.map(([, y]) => y);
    return {
      minX: Math.min(...xs),
      maxX: Math.max(...xs),
      minY: Math.min(...ys),
      maxY: Math.max(...ys)
    };
  };

  const drawSVGEnCanvas = (ctx: CanvasRenderingContext2D, coordsTransformadas: { x: number; y: number }[]) => {
    if (coordsTransformadas.length < 2) return;

    const startPoint = coordsTransformadas[0];
    const endPoint = coordsTransformadas[coordsTransformadas.length - 1];
    
    console.log('🔍 DIBUJANDO SVG - Start:', startPoint, 'End:', endPoint);
    
    // SIMPLIFICAR: SIEMPRE dibujar SVG diagonal
    const deltaX = Math.abs(endPoint.x - startPoint.x);
    const deltaY = Math.abs(endPoint.y - startPoint.y);
    const longitud = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
    const angulo = Math.atan2(endPoint.y - startPoint.y, endPoint.x - startPoint.x);
    
    console.log('🔍 SVG DIAGONAL FORZADO - Longitud:', longitud, 'Ángulo:', angulo * 180 / Math.PI, '°');
    
    const radioCirculo = 15;
    const separacionCirculos = 3;
    const barraWidth = 50;
    const barraLength = longitud + 60;
    const centroX = (startPoint.x + endPoint.x) / 2;
    const centroY = (startPoint.y + endPoint.y) / 2;
    
    console.log('🔍 SVG DIAGONAL - Centro:', centroX, centroY, 'BarraLength:', barraLength);
    
    // Guardar el estado del canvas
    ctx.save();
    
    // Rotar el canvas para la barra diagonal
    ctx.translate(centroX, centroY);
    ctx.rotate(angulo);
    
    console.log('🔍 SVG DIAGONAL - Canvas rotado, dibujando barra...');
    
    // Dibujar sombra de la barra diagonal
    ctx.beginPath();
    ctx.roundRect(-barraLength/2 + 2, -barraWidth/2 + 2, barraLength, barraWidth, barraWidth / 2);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
    ctx.fill();
    
    // Dibujar barra gris diagonal con esquinas redondeadas
    ctx.beginPath();
    ctx.roundRect(-barraLength/2, -barraWidth/2, barraLength, barraWidth, barraWidth / 2);
    ctx.fillStyle = '#e0e0e0';
    ctx.fill();
    
    console.log('🔍 SVG DIAGONAL - Barra dibujada, dibujando línea azul...');
    
    // Dibujar línea azul punteada diagonal
    ctx.beginPath();
    ctx.setLineDash([15, 6]);
    ctx.moveTo(-longitud/2 + radioCirculo + separacionCirculos, 0);
    ctx.lineTo(longitud/2 - radioCirculo - separacionCirculos, 0);
    ctx.strokeStyle = '#0066ff';
    ctx.lineWidth = grosorModelo * (window.devicePixelRatio || 1);
    ctx.stroke();
    ctx.setLineDash([]);
    
    console.log('🔍 SVG DIAGONAL - Línea azul dibujada, restaurando canvas...');
    
    // Restaurar el estado del canvas
    ctx.restore();
    
    console.log('🔍 SVG DIAGONAL - Dibujando círculos...');
    
    // Dibujar círculos en las posiciones originales (POR ENCIMA de la barra)
    ctx.beginPath();
    ctx.arc(startPoint.x, startPoint.y, radioCirculo, 0, 2 * Math.PI);
    ctx.fillStyle = '#000000';
    ctx.fill();
    
    ctx.beginPath();
    ctx.arc(endPoint.x, endPoint.y, radioCirculo, 0, 2 * Math.PI);
    ctx.fillStyle = '#f5f5f5';
    ctx.fill();
    
    console.log('✅ SVG DIAGONAL COMPLETADO');
  };

  const drawModeloCentrado = (ctx: CanvasRenderingContext2D) => {
    console.log('🔍 drawModeloCentrado llamada');
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

    if (coordsModelo.length < 2) {
      console.log('❌ coordsModelo insuficientes:', coordsModelo.length);
      return;
    }
    
    console.log('🔍 coordsModelo:', coordsModelo.length, 'puntos');

    const bbox = getBoundingBox(coordsModelo);
    const modelWidth = bbox.maxX - bbox.minX;
    const modelHeight = bbox.maxY - bbox.minY;

    const scaleX = window.innerWidth * 0.6 / modelWidth;
    const scaleY = window.innerHeight * 0.6 / modelHeight;
    const scale = Math.min(scaleX, scaleY);

    const offsetX = (window.innerWidth - modelWidth * scale) / 2;
    const offsetY = (window.innerHeight - modelHeight * scale) / 2;

    const transformX = (x: number) => (x - bbox.minX) * scale + offsetX;
    const transformY = (y: number) => (y - bbox.minY) * scale + offsetY;

    const coordsTransformadas = coordsModelo.map(([x, y]) => ({
      x: transformX(x),
      y: transformY(y)
    }));

    // Dibujar línea de coordenadas original PRIMERO (por debajo)
    ctx.beginPath();
    ctx.moveTo(coordsTransformadas[0].x, coordsTransformadas[0].y);

    if (suavizarModelo) {
      for (let i = 1; i < coordsTransformadas.length - 1; i++) {
        const p1 = coordsTransformadas[i];
        const p2 = coordsTransformadas[i + 1];
        const midX = (p1.x + p2.x) / 2;
        const midY = (p1.y + p2.y) / 2;
        ctx.quadraticCurveTo(p1.x, p1.y, midX, midY);
      }
      const last = coordsTransformadas[coordsTransformadas.length - 1];
      ctx.lineTo(last.x, last.y);
    } else {
      for (let i = 1; i < coordsTransformadas.length; i++) {
        const p = coordsTransformadas[i];
        ctx.lineTo(p.x, p.y);
      }
    }

    if (cerrarTrazo) ctx.closePath();

    if (rellenarModelo) {
      ctx.fillStyle = 'rgba(200, 200, 200, 0.2)';
      ctx.fill();
    }

    ctx.strokeStyle = colorModelo;
    ctx.lineWidth = (grosorLineaCoordenadas || grosorModelo) * (window.devicePixelRatio || 1);
    ctx.stroke();

    // Dibujar SVG DESPUÉS (por encima de la línea de coordenadas)
    console.log('🔍 Llamando drawSVGEnCanvas con:', coordsTransformadas.length, 'puntos');
    drawSVGEnCanvas(ctx, coordsTransformadas);

    if (onModeloTransformado) onModeloTransformado(coordsTransformadas);
  };

  const getExactPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    isDrawingRef.current = true;
    const pos = getExactPos(e);
    coordsRef.current = [pos];
    
    const ctx = canvasRef.current!.getContext('2d')!;
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    
    const pos = getExactPos(e);
    coordsRef.current.push(pos);
    
    const ctx = canvasRef.current!.getContext('2d')!;
    ctx.lineTo(pos.x, pos.y);
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth * (window.devicePixelRatio || 1);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
  };

  const handlePointerUp = () => {
    if (!isDrawingRef.current) return;
    
    isDrawingRef.current = false;
    onFinishDraw([...coordsRef.current]);
  };

  useEffect(() => {
    console.log('🔍 PizarraConSVG useEffect ejecutándose');
    const canvas = canvasRef.current;
    const canvasSVG = canvasSVGRef.current;
    
    if (!canvas || !canvasSVG) {
      console.log('❌ Canvas no encontrado');
      return;
    }
    
    console.log('✅ Canvas encontrado, configurando...');

    const dpr = window.devicePixelRatio || 1;
    
    // Usar dimensiones fijas en lugar de getBoundingClientRect
    const width = window.innerWidth;
    const height = window.innerHeight;
    
    // Configurar canvas de dibujo (transparente, encima)
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    
    const ctx = canvas.getContext('2d')!;
    ctx.scale(dpr, dpr);
    ctx.globalCompositeOperation = 'source-over';
    
    // Configurar canvas SVG (fondo, debajo)
    canvasSVG.width = width * dpr;
    canvasSVG.height = height * dpr;
    canvasSVG.style.width = `${width}px`;
    canvasSVG.style.height = `${height}px`;
    
    const ctxSVG = canvasSVG.getContext('2d')!;
    ctxSVG.scale(dpr, dpr);
    
    
    // Dibujar modelo y SVG en el canvas de fondo
    drawModeloCentrado(ctxSVG);
  }, [coordsModelo, background, colorModelo, grosorModelo, rellenarModelo, cerrarTrazo, suavizarModelo]);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100vh' }}>
      {/* Canvas de fondo para SVG y modelo */}
      <canvas
        ref={canvasSVGRef}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          zIndex: 1,
          pointerEvents: 'none'
        }}
      />
      
      {/* Canvas de dibujo (transparente, encima) */}
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          zIndex: 10,
          background: 'transparent',
          cursor: 'default'
        }}
      />
    </div>
  );
});

PizarraConSVG.displayName = 'PizarraConSVG';

export default PizarraConSVG;
