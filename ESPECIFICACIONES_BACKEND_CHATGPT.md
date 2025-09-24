# 🤖 Especificaciones para Backend - Integración con ChatGPT

## 📋 Resumen del Requerimiento

Necesitamos implementar un endpoint en el backend que reciba coordenadas de ejercicios de grafomotricidad y las envíe a ChatGPT para obtener una evaluación inteligente y precisa.

## 🎯 Objetivo

Reemplazar o complementar el sistema de evaluación actual con análisis de ChatGPT que:
- Analice las coordenadas como un experto en terapia ocupacional
- Compare el trazo del usuario con el modelo de referencia
- Proporcione análisis detallado, métricas precisas y sugerencias profesionales

## 🔧 Endpoints Requeridos

### 1. **POST `/api/evaluaciones/chatgpt`**
**Propósito:** Enviar coordenadas a ChatGPT para evaluación

**Request Body:**
```json
{
  "prompt": "string", // Prompt completo para ChatGPT
  "coordenadas": {
    "usuario": {
      "puntos": [{"x": 100, "y": 100}, {"x": 120, "y": 100}, ...],
      "descripcion": "Trazo del usuario con 5 puntos"
    },
    "modelo": {
      "puntos": [{"x": 50, "y": 50}, {"x": 150, "y": 50}, ...],
      "descripcion": "Modelo de referencia con 5 puntos"
    },
    "ejercicio": {
      "tipo": "grafomotricidad",
      "figuraEsperada": "cuadrado",
      "nivel": "básico"
    },
    "contexto": {
      "paciente": "Paciente",
      "sesion": "Sesión actual",
      "fecha": "2025-09-23T21:06:53Z"
    }
  },
  "configuracion": {
    "modelo": "gpt-4",
    "temperatura": 0.3,
    "maxTokens": 1000
  }
}
```

**Response Success (200):**
```json
{
  "success": true,
  "data": "string", // Respuesta JSON de ChatGPT
  "metadata": {
    "tokensUsed": 150,
    "processingTime": 2500,
    "model": "gpt-4"
  }
}
```

**Response Error (400/500):**
```json
{
  "success": false,
  "error": "string",
  "metadata": {
    "processingTime": 1000
  }
}
```

### 2. **GET `/api/evaluaciones/chatgpt/status`**
**Propósito:** Verificar disponibilidad del servicio ChatGPT

**Response:**
```json
{
  "available": true,
  "model": "gpt-4",
  "lastCheck": "2025-09-23T21:06:53Z"
}
```

### 3. **GET `/api/evaluaciones/chatgpt/stats`**
**Propósito:** Obtener estadísticas de uso

**Response:**
```json
{
  "totalEvaluaciones": 150,
  "promedioTiempo": 2500,
  "tokensUsados": 22500,
  "ultimaEvaluacion": "2025-09-23T21:06:53Z"
}
```

## 📝 Prompt Template para ChatGPT

El prompt debe incluir:

```text
Eres un experto en terapia ocupacional y análisis de grafomotricidad pediátrica. 

**TAREA:** Analiza las coordenadas de un ejercicio de grafomotricidad y evalúa la precisión del trazo del usuario comparándolo con el modelo de referencia.

**DATOS DEL EJERCICIO:**
- Tipo: grafomotricidad
- Figura esperada: {figuraEsperada}
- Nivel: {nivel}
- Paciente: {paciente}
- Fecha: {fecha}

**COORDENADAS DEL USUARIO ({cantidadPuntos} puntos):**
{coordenadasUsuario}

**COORDENADAS DEL MODELO ({cantidadPuntos} puntos):**
{coordenadasModelo}

**INSTRUCCIONES DE EVALUACIÓN:**

1. **DETECTA LA FORMA:** Analiza las coordenadas del usuario y determina qué forma geométrica dibujó.

2. **COMPARA CON EL MODELO:** Evalúa qué tan similar es el trazo del usuario al modelo de referencia.

3. **CALCULA MÉTRICAS:**
   - Precisión (0-1): Qué tan exacto es el trazo
   - Cobertura (0-1): Qué porcentaje del modelo está cubierto
   - Similitud (0-1): Qué tan similar es la forma general

4. **IDENTIFICA PROBLEMAS:**
   - Errores en la forma geométrica
   - Problemas de proporción
   - Desviaciones del modelo
   - Fortalezas del trazo

5. **GENERA SUGERENCIAS:** Recomendaciones específicas para mejorar.

**FORMATO DE RESPUESTA (JSON):**
{
  "puntuacion": 85,
  "analisis": "El paciente demostró buena precisión en el trazado del cuadrado. Las esquinas están bien definidas y las proporciones son adecuadas. Se observa una ligera desviación en la esquina superior derecha.",
  "formaDetectada": "cuadrado",
  "precision": 0.85,
  "cobertura": 0.92,
  "sugerencias": [
    "Trabajar en la precisión de las esquinas",
    "Practicar el control del lápiz en líneas rectas",
    "Continuar con ejercicios de formas geométricas básicas"
  ],
  "detalles": {
    "similitud": 0.88,
    "errores": ["Esquina superior derecha ligeramente redondeada"],
    "fortalezas": ["Buenas proporciones", "Esquinas bien definidas", "Trazo continuo"]
  }
}

**IMPORTANTE:**
- Responde SOLO en formato JSON válido
- La puntuación debe ser un número entero entre 0-100
- Las métricas deben ser números entre 0-1
- Sé específico y constructivo en el análisis
- Considera que es un ejercicio pediátrico, sé comprensivo pero preciso
```

## 🔧 Implementación Sugerida

### **Estructura de Archivos:**
```
app/
├── routes/
│   └── evaluacion_chatgpt.py
├── controllers/
│   └── controlador_chatgpt.py
├── services/
│   └── chatgpt_service.py
└── models/
    └── evaluacion_chatgpt.py
```

### **Dependencias Necesarias:**
```python
# requirements.txt
openai>=1.0.0
httpx>=0.24.0
pydantic>=2.0.0
```

### **Variables de Entorno:**
```env
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4
OPENAI_MAX_TOKENS=1000
OPENAI_TEMPERATURE=0.3
```

### **Ejemplo de Implementación (Python/Flask):**

```python
# app/services/chatgpt_service.py
import openai
from typing import Dict, Any
import json

class ChatGPTService:
    def __init__(self):
        self.client = openai.OpenAI(api_key=os.getenv('OPENAI_API_KEY'))
        self.model = os.getenv('OPENAI_MODEL', 'gpt-4')
        self.max_tokens = int(os.getenv('OPENAI_MAX_TOKENS', '1000'))
        self.temperature = float(os.getenv('OPENAI_TEMPERATURE', '0.3'))
    
    async def evaluar_coordenadas(self, prompt: str, configuracion: Dict[str, Any]) -> Dict[str, Any]:
        try:
            response = await self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": "Eres un experto en terapia ocupacional y análisis de grafomotricidad pediátrica."},
                    {"role": "user", "content": prompt}
                ],
                max_tokens=self.max_tokens,
                temperature=self.temperature
            )
            
            return {
                "success": True,
                "data": response.choices[0].message.content,
                "metadata": {
                    "tokensUsed": response.usage.total_tokens,
                    "model": self.model
                }
            }
        except Exception as e:
            return {
                "success": False,
                "error": str(e),
                "metadata": {}
            }

# app/routes/evaluacion_chatgpt.py
from flask import Blueprint, request, jsonify
from app.controllers.controlador_chatgpt import ChatGPTController

chatgpt_bp = Blueprint('chatgpt', __name__, url_prefix='/api/evaluaciones/chatgpt')

@chatgpt_bp.route('', methods=['POST'])
@jwt_required()
def evaluar_con_chatgpt():
    try:
        data = request.get_json()
        
        # Validar datos
        if not data.get('prompt') or not data.get('coordenadas'):
            return jsonify({
                "success": False,
                "error": "Prompt y coordenadas son requeridos"
            }), 400
        
        # Procesar con ChatGPT
        controller = ChatGPTController()
        resultado = controller.evaluar_coordenadas(
            data['prompt'],
            data.get('configuracion', {})
        )
        
        return jsonify(resultado), 200 if resultado['success'] else 500
        
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

@chatgpt_bp.route('/status', methods=['GET'])
@jwt_required()
def verificar_disponibilidad():
    try:
        controller = ChatGPTController()
        disponible = controller.verificar_disponibilidad()
        
        return jsonify({
            "available": disponible,
            "model": os.getenv('OPENAI_MODEL', 'gpt-4'),
            "lastCheck": datetime.utcnow().isoformat()
        }), 200
        
    except Exception as e:
        return jsonify({
            "available": False,
            "error": str(e)
        }), 500

@chatgpt_bp.route('/stats', methods=['GET'])
@jwt_required()
def obtener_estadisticas():
    try:
        controller = ChatGPTController()
        stats = controller.obtener_estadisticas()
        
        return jsonify(stats), 200
        
    except Exception as e:
        return jsonify({
            "error": str(e)
        }), 500
```

## 📊 Consideraciones de Rendimiento

### **Optimizaciones:**
1. **Cache de respuestas:** Cachear evaluaciones similares
2. **Rate limiting:** Limitar requests por usuario/sesión
3. **Timeout:** Configurar timeout para requests a OpenAI
4. **Retry logic:** Reintentar en caso de fallos temporales
5. **Batch processing:** Procesar múltiples evaluaciones en lote

### **Monitoreo:**
1. **Logs detallados:** Registrar todas las interacciones
2. **Métricas:** Tiempo de respuesta, tokens usados, errores
3. **Alertas:** Notificar fallos o límites de API
4. **Dashboard:** Panel de monitoreo de uso

## 🔒 Consideraciones de Seguridad

### **Autenticación:**
- Verificar JWT token en todos los endpoints
- Validar permisos de usuario (terapeuta/admin)
- Rate limiting por usuario

### **Validación:**
- Validar formato de coordenadas
- Limitar tamaño de requests
- Sanitizar inputs antes de enviar a ChatGPT

### **Privacidad:**
- No almacenar coordenadas sensibles
- Logs sin información personal
- Cumplir con políticas de privacidad

## 💰 Consideraciones de Costo

### **Optimización de Tokens:**
- Usar modelos más eficientes cuando sea posible
- Optimizar prompts para reducir tokens
- Implementar cache para evitar evaluaciones duplicadas

### **Monitoreo de Costos:**
- Tracking de tokens usados por usuario/sesión
- Alertas de límites de costo
- Reportes de uso mensual

## 🚀 Plan de Implementación

### **Fase 1: Implementación Básica**
1. Crear endpoints básicos
2. Integración con OpenAI API
3. Validación de respuestas
4. Testing básico

### **Fase 2: Optimización**
1. Implementar cache
2. Rate limiting
3. Monitoreo y logs
4. Testing exhaustivo

### **Fase 3: Producción**
1. Deploy a producción
2. Monitoreo en tiempo real
3. Optimización basada en uso real
4. Documentación completa

## 📞 Contacto

Si necesitas más detalles o tienes preguntas sobre la implementación, por favor contacta al equipo de desarrollo del frontend.

**¡Gracias por implementar esta funcionalidad que mejorará significativamente la precisión de la evaluación!** 🎯
