import React, { useState, useEffect, useRef } from 'react';
import DrawingCanvas from '../components/DrawingCanvas';
import Chat from '../components/Chat';
import Controls from '../components/Controls';
import styles from './Game.module.css';

interface Message {
  user: string;
  text: string;
}

interface DrawingCanvasRef {
  getImageData: () => string | null;
  clearCanvas: () => void;
}

const Game: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [debugInfo, setDebugInfo] = useState<string | null>(null);
  const [color, setColor] = useState('#000000');
  const [lineWidth, setLineWidth] = useState(5);
  const ws = useRef<WebSocket | null>(null);
  const canvasRef = useRef<DrawingCanvasRef>(null);

  useEffect(() => {
    console.log('Creating WebSocket connection...');
    ws.current = new WebSocket('ws://localhost:8080');

    ws.current.onopen = () => {
      console.log('WebSocket connection opened.');
    };

    ws.current.onmessage = (event) => {
      const { type, data } = JSON.parse(event.data);
      if (type === 'chat') {
        setMessages((prevMessages) => [...prevMessages, data]);
      } else if (type === 'debug') {
        setDebugInfo(JSON.stringify(data, null, 2));
      }
    };

    ws.current.onclose = () => {
      console.log('WebSocket connection closed.');
    };

    ws.current.onerror = (error) => {
      console.error('WebSocket error:', error);
    };

    return () => {
      console.log('Closing WebSocket connection...');
      ws.current?.close();
    };
  }, []);

  const handleSendMessage = (text: string) => {
    console.log('handleSendMessage called with text:', text);
    if (ws.current && canvasRef.current) {
      const image = canvasRef.current.getImageData();
      const message = { user: 'You', text, image };
      console.log('Sending message:', message);
      ws.current.send(JSON.stringify({ type: 'chat', data: message }));
      setMessages((prevMessages) => [...prevMessages, message]);
    } else {
      console.error('WebSocket or canvasRef not available.');
      if (!ws.current) {
        console.error('ws.current is null');
      }
      if (!canvasRef.current) {
        console.error('canvasRef.current is null');
      }
    }
  };

  const handleClearCanvas = () => {
    if (canvasRef.current) {
      canvasRef.current.clearCanvas();
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.mainContent}>
        <div className={styles.canvasContainer}>
          <h2 className={styles.title}>Drawing Area</h2>
          <DrawingCanvas ref={canvasRef} color={color} lineWidth={lineWidth} />
          <Controls
            color={color}
            setColor={setColor}
            lineWidth={lineWidth}
            setLineWidth={setLineWidth}
            onClear={handleClearCanvas}
          />
        </div>
      </div>
      <div className={styles.chatContainer}>
        <h2 className={styles.title}>AI Guessing Game</h2>
        <Chat messages={messages.map(msg => ({
          id: Math.random().toString(),
          sender: msg.user,
          text: msg.text
        }))} onSendMessage={handleSendMessage} />
        {debugInfo && (
          <div style={{ marginTop: '20px', padding: '10px', border: '1px solid red', color: 'red' }}>
            <h2>Debug Info:</h2>
            <pre>{debugInfo}</pre>
          </div>
        )}
      </div>
    </div>
  );
};

export default Game;