// coordenadasModelos.ts

function interpolarLinea(p1: [number, number], p2: [number, number], pasos: number): [number, number][] {
  const [x1, y1] = p1;
  const [x2, y2] = p2;
  return Array.from({ length: pasos }, (_, i) => {
    const t = i / (pasos - 1);
    // Usar interpolación suave (ease-in-out) para líneas más naturales
    const smoothT = t * t * (3 - 2 * t); // Función smoothstep
    return [
      Math.round(x1 + (x2 - x1) * smoothT),
      Math.round(y1 + (y2 - y1) * smoothT),
    ];
  });
}



function suavizarCoordenadas(
  coordenadas: [number, number][],
  ventana: number = 4,
  pasadas: number = 2,
  preservarEsquinas: boolean = true,
  cerrado: boolean = true,
  umbralAnguloGrados: number = 150,
  keepIndices?: Set<number> // <- NUEVO: índices fijos que no se suavizan
): [number, number][] {
  if (coordenadas.length < Math.max(ventana, 3) || pasadas < 1) return coordenadas.slice();

  let out = coordenadas.slice();
  const n = out.length;

  const esEsquinaEn = (arr: [number, number][], i: number): boolean => {
    if (!preservarEsquinas) return false;
    if (keepIndices && keepIndices.has(i)) return true;

    const prev = cerrado ? (i - 1 + n) % n : Math.max(0, i - 1);
    const next = cerrado ? (i + 1) % n : Math.min(n - 1, i + 1);

    // En trazo abierto, conserva extremos
    if (!cerrado && (i === 0 || i === n - 1)) return true;

    const [x0, y0] = arr[prev];
    const [x1, y1] = arr[i];
    const [x2, y2] = arr[next];

    const v1x = x0 - x1, v1y = y0 - y1;
    const v2x = x2 - x1, v2y = y2 - y1;

    const m1 = Math.hypot(v1x, v1y);
    const m2 = Math.hypot(v2x, v2y);
    if (m1 === 0 || m2 === 0) return true;

    const cos = Math.max(-1, Math.min(1, (v1x * v2x + v1y * v2y) / (m1 * m2)));
    const ang = Math.acos(cos) * 180 / Math.PI;

    return ang < umbralAnguloGrados;
  };

  for (let p = 0; p < pasadas; p++) {
    const next: [number, number][] = [];
    for (let i = 0; i < n; i++) {
      if (esEsquinaEn(out, i)) { next.push(out[i]); continue; }

      let sx = 0, sy = 0, peso = 0;
      const half = Math.floor(ventana / 2);

      for (let k = -half; k <= half; k++) {
        let idx = i + k;
        if (cerrado) {
          idx = (idx % n + n) % n;
        } else {
          if (idx < 0 || idx >= n) continue;
        }
        const dist = Math.abs(k);
        const w = Math.exp(-(dist * dist) / (2 * Math.pow(ventana / 3, 2)));
        sx += out[idx][0] * w;
        sy += out[idx][1] * w;
        peso += w;
      }
      next.push([sx / peso, sy / peso]);
    }
    out = next;
  }
  return out;
}

// Función específica para suavizar círculos con algoritmo especializado
function suavizarCirculo(coordenadas: [number, number][]): [number, number][] {
  if (coordenadas.length < 10) return coordenadas;
  
  const centroX = coordenadas.reduce((sum, [x]) => sum + x, 0) / coordenadas.length;
  const centroY = coordenadas.reduce((sum, [, y]) => sum + y, 0) / coordenadas.length;
  
  // Calcular radio promedio
  const radios = coordenadas.map(([x, y]) => 
    Math.sqrt((x - centroX) ** 2 + (y - centroY) ** 2)
  );
  const radioPromedio = radios.reduce((sum, r) => sum + r, 0) / radios.length;
  
  // Regenerar círculo perfecto con más puntos
  const totalPuntos = Math.max(coordenadas.length * 2, 200);
  const coordenadasSuavizadas: [number, number][] = [];
  
  for (let i = 0; i < totalPuntos; i++) {
    const angulo = (i * 2 * Math.PI) / totalPuntos;
    const x = centroX + radioPromedio * Math.cos(angulo);
    const y = centroY + radioPromedio * Math.sin(angulo);
    coordenadasSuavizadas.push([x, y]);
  }
  
  return coordenadasSuavizadas;
}

// Función para generar triángulo perfecto con puntas afiladas
function generarTrianguloPerfecto(vertices: [number, number][], puntosPorLado: number = 100): [number, number][] {
  if (vertices.length !== 3) return vertices;
  
  const [v1, v2, v3] = vertices;
  const coordenadas: [number, number][] = [];
  
  // Lado 1: v1 -> v2 (incluyendo v1 pero no v2)
  for (let i = 0; i < puntosPorLado; i++) {
    const t = i / puntosPorLado;
    const x = v1[0] + (v2[0] - v1[0]) * t;
    const y = v1[1] + (v2[1] - v1[1]) * t;
    coordenadas.push([x, y]);
  }
  
  // Lado 2: v2 -> v3 (incluyendo v2 pero no v3)
  for (let i = 0; i < puntosPorLado; i++) {
    const t = i / puntosPorLado;
    const x = v2[0] + (v3[0] - v2[0]) * t;
    const y = v2[1] + (v3[1] - v2[1]) * t;
    coordenadas.push([x, y]);
  }
  
  // Lado 3: v3 -> v1 (incluyendo v3 pero no v1)
  for (let i = 0; i < puntosPorLado; i++) {
    const t = i / puntosPorLado;
    const x = v3[0] + (v1[0] - v3[0]) * t;
    const y = v3[1] + (v1[1] - v3[1]) * t;
    coordenadas.push([x, y]);
  }
  
  return coordenadas;
}

// Función para generar estrella perfecta con puntas afiladas
function generarEstrellaPerfecta(vertices: [number, number][], puntosPorLado: number = 40): [number, number][] {
  if (vertices.length < 6) return vertices;
  
  const coordenadas: [number, number][] = [];
  
  // Generar cada lado de la estrella
  for (let i = 0; i < vertices.length; i++) {
    const v1 = vertices[i];
    const v2 = vertices[(i + 1) % vertices.length];
    
    // Incluir el vértice inicial
    coordenadas.push(v1);
    
    // Interpolar entre vértices
    for (let j = 1; j < puntosPorLado; j++) {
      const t = j / puntosPorLado;
      const x = v1[0] + (v2[0] - v1[0]) * t;
      const y = v1[1] + (v2[1] - v1[1]) * t;
      coordenadas.push([x, y]);
    }
  }
  
  return coordenadas;
}


function generarEspiral(
  centro: [number, number],
  radioInicial: number,
  vueltas: number,
  pasos = 160,
): [number, number][] {
  return Array.from({ length: pasos }, (_, i) => {
    const t = i / (pasos - 1);
    const ang = t * 2 * Math.PI * vueltas;  // dirección normal
    const r = radioInicial * (1 - t);       // se va cerrando
    return [
      Math.round(centro[0] - r * Math.cos(ang)),  // reflejar horizontalmente
      Math.round(centro[1] + r * Math.sin(ang)),
    ];
  });
}



export const modeloCirculo: [number, number][] = (() => {
  const totalPuntos = 300; // Muchos más puntos para máxima suavidad
  const radio = 140;
  const centroX = 490;
  const centroY = 400;

  const coordenadas = Array.from({ length: totalPuntos }, (_, i) => {
    const angulo = (i * 2 * Math.PI) / totalPuntos;
    const x = centroX + radio * Math.cos(angulo);
    const y = centroY + radio * Math.sin(angulo);
    return [x, y] as [number, number]; // Sin redondear para máxima precisión
  });
  
  // Aplicar algoritmo especializado para círculos perfectos
  return suavizarCirculo(coordenadas);
})();

export const modeloCuadrado: [number, number][] = (() => {
  // Usar muchos más puntos para líneas perfectamente suaves
  const coordenadas = [
    ...interpolarLinea([350, 260], [630, 260], 80), // Lado superior - muchos más puntos
    ...interpolarLinea([630, 260], [630, 540], 80), // Lado derecho - muchos más puntos
    ...interpolarLinea([630, 540], [350, 540], 80), // Lado inferior - muchos más puntos
    ...interpolarLinea([350, 540], [350, 260], 80), // Lado izquierdo - muchos más puntos
  ];
  
  // Aplicar suavizado múltiple para eliminar completamente las irregularidades
  return suavizarCoordenadas(coordenadas, 5, 3); // Ventana 5, 3 pasadas
})();

export const modeloTriangulo: [number, number][] = (() => {
  // Definir los 3 vértices del triángulo
  const vertices: [number, number][] = [
    [490, 240], // Vértice superior (punta)
    [630, 580], // Vértice inferior derecho
    [350, 580]  // Vértice inferior izquierdo
  ];
  
  // Generar triángulo perfecto con puntas afiladas
  return generarTrianguloPerfecto(vertices, 120); // 120 puntos por lado para máxima suavidad
})();

export const modeloEstrella: [number, number][] = (() => {
  // Definir los vértices de la estrella (puntas afiladas)
  const vertices: [number, number][] = [
    [490, 220], // Punta superior
    [520, 340], // Punto interno superior derecho
    [640, 340], // Punta derecha
    [540, 410], // Punto interno inferior derecho
    [580, 530], // Punta inferior derecha
    [490, 460], // Centro inferior
    [400, 530], // Punta inferior izquierda
    [440, 410], // Punto interno inferior izquierdo
    [340, 340], // Punta izquierda
    [460, 340]  // Punto interno superior izquierdo
  ];
  
  // Generar estrella perfecta con puntas afiladas
  return generarEstrellaPerfecta(vertices, 50); // 50 puntos por lado para máxima suavidad
})();

export const modeloFlecha: [number, number][] = (() => {
  // Definir los vértices de la flecha para esquinas perfectas
  const vertices: [number, number][] = [
    [490, 200], // Punta superior
    [630, 400], // Esquina superior derecha
    [560, 400], // Base derecha
    [560, 580], // Esquina inferior derecha
    [420, 580], // Esquina inferior izquierda
    [420, 400], // Base izquierda
    [350, 400]  // Esquina superior izquierda
  ];
  
  // Generar flecha con esquinas perfectas
  const coordenadas: [number, number][] = [];
  
  // Conectar vértices con líneas suaves pero preservando esquinas
  for (let i = 0; i < vertices.length; i++) {
    const v1 = vertices[i];
    const v2 = vertices[(i + 1) % vertices.length];
    
    // Incluir el vértice inicial
    coordenadas.push(v1);
    
    // Interpolar entre vértices
    const puntos = i % 2 === 0 ? 100 : 30; // Más puntos para lados largos, menos para bases
    for (let j = 1; j < puntos; j++) {
      const t = j / puntos;
      const x = v1[0] + (v2[0] - v1[0]) * t;
      const y = v1[1] + (v2[1] - v1[1]) * t;
      coordenadas.push([x, y]);
    }
  }
  
  // Aplicar suavizado que preserva esquinas
  return suavizarCoordenadas(coordenadas, 4, 2, true); // Preservar esquinas
})();

export const modeloPacman: [number, number][] = (() => {
  const cx = 490, cy = 400, r = 140;
  const mouthAngleDeg = 42;     // apertura de la boca
  const rotDeg = 0;             // 0 mira a la derecha
  const rot = rotDeg * Math.PI / 180;
  const half = (mouthAngleDeg / 2) * Math.PI / 180;

  // Extremos EXACTOS de la boca sobre el círculo
  const mouthTop: [number, number] =
    [cx + r * Math.cos(rot + half),      cy + r * Math.sin(rot + half)];
  const mouthBottom: [number, number] =
    [cx + r * Math.cos(rot - half + 2*Math.PI), cy + r * Math.sin(rot - half + 2*Math.PI)];

  // Arco visible (sin cuña). Sin suavizado posterior.
  const start = rot + half;
  const end   = rot - half + 2 * Math.PI; // wrap 0..2π
  const samplesArc = 720;                  // 0.5° por punto → muy liso
  const arco: [number, number][] = [];
  for (let i = 0; i <= samplesArc; i++) {
    const t = start + (i / samplesArc) * (end - start);
    arco.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]);
  }
  // anclar extremos del arco a la boca exacta
  arco[0] = mouthTop;
  arco[arco.length - 1] = mouthBottom;

  // VERSIÓN ULTRA-ESTRICTA: Bordes de la boca con MÚLTIPLES puntos colineales
  // para forzar líneas perfectamente rectas
  const puntosBordeInferior: [number, number][] = [];
  const puntosBordeSuperior: [number, number][] = [];
  
  // 20 puntos colineales para el borde inferior (bottom -> centro)
  for (let i = 0; i <= 20; i++) {
    const t = i / 20;
    const x = mouthBottom[0] + ([cx, cy][0] - mouthBottom[0]) * t;
    const y = mouthBottom[1] + ([cx, cy][1] - mouthBottom[1]) * t;
    puntosBordeInferior.push([x, y]);
  }
  
  // 20 puntos colineales para el borde superior (centro -> top)
  for (let i = 0; i <= 20; i++) {
    const t = i / 20;
    const x = [cx, cy][0] + (mouthTop[0] - [cx, cy][0]) * t;
    const y = [cx, cy][1] + (mouthTop[1] - [cx, cy][1]) * t;
    puntosBordeSuperior.push([x, y]);
  }

  // Ensamblado final (IMPORTANTE: no aplicar suavizado al resultado)
  return [
    mouthTop,
    ...arco.slice(1),                    // arco del círculo
    ...puntosBordeInferior.slice(1),     // recta bottom -> centro (20 puntos colineales)
    ...puntosBordeSuperior.slice(1),     // recta centro -> top (20 puntos colineales)
  ];
})();


export const modeloInfinito: [number, number][] = (() => {
  // Coordenadas originales del infinito
  const coordenadasOriginales: [number, number][] = [
  [490, 400], [495, 403], [501, 407], [507, 411], [513, 414], [519, 418], [525, 421],
  [530, 425], [536, 428], [541, 430], [547, 433], [552, 436], [557, 438], [562, 440],
  [567, 441], [572, 442], [577, 443], [581, 444], [586, 444], [590, 444], [594, 444],
  [598, 444], [602, 443], [605, 441], [608, 440], [611, 438], [614, 436], [617, 434],
  [619, 431], [621, 428], [623, 425], [625, 422], [626, 419], [627, 415], [628, 412],
  [629, 408], [629, 404], [629, 400], [629, 397], [629, 393], [629, 389], [628, 386],
  [627, 382], [625, 379], [624, 375], [622, 372], [620, 369], [618, 367], [615, 364],
  [613, 362], [610, 360], [607, 358], [603, 357], [600, 356], [596, 355], [592, 355],
  [588, 355], [584, 355], [579, 355], [575, 356], [570, 357], [565, 359], [560, 360],
  [555, 362], [549, 365], [544, 367], [539, 370], [533, 373], [527, 376], [522, 379],
  [516, 383], [510, 386], [504, 390], [498, 394], [492, 398], [487, 401], [481, 405],
  [475, 409], [469, 413], [463, 416], [457, 420], [452, 423], [446, 426], [440, 429],
  [435, 432], [430, 434], [424, 437], [419, 439], [414, 440], [409, 442], [404, 443],
  [400, 444], [395, 444], [391, 444], [387, 444], [383, 444], [379, 443], [376, 442],
  [372, 441], [369, 439], [366, 437], [364, 435], [361, 432], [359, 430], [357, 427],
  [355, 424], [354, 420], [352, 417], [351, 413], [350, 410], [350, 406], [350, 402],
  [350, 399], [350, 395], [350, 391], [351, 387], [352, 384], [353, 380], [354, 377],
  [356, 374], [358, 371], [360, 368], [362, 365], [365, 363], [368, 361], [371, 359],
  [374, 358], [377, 356], [381, 355], [385, 355], [389, 355], [393, 355], [398, 355],
  [402, 356], [407, 357], [412, 358], [417, 359], [422, 361], [427, 363], [432, 366],
  [438, 369], [443, 371], [449, 374], [454, 378], [460, 381], [466, 385], [472, 388],
  [478, 392], [484, 396], [489, 400]
];

  // Suavizado ligero para mantener la forma del infinito
  return suavizarCoordenadas(coordenadasOriginales, 2);
})();

export const modeloArbol: [number, number][] = (() => {
  // Coordenadas originales del árbol
  const coordenadasOriginales: [number, number][] = [
  [446, 599], [457, 599], [469, 599], [481, 599], [493, 599], [505, 599], [517, 599],
  [529, 599], [535, 593], [534, 582], [532, 570], [531, 558], [530, 546], [529, 534],
  [527, 523], [526, 511], [525, 499], [535, 498], [547, 498], [559, 498], [571, 498],
  [582, 498], [594, 498], [606, 498], [618, 494], [629, 491], [641, 488], [652, 485],
  [661, 477], [668, 468], [676, 459], [683, 450], [691, 440], [698, 431], [701, 420],
  [701, 408], [702, 396], [702, 384], [698, 373], [694, 362], [689, 352], [680, 343],
  [672, 335], [663, 327], [653, 322], [642, 317], [631, 312], [620, 307], [611, 300],
  [607, 289], [604, 278], [600, 266], [597, 255], [593, 244], [587, 234], [579, 225],
  [571, 216], [564, 207], [553, 202], [542, 197], [532, 192], [521, 187], [510, 183],
  [498, 183], [486, 183], [474, 183], [462, 183], [452, 188], [441, 193], [430, 198],
  [419, 204], [411, 212], [402, 220], [395, 229], [391, 240], [387, 251], [383, 262],
  [379, 274], [375, 285], [371, 296], [365, 306], [354, 311], [343, 316], [333, 321],
  [322, 326], [311, 331], [303, 339], [295, 348], [288, 357], [283, 368], [279, 380],
  [277, 391], [279, 403], [280, 414], [282, 426], [284, 438], [290, 447], [299, 456],
  [307, 464], [315, 473], [324, 481], [333, 488], [344, 492], [356, 495], [367, 497],
  [379, 497], [391, 496], [403, 495], [415, 494], [426, 493], [438, 493], [449, 497],
  [456, 504], [455, 516], [453, 528], [452, 539], [451, 551], [449, 563], [448, 575],
  [447, 587]
];
  
  // Suavizado ligero para mantener la forma del árbol
  return suavizarCoordenadas(coordenadasOriginales, 2);
})();



export const modeloNube: [number, number][] = (() => {
  // Coordenadas originales de la nube
  const coordenadasOriginales: [number, number][] = [
  [231, 395], [235, 385], [240, 375], [245, 364], [252, 356], [260, 348], [268, 340],
  [278, 334], [289, 331], [300, 328], [310, 325], [321, 323], [333, 325], [344, 327],
  [355, 328], [364, 326], [369, 316], [374, 305], [378, 295], [385, 286], [392, 277],
  [400, 269], [407, 260], [416, 253], [426, 248], [437, 243], [447, 238], [457, 233],
  [468, 233], [480, 232], [491, 231], [502, 230], [514, 230], [524, 235], [534, 240],
  [545, 245], [555, 249], [565, 254], [576, 259], [584, 267], [591, 275], [599, 284],
  [606, 292], [611, 303], [616, 313], [620, 323], [625, 334], [635, 335], [646, 335],
  [658, 334], [669, 334], [680, 335], [690, 340], [701, 344], [711, 349], [720, 355],
  [727, 364], [734, 374], [740, 383], [747, 392], [749, 403], [750, 414], [751, 426],
  [752, 437], [749, 448], [745, 458], [740, 468], [735, 479], [729, 488], [720, 495],
  [712, 503], [702, 508], [691, 512], [680, 516], [669, 517], [658, 517], [647, 517],
  [635, 517], [624, 518], [613, 517], [601, 517], [590, 518], [578, 518], [567, 517],
  [556, 517], [544, 517], [533, 517], [522, 517], [510, 517], [499, 517], [487, 517],
  [476, 517], [465, 517], [453, 517], [442, 517], [431, 517], [419, 517], [408, 517],
  [396, 517], [385, 517], [374, 517], [362, 517], [351, 517], [340, 517], [328, 517],
  [317, 517], [306, 517], [295, 513], [284, 509], [274, 504], [265, 497], [257, 489],
  [249, 481], [242, 473], [238, 462], [234, 451], [230, 441], [229, 430], [229, 418],
  [230, 407]
];
  
  // Suavizado ligero para mantener la forma de la nube
  return suavizarCoordenadas(coordenadasOriginales, 2);
})();



export const modelos: Record<string, [number, number][]> = {
  circulo: modeloCirculo,
  cuadrado: modeloCuadrado,
  triangulo: modeloTriangulo,
  estrella: modeloEstrella,
  flecha: modeloFlecha,
  pacman: modeloPacman,
  infinito: modeloInfinito,
  arbol: modeloArbol,
  nube: modeloNube,
};

export const modeloMontana: [number, number][] = [
  [33, 386],  [55, 364],  [79, 339],  [101, 316], [123, 293],
  [146, 270], [168, 293], [190, 316], [212, 339], [234, 362],
  [257, 385], [279, 362], [301, 339], [323, 316], [345, 293],
  [368, 270], [390, 293], [412, 316], [434, 339], [457, 362],
  [479, 385], [501, 362], [523, 339], [545, 316], [567, 293],
  [590, 270], [612, 293], [634, 316], [656, 339], [679, 362],
  [701, 385], [723, 362], [745, 339], [767, 316], [789, 293],
  [812, 270], [834, 293], [856, 316], [878, 339], [901, 362],
  [923, 385]
];


export const modeloOndas: [number, number][] = Array.from({ length: 100 }, (_, i) => {
  const x = 100 + i * 6;
  const y = 400 + Math.sin(i * 0.3) * 40;
  return [x, Math.round(y)];
});
export const modeloOla: [number, number][] = [
  // 1. Comienza en la parte inferior izquierda y sube hasta la cresta
  [37, 847],
  [194, 691],
  [373, 333],
  [511, 242],
  [648, 215],

  // 2. Conecta con el rizo y baja por su borde exterior
  [844, 291],
  [1024, 564],

  // 3. Dibuja la curva completa del rizo hasta la punta final
  [1007, 595],
  [852, 496],
  [716, 514],
  [651, 633],
  [695, 741],
  [869, 830],
  [1079, 786] // Punto final del trazo
];

export const modeloPunteagudo: [number, number][] = [
  ...interpolarLinea([100, 500], [200, 300], 10),
  ...interpolarLinea([200, 300], [300, 500], 10),
  ...interpolarLinea([300, 500], [400, 300], 10),
  ...interpolarLinea([400, 300], [500, 500], 10),
  ...interpolarLinea([500, 500], [600, 300], 10),
  ...interpolarLinea([600, 300], [700, 500], 10),
  ...interpolarLinea([700, 500], [800, 300], 10),
  ...interpolarLinea([800, 300], [900, 500], 10),
  ...interpolarLinea([900, 500], [1000, 300], 10),
  ...interpolarLinea([1000, 300], [1100, 500], 10),
];

export const modeloCaminoCurv: [number, number][] = Array.from({ length: 120 }, (_, i) => {
  const x = 100 + i * 5;
  const yOndulado = Math.sin(i * 0.25) * 60 * Math.sin(i * 0.1);
  const yInclinado = i * 0.7; // inclinación leve hacia arriba
  const y = 400 + yOndulado - yInclinado;
  return [x, Math.round(y)];
});

export const modeloEspiral: [number, number][] = (() => {
  const puntos: [number, number][] = [];
  const centroX = 400;
  const centroY = 350;
  const vueltas = 4;
  const puntosTotales = 200;
  const separacion = 3;

  for (let i = 0; i < puntosTotales; i++) {
    const angulo = i * (Math.PI * 2 * vueltas) / puntosTotales;
    const radio = i * separacion / puntosTotales * 100;
    const x = centroX + radio * Math.cos(angulo);
    const y = centroY + radio * Math.sin(angulo);
    puntos.push([Math.round(x), Math.round(y)]);
  }

  return puntos;
})();

export const modeloCurvasE: [number, number][] = [
[216, 147], [103, 175], [21, 256], [5, 371], [28, 483], [54, 596], [31, 708], [94, 675], [88, 558],
[62, 446], [46, 328], [101, 226], [213, 191], [330, 214], [293, 277], [183, 319], [211, 411], [328, 417],
[252, 458], [196, 543], [281, 599], [347, 633], [244, 675], [224, 773], [334, 799], [454, 793], [575, 786],
[641, 695], [630, 574], [624, 453], [643, 332], [719, 226], [838, 191], [956, 231], [929, 335], [808, 359],
[723, 451], [815, 524], [906, 585], [791, 617], [812, 718], [930, 719], [1024, 776], [1002, 872], [881, 878],
[760, 875], [639, 872], [518, 869], [397, 872], [276, 878], [159, 891], [214, 926], [334, 919], [454, 916],
[575, 916], [696, 919], [817, 921], [938, 922], [1050, 890], [1070, 780], [995, 696], [879, 672], [838, 644],
[942, 608], [902, 510], [792, 477], [815, 401], [928, 379], [1012, 308], [982, 199], [879, 151], [762, 159],
[663, 219], [603, 315], [584, 431], [587, 551], [600, 667], [545, 746], [424, 762], [303, 768], [182, 774],
];


export const modeloDobleEspiral: [number, number][] = (() => {
  const puntos: [number, number][] = [];

  const vueltas = 3;
  const puntosPorEspiral = 180;
  const separacion = 3;

  const centroIzqX = 250;
  const centroDerX = 850;
  const centroY = 350;

  const espiralDerecha: [number, number][] = [];

  // Espiral izquierda (centro hacia afuera)
  for (let i = 0; i < puntosPorEspiral; i++) {
    const angulo = i * (Math.PI * 2 * vueltas) / puntosPorEspiral;
    const radio = (i * separacion / puntosPorEspiral) * 100;
    const x = centroIzqX + radio * Math.cos(angulo);
    const y = centroY + radio * Math.sin(angulo);
    puntos.push([Math.round(x), Math.round(y)]);
  }

  // Generar espiral derecha por separado para conocer el primer punto
  for (let i = puntosPorEspiral - 1; i >= 0; i--) {
    const angulo = i * (Math.PI * 2 * vueltas) / puntosPorEspiral + Math.PI;
    const radio = (i * separacion / puntosPorEspiral) * 100;
    const x = centroDerX + radio * Math.cos(angulo);
    const y = centroY + radio * Math.sin(angulo);
    espiralDerecha.push([Math.round(x), Math.round(y)]);
  }

  // Línea de conexión directa entre el final del espiral izquierdo y el inicio del derecho
  const puntoFinalIzq = puntos[puntos.length - 1];
  const puntoInicioDer = espiralDerecha[0];
  const pasosConexion = 20;
  for (let i = 1; i <= pasosConexion; i++) {
    const t = i / pasosConexion;
    const x = Math.round(puntoFinalIzq[0] + (puntoInicioDer[0] - puntoFinalIzq[0]) * t);
    const y = Math.round(puntoFinalIzq[1] + (puntoInicioDer[1] - puntoFinalIzq[1]) * t);
    puntos.push([x, y]);
  }

  // Añadir espiral derecha
  puntos.push(...espiralDerecha);

  return puntos;
})();



// Escala multiplicada (1.5x por ejemplo)
export const modeloZigzagEspiral: [number, number][] = [
  // 1) Zig-zag (3 picos) más grandes
  ...interpolarLinea([150, 825], [300, 645], 10),  // ➚
  ...interpolarLinea([300, 645], [450, 825], 10),  // ➘
  ...interpolarLinea([450, 825], [600, 645], 10),  // ➚
  ...interpolarLinea([600, 645], [750, 825], 10),  // ➘

  // 2) Subida más larga hasta la “meseta”
  ...interpolarLinea([750, 825], [750, 480], 12),

  // 3) Tramo oblicuo más largo hacia la base del espiral
  ...interpolarLinea([750, 480], [975, 630], 14),

  // 4) Espiral exterior → interior (giro horizontal a la izquierda, más grande)
  ...generarEspiral([1200, 630], 210, 2.75),
];



// Mapa de modelos exportado
export const modelosTrazado: Record<string, [number, number][]> = {
  montaña: modeloMontana,
  ondas: modeloOndas,
  ola: modeloOla,
  punteagudo: modeloPunteagudo,
  caminocurva: modeloCaminoCurv,
  espiral: modeloEspiral,
  curvasE: modeloCurvasE,
  doble_espiral: modeloDobleEspiral,
  zigzag_espiral: modeloZigzagEspiral,
};