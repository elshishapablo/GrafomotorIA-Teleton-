import React from 'react';
import { useNavigate } from 'react-router-dom';
//import { useGlobalPaciente } from '../../context/PacienteContext';
import ColumnaFiguras from '../../components/ColumnaFiguras';
import './CopiaFigura.css';

// Sonidos
import next from '../../assets/sonidos/next.mp3';
import error from '../../assets/sonidos/error.mp3';
import dodo from '../../assets/sonidos/dodo.mp3';
import klick from '../../assets/sonidos/klick.mp3';

import { useState } from 'react';

// ================================ Importación de las figuras ==========================
// Figuras pagina 1
// Col1
import linea1 from '../../assets/ejercicios/percepcion-visual/pagina-1/columna-1/1.svg';
import linea2 from '../../assets/ejercicios/percepcion-visual/pagina-1/columna-1/2.svg';
// Col2
import pag1col2fig1 from '../../assets/ejercicios/percepcion-visual/pagina-1/columna-2/1.svg';
import pag1col2fig2 from '../../assets/ejercicios/percepcion-visual/pagina-1/columna-2/2.svg';
// Col3
import pag1col3fig1 from '../../assets/ejercicios/percepcion-visual/pagina-1/columna-3/1.svg';
import pag1col3fig2 from '../../assets/ejercicios/percepcion-visual/pagina-1/columna-3/2.svg';
// Col4
import pag1col4fig1 from '../../assets/ejercicios/percepcion-visual/pagina-1/columna-4/1.svg';
import pag1col4fig2 from '../../assets/ejercicios/percepcion-visual/pagina-1/columna-4/2.svg';
// Col5
import pag1col5fig1 from '../../assets/ejercicios/percepcion-visual/pagina-1/columna-5/1.svg';
import pag1col5fig2 from '../../assets/ejercicios/percepcion-visual/pagina-1/columna-5/2.svg';
// Col6
import pag1col6fig1 from '../../assets/ejercicios/percepcion-visual/pagina-1/columna-6/1.svg';
import pag1col6fig2 from '../../assets/ejercicios/percepcion-visual/pagina-1/columna-6/2.svg';

// figuras pagina 2
// Col1
import pag2col1fig1 from '../../assets/ejercicios/percepcion-visual/pagina-2/columna-1/1.svg';
import pag2col1fig2 from '../../assets/ejercicios/percepcion-visual/pagina-2/columna-1/2.svg';
import pag2col1fig3 from '../../assets/ejercicios/percepcion-visual/pagina-2/columna-1/3.svg';
// Col2
import pag2col2fig1 from '../../assets/ejercicios/percepcion-visual/pagina-2/columna-2/1.svg';
import pag2col2fig2 from '../../assets/ejercicios/percepcion-visual/pagina-2/columna-2/2.svg';
import pag2col2fig3 from '../../assets/ejercicios/percepcion-visual/pagina-2/columna-2/3.svg';
// Col3
import pag2col3fig1 from '../../assets/ejercicios/percepcion-visual/pagina-2/columna-3/1.svg';
import pag2col3fig2 from '../../assets/ejercicios/percepcion-visual/pagina-2/columna-3/2.svg';
import pag2col3fig3 from '../../assets/ejercicios/percepcion-visual/pagina-2/columna-3/3.svg';
// Col4
import pag2col4fig1 from '../../assets/ejercicios/percepcion-visual/pagina-2/columna-4/1.svg';
import pag2col4fig2 from '../../assets/ejercicios/percepcion-visual/pagina-2/columna-4/2.svg';
import pag2col4fig3 from '../../assets/ejercicios/percepcion-visual/pagina-2/columna-4/3.svg';
// Col5
import pag2col5fig1 from '../../assets/ejercicios/percepcion-visual/pagina-2/columna-5/1.svg';
import pag2col5fig2 from '../../assets/ejercicios/percepcion-visual/pagina-2/columna-5/2.svg';
import pag2col5fig3 from '../../assets/ejercicios/percepcion-visual/pagina-2/columna-5/3.svg';
import pag2col5fig4 from '../../assets/ejercicios/percepcion-visual/pagina-2/columna-5/4.svg';


const PercepcionVisual: React.FC = () => {
  // ============================== Definición de las columnas y figuras ==============================
  // Columnas de figuras por página
  const columnas = [
    [
      { images: [linea1, linea2, linea1], size: 120, posicionFiguraCorrecta: 2 },
      { images: [pag1col2fig1, pag1col2fig1, pag1col2fig2], size: 120, posicionFiguraCorrecta: 1 },
      { images: [pag1col3fig1, pag1col3fig2, pag1col3fig1], size: 120, posicionFiguraCorrecta: 2 },
      { images: [pag1col4fig1, pag1col4fig1, pag1col4fig2], size: 120, posicionFiguraCorrecta: 1 },
      { images: [pag1col5fig2, pag1col5fig1, pag1col5fig2], size: 120, posicionFiguraCorrecta: 2 },
      { images: [pag1col6fig1, pag1col6fig1, pag1col6fig2], size: 120, posicionFiguraCorrecta: 1 }
    ],
    [
      { images: [pag2col1fig2, pag2col1fig1, pag2col1fig2, pag2col1fig3], size: 120, posicionFiguraCorrecta: 2 },
      { images: [pag2col2fig3, pag2col2fig1, pag2col2fig2, pag2col2fig3], size: 120, posicionFiguraCorrecta: 3 },
      { images: [pag2col3fig3, pag2col3fig1, pag2col3fig2, pag2col3fig3], size: 120, posicionFiguraCorrecta: 3 },
      { images: [pag2col4fig2, pag2col4fig1, pag2col4fig2, pag2col4fig3], size: 120, posicionFiguraCorrecta: 2 },
      { images: [pag2col5fig3, pag2col5fig1, pag2col5fig2, pag2col5fig3, pag2col5fig4], size: 85, posicionFiguraCorrecta: 3 }
    ]
  ];

  //const { id } = useGlobalPaciente();

  // ============================== Funciones de navegación ==============================
  const [modalError, setModalError] = useState(false);
  const [modalResultados, setModalResultados] = useState(false);
  const [pagina, setPagina] = useState(0);
  const [resetSignal, setResetSignal] = useState(0);
  const navigate = useNavigate();

  const [totalCorrectas, setTotalCorrectas] = useState(0);
  const [totalPreguntas, setTotalPreguntas] = useState(0);

  const audio = new Audio(next);
  const dodoAudio = new Audio(dodo);
  const audioError = new Audio(error);
  const klickAudio = new Audio(klick);

  const siguienteEjercicio = async () => {
    let correctasTotales = 0;
    let totalPreguntas = 0;
    let totalincorrectas = 0;
    validacionesPorPagina.forEach((validaciones) => {
      const correctas = validaciones.filter(v => v).length;
      const total = validaciones.length;
      correctasTotales += correctas;
      totalPreguntas += total;
      totalincorrectas += (total - correctas);
      setTotalCorrectas(correctasTotales);
      setTotalPreguntas(totalPreguntas);
    });

    if (pagina < columnas.length - 1) {
      console.log(totalincorrectas)
      if (totalincorrectas >= 3) {
        audioError.play();
        setModalError(true);
        return;
      } else {
        setPagina((prev) => prev + 1);
        audio.play();
      }
    } else {
      dodoAudio.play();
      setModalResultados(true);
    }
  };

  const irAlHome = () => {
    klickAudio.play();
    navigate('/actividades');
  }

  const reiniciarActividad = () => {
    klickAudio.play();
    setModalError(false);
    setPagina(0);
    setValidacionesPorPagina([]);
    setResetSignal((s) => s + 1);
  };

  // ============================== Funciones de validación ==============================
  const [validacionesPorPagina, setValidacionesPorPagina] = useState<(boolean | undefined)[][]>([]);

  const manejarValidacion = (paginaIndex: number, figuraIndex: number, esValido: boolean) => {
    setValidacionesPorPagina((prev) => {
      const nuevo = [...prev];
      
      if (!nuevo[paginaIndex]) {
        nuevo[paginaIndex] = [];
      }

      nuevo[paginaIndex][figuraIndex] = esValido;

      return nuevo;
    });
  };

  // Verificar si la página actual está completa
  const validacionesPaginaActual = validacionesPorPagina[pagina] || [];
  const paginaCompleta = validacionesPaginaActual.length === columnas[pagina].length && !validacionesPaginaActual.includes(undefined);

  return (
    <div style={{ display: 'flex', justifyContent: 'center', backgroundColor: '#ffffffff', minHeight: '100vh', alignItems: 'center', overflow: 'scroll', width: '100%' }}>

      {/* Botón "Salir" del ejercicio arriba a la izquierda */}
      <button
        className="home-btn"
        onClick={irAlHome}
        style={{
          position: 'fixed',
          top: '20px',
          left: '20px',
          zIndex: 1000
        }}
      >
        Salir
      </button>

      {/* Columna de imagenes: fila horizontal con scroll en pantallas pequeñas/tablet */}
      <div style={{
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'flex-start',
        gap: '50px',
        padding: '10px',
        width: '100%',
        overflowX: 'auto',
        overflowY: 'hidden',
        WebkitOverflowScrolling: 'touch'
      }}>
        {columnas[pagina].map((columna, idx) => (
          <div key={`${pagina}-${idx}`} style={{ flex: '0 0 auto' }}>
            <ColumnaFiguras
              images={columna.images}
              size={columna.size}
              posicionFiguraCorrecta={columna.posicionFiguraCorrecta}
              onValidacion={(esValido) => manejarValidacion(pagina, idx, esValido)}
              resetSignal={resetSignal}
            />
          </div>
        ))}
      </div>

      {/* Botón "Siguiente" arriba a la derecha */}
      {
        paginaCompleta && (
          <button
            className="guardar-btn"
            onClick={siguienteEjercicio}
            style={{
              position: 'fixed',
              top: '20px',
              right: '20px',
              zIndex: 1000
            }}
          >
            Siguiente Página
          </button>
        )
      }

      {/*Modal de error*/}
      {
        modalError

        &&

        <div className='modal'>
          <div className='modal-contenido-pacientes'>
            <h3>¡Oh no! Has cometido el máximo de 3 errores en esta actividad.</h3>
            <div className="campo">
              ¡Pero no te desanimes! Puedes volver a intentarlo de nuevo, ¿quieres regresar a la pantalla de actividades o volver a intentarlo?
            </div>

            <div className="modal-acciones">
              <button style={{ backgroundColor: "red", color: "white" }} onClick={reiniciarActividad}>Volver a iniciar</button>
              <button style={{ backgroundColor: "gray", color: "white" }} onClick={irAlHome}>Salir</button>
            </div>
          </div>
        </div>
      }

      {/*Modal de resultados*/}
      {
        modalResultados

        &&

        <div className='modal'>
          <div className='modal-contenido-pacientes'>
            <h3>¡Felicitaciones por completar la actividad!</h3>
            <div className="campo">
              Has respondido correctamente {totalCorrectas} de {totalPreguntas} preguntas.
            </div>
            <div className="modal-acciones">
              <button style={{ backgroundColor: "red", color: "white" }} onClick={irAlHome}>Salir</button>
            </div>
          </div>
        </div>
      }

    </div>
  );
};

export default PercepcionVisual;