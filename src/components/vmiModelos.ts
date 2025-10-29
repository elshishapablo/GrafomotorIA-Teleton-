export type Punto = { x: number; y: number };

// Utilidades para generar figuras base en un espacio (w x h)
const linea = (x1: number, y1: number, x2: number, y2: number): Punto[] => {
  const n = 40;
  const pts: Punto[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    pts.push({ x: x1 + (x2 - x1) * t, y: y1 + (y2 - y1) * t });
  }
  return pts;
};

const circulo = (cx: number, cy: number, r: number): Punto[] => {
  const n = 160;
  const pts: Punto[] = [];
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    pts.push({ x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) });
  }
  return pts;
};

export const poligono = (cx: number, cy: number, r: number, lados: number, rot = -Math.PI / 2): Punto[] => {
  const pts: Punto[] = [];
  for (let i = 0; i <= lados; i++) {
    const a = rot + (i / lados) * Math.PI * 2;
    pts.push({ x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) });
  }
  return pts;
};

// Versiones de figuras compuestas en múltiples trazos
const cruzMulti = (w: number, h: number): Punto[][] => {
  return [
    linea(w / 2, h * 0.2, w / 2, h * 0.8),
    linea(w * 0.2, h / 2, w * 0.8, h / 2),
  ];
};

const equisMulti = (w: number, h: number): Punto[][] => [
  linea(w * 0.2, h * 0.2, w * 0.8, h * 0.8),
  linea(w * 0.8, h * 0.2, w * 0.2, h * 0.8),
];

// Versión multi-trazo de los ejercicios
// Reducción solicitada: mantener solo los ejercicios 7,8,9,10,11,13,14,16,19,27
export const VMI_EJERCICIOS_1 = [
  {
    id: 7,
    nombre: 'Línea vertical', figura: 'linea',
    generarMulti: (w: number, h: number): Punto[][] => [linea(w/2, h*0.2, w/2, h*0.8)]
  },
  {
    id: 8,
    nombre: 'Línea horizontal', figura: 'linea',
    generarMulti: (w: number, h: number): Punto[][] => [linea(w*0.2, h/2, w*0.8, h/2)]
  },
  {
    id: 9,
    nombre: 'Círculo', figura: 'circulo',
    generarMulti: (w: number, h: number): Punto[][] => [circulo(w/2, h/2, Math.min(w,h)*0.3)]
  },
  {
    id: 10,
    nombre: 'Cruz (+)', figura: 'cruz',
    generarMulti: (w: number, h: number): Punto[][] => cruzMulti(w, h)
  },
  {
    id: 11,
    nombre: 'Diagonal derecha (/)', figura: 'linea',
    generarMulti: (w: number, h: number): Punto[][] => [linea(w*0.2, h*0.8, w*0.8, h*0.2)]
  },
  {
    id: 13,
    nombre: 'Diagonal izquierda (\\)', figura: 'linea',
    generarMulti: (w: number, h: number): Punto[][] => [linea(w*0.2, h*0.2, w*0.8, h*0.8)]
  },
  {
    id: 14,
    nombre: 'Equis (X)', figura: 'x',
    generarMulti: (w: number, h: number): Punto[][] => equisMulti(w, h)
  },
  {
    id: 16,
    nombre: 'Figura abierta con círculo adjunto', figura: 'abierta_circulo',
    generarMulti: (w: number, h: number): Punto[][] => {
      const r = Math.min(w,h) * 0.22;
      const cx = w * 0.4, cy = h * 0.5;
      const semi: Punto[] = [];
      const n = 100;
      for (let i = 0; i <= n; i++) {
        const a = Math.PI * (i / n); // 0..π
        semi.push({ x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) });
      }
      const pequeno = circulo(cx + r + Math.min(w,h)*0.08, cy, Math.min(w,h)*0.08);
      return [semi, pequeno];
    }
  },
  {
    id: 19,
    nombre: 'Tres círculos superpuestos', figura: '3_circulos',
    generarMulti: (w: number, h: number): Punto[][] => {
      const R = Math.min(w,h)*0.18;
      const cx = w*0.45, cy = h*0.5;
      const c1 = circulo(cx, cy - R*0.6, R);
      const c2 = circulo(cx - R*0.6, cy + R*0.3, R);
      const c3 = circulo(cx + R*0.6, cy + R*0.3, R);
      return [c1, c2, c3];
    }
  },
  {
    id: 27,
    nombre: 'Tres anillos entrelazados', figura: '3_anillos',
    generarMulti: (w: number, h: number): Punto[][] => {
      const R = Math.min(w,h)*0.2;
      const c1 = circulo(w*0.42, h*0.5, R);
      const c2 = circulo(w*0.58, h*0.5, R);
      const c3 = circulo(w*0.5, h*0.36, R);
      return [c1, c2, c3];
    }
  },
];

export const getModeloVMIMulti = (id: number, w: number, h: number): Punto[][] => {
  const item = VMI_EJERCICIOS_1.find(e => e.id === id);
  return item && 'generarMulti' in item ? (item as any).generarMulti(w, h) : [];
};

// Compatibilidad: versión plana usada en otros lugares (aplana multi)
export const getModeloVMI = (id: number, w: number, h: number): Punto[] => {
  const multi = getModeloVMIMulti(id, w, h);
  return multi.flat();
};

export const getInfoVMI = (id: number) => VMI_EJERCICIOS_1.find(e => e.id === id);
