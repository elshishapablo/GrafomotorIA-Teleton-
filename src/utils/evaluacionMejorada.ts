// Sistema de evaluación mejorado para ejercicios de grafomotricidad
// Resuelve los problemas de las coordenadas hardcodeadas y evalúa de forma más inteligente

export interface Punto {
  x: number;
  y: number;
}

export interface Bounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  width: number;
  height: number;
  centerX: number;
  centerY: number;
}

export interface ResultadoEvaluacion {
  puntuacion: number;
  cobertura: number;
  precision: number;
  proporcion: number;
  complejidad: number;
  detalles: {
    toleranciaUsada: number;
    puntosEvaluados: number;
    factorForma: number;
    factorProporcion: number;
  };
}

/**
 * Calcula los límites (bounds) de un conjunto de puntos
 */
export const calcularBounds = (puntos: Punto[]): Bounds => {
  if (puntos.length === 0) {
    return { minX: 0, maxX: 0, minY: 0, maxY: 0, width: 0, height: 0, centerX: 0, centerY: 0 };
  }
  
  const xs = puntos.map(p => p.x);
  const ys = puntos.map(p => p.y);
  
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  
  return {
    minX, maxX, minY, maxY,
    width: maxX - minX,
    height: maxY - minY,
    centerX: (minX + maxX) / 2,
    centerY: (minY + maxY) / 2
  };
};

/**
 * Calcula la distancia euclidiana entre dos puntos
 */
export const calcularDistancia = (p1: Punto, p2: Punto): number => {
  const dx = p1.x - p2.x;
  const dy = p1.y - p2.y;
  return Math.sqrt(dx * dx + dy * dy);
};

/**
 * Calcula la longitud total de un trazo
 */
export const calcularLongitud = (puntos: Punto[]): number => {
  if (puntos.length < 2) return 0;
  
  let longitud = 0;
  for (let i = 1; i < puntos.length; i++) {
    longitud += calcularDistancia(puntos[i], puntos[i - 1]);
  }
  return longitud;
};

/**
 * Calcula el área aproximada de un polígono usando la fórmula shoelace
 */
export const calcularArea = (puntos: Punto[]): number => {
  if (puntos.length < 3) return 0;
  
  let area = 0;
  const n = puntos.length;
  
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    area += puntos[i].x * puntos[j].y;
    area -= puntos[j].x * puntos[i].y;
  }
  
  return Math.abs(area) / 2;
};

/**
 * Normaliza coordenadas del modelo para que se ajusten al área de dibujo del usuario
 */
export const normalizarModelo = (modelo: Punto[], areaUsuario: Bounds): Punto[] => {
  const modeloBounds = calcularBounds(modelo);
  
  // Si el modelo está vacío o el área del usuario es muy pequeña, devolver modelo original
  if (modeloBounds.width === 0 || modeloBounds.height === 0 || 
      areaUsuario.width < 50 || areaUsuario.height < 50) {
    return modelo;
  }
  
  // Calcular factores de escala
  const scaleX = areaUsuario.width / modeloBounds.width;
  const scaleY = areaUsuario.height / modeloBounds.height;
  const scale = Math.min(scaleX, scaleY) * 0.8; // 80% del tamaño máximo para dejar margen
  
  // Centrar el modelo en el área del usuario
  const offsetX = areaUsuario.centerX - modeloBounds.centerX * scale;
  const offsetY = areaUsuario.centerY - modeloBounds.centerY * scale;
  
  return modelo.map(punto => ({
    x: punto.x * scale + offsetX,
    y: punto.y * scale + offsetY
  }));
};

/**
 * Calcula qué porcentaje del modelo está cubierto por el trazo del usuario
 */
export const calcularCobertura = (
  usuario: Punto[], 
  modelo: Punto[], 
  tolerancia: number
): number => {
  if (modelo.length === 0) return 0;
  
  let puntosCubiertos = 0;
  // Muestrear el modelo para eficiencia (máximo 50 puntos)
  const pasoModelo = Math.max(1, Math.floor(modelo.length / 50));
  
  for (let i = 0; i < modelo.length; i += pasoModelo) {
    const puntoModelo = modelo[i];
    const cubierto = usuario.some(puntoUsuario => 
      calcularDistancia(puntoUsuario, puntoModelo) < tolerancia
    );
    if (cubierto) puntosCubiertos++;
  }
  
  return (puntosCubiertos / Math.ceil(modelo.length / pasoModelo)) * 100;
};

/**
 * Valida si las proporciones del trazo del usuario son razonables comparadas con el modelo
 */
export const validarProporcion = (usuario: Punto[], modelo: Punto[]): number => {
  const boundsUsuario = calcularBounds(usuario);
  const boundsModelo = calcularBounds(modelo);
  
  // Evitar división por cero
  if (boundsModelo.width === 0 || boundsModelo.height === 0) return 1.0;
  
  const ratioWidth = boundsUsuario.width / boundsModelo.width;
  const ratioHeight = boundsUsuario.height / boundsModelo.height;
  const ratioPromedio = (ratioWidth + ratioHeight) / 2;
  
  // Más flexible con las proporciones para niños
  if (ratioPromedio < 0.15) return 0.4; // Muy pequeño
  if (ratioPromedio < 0.3) return 0.7;  // Pequeño
  if (ratioPromedio < 0.5) return 0.9;  // Pequeño-mediano
  if (ratioPromedio > 4.0) return 0.5;  // Muy grande
  if (ratioPromedio > 2.5) return 0.8;  // Grande
  
  // Rango óptimo: 0.5 a 2.5
  return 1.0;
};

/**
 * Valida la complejidad del trazo comparada con el modelo
 */
export const validarComplejidad = (usuario: Punto[], modelo: Punto[]): number => {
  const longitudUsuario = calcularLongitud(usuario);
  const longitudModelo = calcularLongitud(modelo);
  
  if (longitudModelo === 0) return 1.0;
  
  const ratioLongitud = longitudUsuario / longitudModelo;
  
  // Más flexible con la longitud para niños
  if (ratioLongitud < 0.2) return 0.6; // Muy corto
  if (ratioLongitud < 0.4) return 0.8; // Corto
  if (ratioLongitud > 5.0) return 0.7; // Muy largo
  if (ratioLongitud > 3.0) return 0.85; // Largo
  
  return 1.0; // Longitud apropiada
};

/**
 * Algoritmo principal de evaluación mejorado
 */
export const evaluarTrazado = (
  coordenadasUsuario: Punto[],
  coordenadasModelo: Punto[],
  tipoEvaluacion: 'amigable' | 'medica' = 'amigable'
): ResultadoEvaluacion => {
  
  console.log('🎯 Iniciando evaluación mejorada:', {
    tipo: tipoEvaluacion,
    usuarioLength: coordenadasUsuario.length,
    modeloLength: coordenadasModelo.length
  });

  // Validaciones básicas
  if (coordenadasUsuario.length < 5) {
    console.log('❌ Muy pocos puntos del usuario');
    return {
      puntuacion: 0,
      cobertura: 0,
      precision: 0,
      proporcion: 0,
      complejidad: 0,
      detalles: { toleranciaUsada: 0, puntosEvaluados: 0, factorForma: 0, factorProporcion: 0 }
    };
  }

  if (coordenadasModelo.length === 0) {
    console.log('❌ No hay modelo de referencia');
    return {
      puntuacion: 0,
      cobertura: 0,
      precision: 0,
      proporcion: 0,
      complejidad: 0,
      detalles: { toleranciaUsada: 0, puntosEvaluados: 0, factorForma: 0, factorProporcion: 0 }
    };
  }

  // 1. Calcular áreas de trabajo
  const boundsUsuario = calcularBounds(coordenadasUsuario);
  const boundsModelo = calcularBounds(coordenadasModelo);
  
  // 2. Normalizar modelo al área del usuario
  const modeloNormalizado = normalizarModelo(coordenadasModelo, boundsUsuario);
  
  // 3. Calcular tolerancias dinámicas
  const tamañoModelo = Math.max(boundsModelo.width, boundsModelo.height);
  const tamañoUsuario = Math.max(boundsUsuario.width, boundsUsuario.height);
  
  // Tolerancia base: 12% del tamaño del modelo (más flexible para niños)
  const toleranciaBase = Math.max(tamañoModelo * 0.12, 40);
  const toleranciaCercania = toleranciaBase * 1.8; // Para detectar proximidad general
  
  console.log('📏 Análisis de tamaño:', {
    tamañoUsuario: tamañoUsuario.toFixed(1),
    tamañoModelo: tamañoModelo.toFixed(1),
    toleranciaBase: toleranciaBase.toFixed(1),
    toleranciaCercania: toleranciaCercania.toFixed(1)
  });

  // 4. Verificar proximidad general
  const estaEnArea = coordenadasUsuario.some(puntoUsuario => 
    modeloNormalizado.some(puntoModelo => 
      calcularDistancia(puntoUsuario, puntoModelo) < toleranciaCercania
    )
  );

  if (!estaEnArea) {
    console.log('❌ El trazo no está en el área general de la figura');
    return {
      puntuacion: 0,
      cobertura: 0,
      precision: 0,
      proporcion: 0,
      complejidad: 0,
      detalles: { toleranciaUsada: toleranciaBase, puntosEvaluados: 0, factorForma: 0, factorProporcion: 0 }
    };
  }

  // 5. Evaluación de precisión
  let sumaDistancias = 0;
  let puntosEvaluados = 0;
  
  // Muestrear puntos del usuario para eficiencia
  const pasoUsuario = Math.max(1, Math.floor(coordenadasUsuario.length / 40));
  
  for (let i = 0; i < coordenadasUsuario.length; i += pasoUsuario) {
    const puntoUsuario = coordenadasUsuario[i];
    let menorDistancia = Infinity;
    
    modeloNormalizado.forEach(puntoModelo => {
      const distancia = calcularDistancia(puntoUsuario, puntoModelo);
      if (distancia < menorDistancia) {
        menorDistancia = distancia;
      }
    });
    
    sumaDistancias += menorDistancia;
    puntosEvaluados++;
  }

  const precision = sumaDistancias / puntosEvaluados;
  
  // 6. Puntuación base
  const maxDistanciaPermitida = toleranciaBase * 1.5;
  let puntuacion = Math.max(0, 100 - (precision / maxDistanciaPermitida) * 100);
  
  console.log('📊 Puntuación base:', {
    precision: precision.toFixed(1),
    maxDistanciaPermitida: maxDistanciaPermitida.toFixed(1),
    puntuacion: puntuacion.toFixed(1)
  });

  // 7. Bonificaciones
  if (coordenadasUsuario.length > 30) puntuacion += 2; // Bonus por detalle
  if (puntuacion > 0 && puntuacion < 40) puntuacion += 10; // Bonus generoso por intentar
  if (puntuacion >= 40 && puntuacion < 70) puntuacion += 5; // Bonus por progreso

  // 8. Análisis de cobertura
  const cobertura = calcularCobertura(coordenadasUsuario, modeloNormalizado, toleranciaBase);
  console.log('📈 Cobertura:', cobertura.toFixed(1) + '%');

  // 9. Factor de forma
  let factorForma = 1.0;
  if (cobertura > 70) factorForma = 1.2;
  else if (cobertura > 50) factorForma = 1.1;
  else if (cobertura > 30) factorForma = 1.05;
  else if (cobertura < 15) factorForma = 0.8;

  puntuacion *= factorForma;

  // 10. Validación de proporción
  const factorProporcion = validarProporcion(coordenadasUsuario, modeloNormalizado);
  puntuacion *= factorProporcion;

  // 11. Validación de complejidad
  const factorComplejidad = validarComplejidad(coordenadasUsuario, modeloNormalizado);
  puntuacion *= factorComplejidad;

  const puntuacionFinal = Math.min(100, Math.round(puntuacion));

  const resultado: ResultadoEvaluacion = {
    puntuacion: puntuacionFinal,
    cobertura,
    precision,
    proporcion: factorProporcion * 100,
    complejidad: factorComplejidad * 100,
    detalles: {
      toleranciaUsada: toleranciaBase,
      puntosEvaluados,
      factorForma,
      factorProporcion
    }
  };

  console.log('🌟 Resultado evaluación mejorada:', resultado);

  return resultado;
};

/**
 * Función de conveniencia para evaluación amigable (para niños)
 */
export const evaluarTrazadoAmigable = (usuario: Punto[], modelo: Punto[]): number => {
  return evaluarTrazado(usuario, modelo, 'amigable').puntuacion;
};

/**
 * Función de conveniencia para evaluación médica (para terapeutas)
 */
export const evaluarTrazadoMedico = (usuario: Punto[], modelo: Punto[]): number => {
  // Para evaluación médica, podemos ser más estrictos
  const resultado = evaluarTrazado(usuario, modelo, 'medica');
  
  // Aplicar factor de corrección para ser más estricto
  const factorEstricto = 0.85; // 15% más estricto
  return Math.round(resultado.puntuacion * factorEstricto);
};


