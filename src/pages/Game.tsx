import React, { useState, useEffect, useRef } from 'react';
import DrawingCanvas from '../components/DrawingCanvas';
import Chat from '../components/Chat';

interface Message {
  user: string;
  text: string;
}

const Game: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [debugInfo, setDebugInfo] = useState<string | null>(null);
  const ws = useRef<WebSocket | null>(null);

  useEffect(() => {
    ws.current = new WebSocket('ws://localhost:8080');

    ws.current.onmessage = (event) => {
      const { type, data } = JSON.parse(event.data);
      if (type === 'chat') {
        setMessages((prevMessages) => [...prevMessages, data]);
      } else if (type === 'debug') {
        setDebugInfo(JSON.stringify(data, null, 2));
      }
    };

    return () => {
      ws.current?.close();
    };
  }, []);

  const handleSendMessage = (text: string) => {
    if (ws.current) {
      const message = { user: 'You', text };
      ws.current.send(JSON.stringify({ type: 'chat', data: message }));
      setMessages((prevMessages) => [...prevMessages, message]);
    }
  };

  return (
    <div style={{ display: 'flex' }}>
      <DrawingCanvas />
      <div style={{ marginLeft: '20px' }}>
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