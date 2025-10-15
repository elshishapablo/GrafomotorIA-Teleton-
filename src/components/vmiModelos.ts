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

const poligono = (cx: number, cy: number, r: number, lados: number, rot = -Math.PI / 2): Punto[] => {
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
    id: 12,
    nombre: 'Cuadrado (□)', figura: 'cuadrado',
    generarMulti: (w: number, h: number): Punto[][] => [poligono(w/2, h/2, Math.min(w,h)*0.32, 4)]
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
    id: 15,
    nombre: 'Triángulo (△)', figura: 'triangulo',
    generarMulti: (w: number, h: number): Punto[][] => [poligono(w/2, h/2, Math.min(w,h)*0.34, 3)]
  },

  // Página 6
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
    id: 17,
    nombre: 'Equis atravesada por línea horizontal', figura: 'x_linea',
    generarMulti: (w: number, h: number): Punto[][] => {
      const x = equisMulti(w, h);
      const l = linea(w*0.15, h*0.5, w*0.85, h*0.5);
      return [...x, l];
    }
  },
  {
    id: 18,
    nombre: 'Cruz con flechas en los extremos', figura: 'cruz_flechas',
    generarMulti: (w: number, h: number): Punto[][] => {
      const base = cruzMulti(w, h);
      const flecha = (x: number, y: number, dx: number, dy: number): Punto[] => {
        const len = Math.min(w,h)*0.06;
        const ang = Math.atan2(dy, dx);
        const a1 = ang + Math.PI*0.75;
        const a2 = ang - Math.PI*0.75;
        return [
          { x, y },
          { x: x + len*Math.cos(a1), y: y + len*Math.sin(a1) },
          { x, y },
          { x: x + len*Math.cos(a2), y: y + len*Math.sin(a2) },
        ];
      };
      const centerX = w/2, centerY = h/2;
      return [
        ...base,
        flecha(centerX, h*0.2, 0, -1),
        flecha(centerX, h*0.8, 0, 1),
        flecha(w*0.2, centerY, -1, 0),
        flecha(w*0.8, centerY, 1, 0),
      ];
    }
  },

  // Página 7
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
    id: 20,
    nombre: 'Pirámide de seis círculos', figura: 'piramide_6_circulos',
    generarMulti: (w: number, h: number): Punto[][] => {
      const r = Math.min(w,h)*0.06;
      const baseY = h*0.65;
      const gap = r*2.4;
      const cx = w*0.5;
      const row3 = [circulo(cx - gap, baseY, r), circulo(cx, baseY, r), circulo(cx + gap, baseY, r)];
      const row2 = [circulo(cx - gap/2, baseY - gap, r), circulo(cx + gap/2, baseY - gap, r)];
      const row1 = [circulo(cx, baseY - 2*gap, r)];
      return [...row3, ...row2, ...row1];
    }
  },
  {
    id: 21,
    nombre: 'Círculo y rombo unidos', figura: 'circulo_rombo',
    generarMulti: (w: number, h: number): Punto[][] => {
      const R = Math.min(w,h)*0.2;
      const c = circulo(w*0.42, h*0.5, R);
      const rombo = poligono(w*0.62, h*0.5, R*0.9, 4, Math.PI/4);
      return [c, rombo];
    }
  },

  // Página 8
  {
    id: 22,
    nombre: 'Rombo (◊)', figura: 'rombo',
    generarMulti: (w: number, h: number): Punto[][] => [poligono(w/2, h/2, Math.min(w,h)*0.32, 4, Math.PI/4)]
  },
  {
    id: 23,
    nombre: 'Triángulo con divisiones internas', figura: 'triangulo_dividido',
    generarMulti: (w: number, h: number): Punto[][] => {
      const r = Math.min(w,h)*0.34;
      const tri = poligono(w/2, h/2, r, 3);
      const cx = w/2, cy = h/2;
      const n = tri.length - 1;
      const lines: Punto[][] = [];
      for (let i = 0; i < 3; i++) {
        const v = tri[Math.floor(i * n/3)];
        lines.push(linea(cx, cy, v.x, v.y));
      }
      return [tri, ...lines];
    }
  },
  {
    id: 24,
    nombre: 'Octágono de ocho puntos', figura: 'octagono_puntos',
    generarMulti: (w: number, h: number): Punto[][] => {
      const r = Math.min(w,h)*0.28;
      const cx = w/2, cy = h/2;
      const strokes: Punto[][] = [];
      for (let i = 0; i < 8; i++) {
        const a = (i/8)*Math.PI*2;
        const px = cx + r*Math.cos(a);
        const py = cy + r*Math.sin(a);
        strokes.push(circulo(px, py, Math.min(w,h)*0.03));
      }
      return strokes;
    }
  },

  // Página 9
  {
    id: 25,
    nombre: 'Dos pentágonos superpuestos', figura: 'pentagonos_superpuestos',
    generarMulti: (w: number, h: number): Punto[][] => {
      const r = Math.min(w,h)*0.28;
      const p1 = poligono(w/2 - r*0.1, h/2, r, 5);
      const p2 = poligono(w/2 + r*0.1, h/2, r, 5, Math.PI/10);
      return [p1, p2];
    }
  },
  {
    id: 26,
    nombre: 'Rombo alargado horizontal', figura: 'rombo_alargado',
    generarMulti: (w: number, h: number): Punto[][] => {
      const cx = w/2, cy = h/2;
      const rx = Math.min(w,h)*0.38;
      const ry = Math.min(w,h)*0.2;
      const pts = [
        { x: cx - rx, y: cy },
        { x: cx, y: cy - ry },
        { x: cx + rx, y: cy },
        { x: cx, y: cy + ry },
        { x: cx - rx, y: cy },
      ];
      // Convertir a segmentos para consistencia visual
      const segs: Punto[] = [];
      for (let i = 0; i < pts.length - 1; i++) segs.push(...linea(pts[i].x, pts[i].y, pts[i+1].x, pts[i+1].y));
      return [segs];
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

  // Página 10
  {
    id: 28,
    nombre: 'Cubo en perspectiva (Necker)', figura: 'cubo',
    generarMulti: (w: number, h: number): Punto[][] => {
      const s = Math.min(w,h)*0.28;
      const cx = w/2 - s*0.2, cy = h/2 + s*0.1;
      const square = (x: number, y: number, size: number): Punto[] => {
        const r = size/2;
        const pts = [
          { x: x - r, y: y - r },
          { x: x + r, y: y - r },
          { x: x + r, y: y + r },
          { x: x - r, y: y + r },
          { x: x - r, y: y - r },
        ];
        const segs: Punto[] = [];
        for (let i = 0; i < pts.length - 1; i++) segs.push(...linea(pts[i].x, pts[i].y, pts[i+1].x, pts[i+1].y));
        return segs;
      };
      const front = square(cx, cy, s);
      const back = square(cx + s*0.35, cy - s*0.35, s);
      const vertsF = [
        { x: cx - s/2, y: cy - s/2 }, { x: cx + s/2, y: cy - s/2 },
        { x: cx + s/2, y: cy + s/2 }, { x: cx - s/2, y: cy + s/2 }
      ];
      const vertsB = vertsF.map(v => ({ x: v.x + s*0.35, y: v.y - s*0.35 }));
      const edges: Punto[][] = [];
      for (let i = 0; i < 4; i++) edges.push(linea(vertsF[i].x, vertsF[i].y, vertsB[i].x, vertsB[i].y));
      return [front, back, ...edges];
    }
  },
  {
    id: 29,
    nombre: 'Cuadrado en perspectiva con punto de fuga', figura: 'cuadrado_perspectiva',
    generarMulti: (w: number, h: number): Punto[][] => {
      const s = Math.min(w,h)*0.32;
      const cx = w*0.42, cy = h*0.52;
      const r = s/2;
      const corners = [
        { x: cx - r, y: cy - r },
        { x: cx + r, y: cy - r },
        { x: cx + r, y: cy + r },
        { x: cx - r, y: cy + r },
      ];
      const segs: Punto[] = [];
      for (let i = 0; i < 4; i++) segs.push(...linea(corners[i].x, corners[i].y, corners[(i+1)%4].x, corners[(i+1)%4].y));
      const vanX = w*0.85, vanY = h*0.2; // punto de fuga
      const rays: Punto[][] = [];
      for (const c of corners) rays.push(linea(c.x, c.y, vanX, vanY));
      return [segs, ...rays];
    }
  },
  {
    id: 30,
    nombre: 'Estrella de seis puntas entrelazada', figura: 'estrella_6',
    generarMulti: (w: number, h: number): Punto[][] => {
      const r = Math.min(w,h)*0.32;
      const tri1 = poligono(w/2, h/2, r, 3, -Math.PI/2);
      const tri2 = poligono(w/2, h/2, r, 3, -Math.PI/2 + Math.PI);
      return [tri1, tri2];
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
