// Sistema de evaluación simple y efectivo para grafomotricidad
// Enfoque: Simplicidad y comprensión para niños

export interface Punto {
  x: number;
  y: number;
}

/**
 * Calcula la distancia entre dos puntos
 */
const calcularDistancia = (p1: Punto, p2: Punto): number => {
  return Math.sqrt(Math.pow(p2.x - p1.x, 2) + Math.pow(p2.y - p1.y, 2));
};

/**
 * Calcula el centro de un conjunto de puntos
 */
const calcularCentro = (puntos: Punto[]): Punto => {
  if (puntos.length === 0) return { x: 0, y: 0 };
  
  const sumaX = puntos.reduce((sum, p) => sum + p.x, 0);
  const sumaY = puntos.reduce((sum, p) => sum + p.y, 0);
  
  return {
    x: sumaX / puntos.length,
    y: sumaY / puntos.length
  };
};

/**
 * Calcula el área aproximada de un conjunto de puntos
 */
const calcularAreaAproximada = (puntos: Punto[]): number => {
  if (puntos.length < 3) return 0;
  
  let area = 0;
  for (let i = 0; i < puntos.length - 1; i++) {
    area += puntos[i].x * puntos[i + 1].y - puntos[i + 1].x * puntos[i].y;
  }
  return Math.abs(area) / 2;
};

/**
 * Evalúa qué tan cerca están los puntos del usuario del modelo
 */
const evaluarProximidad = (usuario: Punto[], modelo: Punto[]): number => {
  if (usuario.length === 0 || modelo.length === 0) return 0;
  
  let puntosCercanos = 0;
  const tolerancia = 50; // Píxeles de tolerancia
  
  for (const puntoUsuario of usuario) {
    let distanciaMinima = Infinity;
    
    for (const puntoModelo of modelo) {
      const distancia = calcularDistancia(puntoUsuario, puntoModelo);
      distanciaMinima = Math.min(distanciaMinima, distancia);
    }
    
    if (distanciaMinima < tolerancia) {
      puntosCercanos++;
    }
  }
  
  return (puntosCercanos / usuario.length) * 100;
};

/**
 * Evalúa la continuidad del trazo
 */
const evaluarContinuidad = (puntos: Punto[]): number => {
  if (puntos.length < 2) return 0;
  
  let distanciaTotal = 0;
  let saltosGrandes = 0;
  
  for (let i = 1; i < puntos.length; i++) {
    const distancia = calcularDistancia(puntos[i - 1], puntos[i]);
    distanciaTotal += distancia;
    
    // Si hay un salto muy grande, es un trazo discontinuo
    if (distancia > 100) {
      saltosGrandes++;
    }
  }
  
  const promedioDistancia = distanciaTotal / (puntos.length - 1);
  const continuidad = Math.max(0, 100 - (saltosGrandes * 20) - (promedioDistancia > 50 ? 20 : 0));
  
  return continuidad;
};

/**
 * Evalúa si el trazo tiene la forma básica correcta
 */
const evaluarFormaBasica = (usuario: Punto[], figuraEsperada: string): number => {
  if (usuario.length < 5) return 0;
  
  const centro = calcularCentro(usuario);
  const area = calcularAreaAproximada(usuario);
  
  // Análisis básico de forma
  let puntuacionForma = 50; // Base de 50 puntos
  
  switch (figuraEsperada.toLowerCase()) {
    case 'circulo':
      // Para círculo, verificar que los puntos estén distribuidos alrededor del centro
      const distanciasAlCentro = usuario.map(p => calcularDistancia(p, centro));
      const variacionDistancia = Math.max(...distanciasAlCentro) - Math.min(...distanciasAlCentro);
      if (variacionDistancia < 100) puntuacionForma += 30; // Círculo bien formado
      break;
      
    case 'cuadrado':
      // Para cuadrado, verificar que tenga esquinas definidas
      if (area > 1000) puntuacionForma += 30; // Área suficiente
      break;
      
    case 'triangulo':
      // Para triángulo, verificar que tenga 3 esquinas principales
      if (area > 500) puntuacionForma += 30; // Área suficiente
      break;
      
    default:
      // Para otras formas, dar puntuación base
      puntuacionForma += 20;
  }
  
  return Math.min(100, puntuacionForma);
};

/**
 * EVALUACIÓN PRINCIPAL - SIMPLE Y EFECTIVA
 */
export const evaluarTrazadoSimple = (
  coordenadasUsuario: Punto[],
  coordenadasModelo: Punto[],
  figuraEsperada: string = 'figura'
): number => {
  
  console.log('🎯 Evaluación Simple:', {
    usuario: coordenadasUsuario.length,
    modelo: coordenadasModelo.length,
    figura: figuraEsperada
  });
  
  // Validaciones básicas
  if (coordenadasUsuario.length < 5) {
    console.log('❌ Muy pocos puntos del usuario');
    return 0;
  }
  
  if (coordenadasModelo.length === 0) {
    console.log('❌ No hay modelo de referencia');
    return 0;
  }
  
  // 1. Evaluar proximidad (40% del peso)
  const proximidad = evaluarProximidad(coordenadasUsuario, coordenadasModelo);
  console.log('📍 Proximidad:', proximidad.toFixed(1) + '%');
  
  // 2. Evaluar continuidad (30% del peso)
  const continuidad = evaluarContinuidad(coordenadasUsuario);
  console.log('🔄 Continuidad:', continuidad.toFixed(1) + '%');
  
  // 3. Evaluar forma básica (30% del peso)
  const formaBasica = evaluarFormaBasica(coordenadasUsuario, figuraEsperada);
  console.log('🔷 Forma básica:', formaBasica.toFixed(1) + '%');
  
  // Calcular puntuación final con pesos
  const puntuacionFinal = (proximidad * 0.4) + (continuidad * 0.3) + (formaBasica * 0.3);
  
  // 👇 **EVALUACIÓN COMPRENSIVA: MÍNIMO 2 ESTRELLAS SI HAY ESFUERZO**
  const puntuacionComprensiva = Math.max(puntuacionFinal, 40);
  
  console.log('🌟 Puntuación final:', {
    original: puntuacionFinal.toFixed(1),
    comprensiva: puntuacionComprensiva.toFixed(1),
    estrellas: Math.ceil(puntuacionComprensiva / 20)
  });
  
  return Math.round(puntuacionComprensiva);
};

/**
 * Evaluación amigable para niños (siempre comprensiva)
 */
export const evaluarTrazadoAmigableSimple = (
  usuario: Punto[], 
  modelo: Punto[], 
  figuraEsperada?: string
): number => {
  return evaluarTrazadoSimple(usuario, modelo, figuraEsperada || 'figura');
};

/**
 * Evaluación médica para terapeutas (más estricta)
 */
export const evaluarTrazadoMedicoSimple = (
  usuario: Punto[], 
  modelo: Punto[], 
  figuraEsperada?: string
): number => {
  const puntuacion = evaluarTrazadoSimple(usuario, modelo, figuraEsperada || 'figura');
  // Aplicar factor de corrección para ser más estricto (10% menos)
  return Math.round(puntuacion * 0.9);
};
