import React, { useRef, useEffect, useState } from 'react';
import Controls from './Controls';

const DrawingCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ws = useRef<WebSocket | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  useEffect(() => {
    ws.current = new WebSocket('ws://localhost:8080');
    ws.current.onmessage = (event) => {
      const { type, data } = JSON.parse(event.data);
      if (type === 'draw') {
        const { x0, y0, x1, y1, color, brushSize } = data;
        const context = getContext();
        if (context) {
          context.beginPath();
          context.moveTo(x0, y0);
          context.lineTo(x1, y1);
          context.strokeStyle = color;
          context.lineWidth = brushSize;
          context.stroke();
          context.closePath();
        }
      }
    };

    return () => {
      ws.current?.close();
    };
  }, []);

  const getContext = () => {
    const canvas = canvasRef.current;
    return canvas ? canvas.getContext('2d') : null;
  };

  useEffect(() => {
    const context = getContext();
    if (context) {
      context.fillStyle = 'white';
      context.fillRect(0, 0, context.canvas.width, context.canvas.height);
    }
  }, []);

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const context = getContext();
    if (context) {
      context.beginPath();
      context.moveTo(e.nativeEvent.offsetX, e.nativeEvent.offsetY);
      setIsDrawing(true);
    }
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const context = getContext();
    if (context) {
      const x0 = e.nativeEvent.offsetX;
      const y0 = e.nativeEvent.offsetY;
      context.lineTo(x0, y0);
      context.stroke();

      const data = {
        x0: e.nativeEvent.offsetX - e.movementX,
        y0: e.nativeEvent.offsetY - e.movementY,
        x1: x0,
        y1: y0,
        color: context.strokeStyle,
        brushSize: context.lineWidth,
      };
      ws.current?.send(JSON.stringify({ type: 'draw', data }));
    }
  };

  const stopDrawing = () => {
    const context = getContext();
    if (context) {
      context.closePath();
      setIsDrawing(false);
    }
  };

  const handleColorChange = (color: string) => {
    const context = getContext();
    if (context) {
      context.strokeStyle = color;
    }
  };

  const handleBrushSizeChange = (size: number) => {
    const context = getContext();
    if (context) {
      context.lineWidth = size;
    }
  };

  const handleErase = () => {
    const context = getContext();
    if (context) {
      context.strokeStyle = 'white';
    }
  };

  const handleClear = () => {
    const context = getContext();
    if (context) {
      context.clearRect(0, 0, context.canvas.width, context.canvas.height);
      context.fillStyle = 'white';
      context.fillRect(0, 0, context.canvas.width, context.canvas.height);
    }
  };

  return (
    <div>
      <canvas
        ref={canvasRef}
        width={800}
        height={600}
        style={{ border: '1px solid black', cursor: 'crosshair' }}
        onMouseDown={startDrawing}
        onMouseMove={draw}
        onMouseUp={stopDrawing}
        onMouseLeave={stopDrawing}
      />
      <Controls
        onColorChange={handleColorChange}
        onBrushSizeChange={handleBrushSizeChange}
        onErase={handleErase}
        onClear={handleClear}
      />
    </div>
  );
};

export default DrawingCanvas;