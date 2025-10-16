import React, { useState } from 'react';
import circulo from '../assets/figuras/circulo.png';
import './ColumnaFiguras.css';

interface ColumnaFigurasProps {
    // Array de URLs o imports de las imágenes a mostrar. Cada imagen genera una columna.
    images?: string[];
    // Tamaño en px (ancho y alto) de cada imagen
    size?: number;
}

const ColumnaFiguras: React.FC<ColumnaFigurasProps> = ({ images = [], size = 100 }) => {
    // Si no se pasan imágenes, usamos cuatro circulos por defecto (mantener compatibilidad visual)
    const imgs = images.length > 0 ? images : [circulo, circulo, circulo, circulo];

    const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

    const clickFigura = (numFigura: number) => {
        if (numFigura > 0) {
            // seleccionar/deseleccionar localmente; cada componente mantiene su propio estado
            setSelectedIndex(() => (numFigura));
        }
    };

    return (
        <div style={{ cursor: 'pointer' }}>
            {imgs.map((src, idx) => (
                <div key={idx} className="columna" onClick={() => clickFigura(idx)}>
                    <div className={`${idx === 0 ? 'primera_figura' : ''} ${selectedIndex === idx ? 'seleccionada' : ''}`.trim()}>
                        <img
                            src={src}
                            alt={`Figura ${idx + 1}`}
                            style={{ width: `${size}px`, height: `${size}px`, display: 'block', marginBottom: '10px' }}
                        />
                    </div>
                </div>
            ))}
        </div>
    );
};

export default ColumnaFiguras;