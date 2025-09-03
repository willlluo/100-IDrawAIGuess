import React, { useRef, useEffect, useImperativeHandle, forwardRef } from 'react';
import styles from './DrawingCanvas.module.css';

interface DrawingCanvasProps {
  color: string;
  lineWidth: number;
}

interface DrawingCanvasRef {
  getImageData: () => string | null;
  clearCanvas: () => void;
}

const DrawingCanvas = forwardRef<DrawingCanvasRef, DrawingCanvasProps>(({ color, lineWidth }, ref) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawing = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext('2d');
    if (!context) return;

    // Fill background with white
    context.fillStyle = 'white';
    context.fillRect(0, 0, canvas.width, canvas.height);

    const startDrawing = (e: MouseEvent) => {
      isDrawing.current = true;
      const { offsetX, offsetY } = e;
      context.beginPath();
      context.moveTo(offsetX, offsetY);
    };

    const draw = (e: MouseEvent) => {
      if (!isDrawing.current) return;
      const { offsetX, offsetY } = e;
      context.lineTo(offsetX, offsetY);
      context.strokeStyle = color;
      context.lineWidth = lineWidth;
      context.stroke();
    };

    const stopDrawing = () => {
      isDrawing.current = false;
    };

    canvas.addEventListener('mousedown', startDrawing);
    canvas.addEventListener('mousemove', draw);
    canvas.addEventListener('mouseup', stopDrawing);
    canvas.addEventListener('mouseout', stopDrawing);

    return () => {
      canvas.removeEventListener('mousedown', startDrawing);
      canvas.removeEventListener('mousemove', draw);
      canvas.removeEventListener('mouseup', stopDrawing);
      canvas.removeEventListener('mouseout', stopDrawing);
    };
  }, [color, lineWidth]);

  useImperativeHandle(ref, () => ({
    getImageData: () => {
      const canvas = canvasRef.current;
      return canvas ? canvas.toDataURL('image/png') : null;
    },
    clearCanvas: () => {
      const canvas = canvasRef.current;
      if (canvas) {
        const context = canvas.getContext('2d');
        if (context) {
          context.clearRect(0, 0, canvas.width, canvas.height);
          context.fillStyle = 'white';
          context.fillRect(0, 0, canvas.width, canvas.height);
        }
      }
    },
  }));

  return (
    <canvas
      ref={canvasRef}
      width={800}
      height={600}
      className={styles.canvas}
    />
  );
});

export default DrawingCanvas;