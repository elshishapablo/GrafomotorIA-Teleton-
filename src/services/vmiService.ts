// Servicio para evaluación VMI específica con modo debug
import { BASE_URL, getHeaders } from './api';

export interface VMIEvaluarPayload {
  coordenadas_modelo: Array<{ x: number; y: number; stroke?: number; stroke_id?: number }> | Array<Array<{ x: number; y: number; stroke?: number; stroke_id?: number }>>;
  coordenadas_paciente: Array<{ x: number; y: number; t?: number; pressure?: number; stroke?: number; stroke_id?: number }> | Array<Array<{ x: number; y: number; t?: number; pressure?: number; stroke?: number; stroke_id?: number }>>;
  puntos_remuestreo?: number;
  figura_objetivo?: string;
  debug?: boolean;
  client_metrics?: any;
  orientation_expected?: string;
  orientation_target_deg?: number;
  procrustes_align?: boolean;
  dtw?: {
    enabled?: boolean;
    window?: 'sakoe-chiba' | 'itakura' | 'none';
    window_param?: number;
    normalize?: 'path-length' | 'none';
    return_path?: boolean;
    resample_points?: number | null;
    step_pattern?: string;
    multi_stroke_mode?: 'per_stroke_match' | 'concat_jump_penalty';
    stroke_resample_points?: number;
    unmatched_stroke_penalty?: number;
    jump_penalty?: number;
  };
}

export interface VMIEvaluarResult {
  score?: any;
  alignment?: { rotation_deg?: number; [k: string]: any };
  geometria_clinica?: any;
  debug?: { aligned_patient_preview?: any; aligned_model_preview?: any; [k: string]: any };
  [k: string]: any;
}

class VMIService {
  async evaluar(payload: VMIEvaluarPayload): Promise<VMIEvaluarResult> {
    const res = await fetch(`${BASE_URL}/dibujos/vmi-evaluar`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      let errMsg = `Error ${res.status}: ${res.statusText}`;
      try {
        const err = await res.json();
        errMsg = err?.msg || err?.message || errMsg;
      } catch {}
      throw new Error(errMsg);
    }

    const data = await res.json().catch(() => null);
    return (data?.data ?? data ?? {}) as VMIEvaluarResult;
  }
}

export const vmiService = new VMIService();
