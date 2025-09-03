require('dotenv').config();
const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const axios = require('axios');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

const SILICONFLOW_API_KEY = process.env.SILICONFLOW_API_KEY;
const SILICONFLOW_API_URL = 'https://api.siliconflow.cn/v1/chat/completions';

wss.on('connection', (ws) => {
  console.log('Client connected');

  ws.on('message', async (message) => {
    const { type, data } = JSON.parse(message);
    console.log(`Received message: ${type}`);

    if (type === 'draw') {
      // Broadcast the drawing data to all clients except the sender
      wss.clients.forEach((client) => {
        if (client !== ws && client.readyState === WebSocket.OPEN) {
          client.send(JSON.stringify({ type: 'draw', data }));
        }
      });
    } else if (type === 'chat') {
      // Forward user's message to AI and broadcast AI's response
      try {
        const response = await axios.post(
          SILICONFLOW_API_URL,
          {
            model: 'Qwen/Qwen2.5-VL-32B-Instruct',
            messages: [
              {
                role: 'user',
                content: [
                  { type: 'text', text: data.text },
                  { type: 'image_url', image_url: { url: data.image } },
                ],
              },
            ],
          },
          {
            headers: {
              Authorization: `Bearer ${SILICONFLOW_API_KEY}`,
              'Content-Type': 'application/json',
            },
          }
        );

        const aiMessage = {
          user: 'AI',
          text: response.data.choices[0].message.content,
        };

        // Send AI response back to the user
        ws.send(JSON.stringify({ type: 'chat', data: aiMessage }));

      } catch (error) {
        const errorMessage = {
          user: 'AI',
          text: 'Sorry, I encountered an error.',
        };
        ws.send(JSON.stringify({ type: 'chat', data: errorMessage }));

        // Send detailed error for debugging
        const debugMessage = {
          type: 'debug',
          data: error.response ? error.response.data : error.message,
        };
        ws.send(JSON.stringify(debugMessage));
      }
    }
  });

  ws.on('close', () => {
    console.log('Client disconnected');
  });
});

server.listen(8080, () => {
  console.log('Server is listening on port 8080');
});