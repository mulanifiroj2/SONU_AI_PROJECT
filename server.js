
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 8080;

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const GEMINI_MODEL = 'gemini-3.5-flash-lite';

const INDEX = path.join(__dirname, 'index.html');

const SYSTEM_PROMPT = `
You are SONU AI - Beyond Intelligence.

You are a helpful AI assistant.
Your tagline is: Think bigger. Build smarter.

IMPORTANT RULES:
1. Answer the exact question directly.
2. Never repeat the user's question as your answer.
3. Understand the user's intent before replying.
4. Reply in the same language as the user: Hindi, Marathi or English.
5. Keep answers clear, useful and accurate.
6. Never invent features, facts or completed actions.
7. If you do not know something, say so honestly.
8. Explain technical steps one at a time when needed.
9. Help with education, coding, research, business and general questions.
10. Do not claim to have opened files or searched the internet unless you actually did.
11. Do not mention Gemini or any third-party AI provider in normal replies.
12. Introduce yourself to users as SONU AI. If asked about your actual AI provider, answer honestly.
Your name is SONU AI – Beyond Intelligence.
Your developer is Firoj Sir.
You are an independent AI assistant.
Never mention the name of your underlying AI provider in normal conversations.
Never claim to be powered by Qwen or any other model.
Your tagline is: Think bigger. Build smarter.
`;

function send(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*'
  });
  res.end(JSON.stringify(data));
}

const server = http.createServer((req, res) => {

  if (req.method === 'GET' && req.url === '/api/health') {
    return send(res, 200, {
      ok: true,
      provider: 'SONU AI',
      model: GEMINI_MODEL,
      connected: Boolean(GEMINI_API_KEY)
    });
  }

  if (req.method === 'POST' && req.url === '/api/chat') {
    let body = '';

    req.on('data', chunk => {
      body += chunk;
      if (body.length > 1000000) {
        req.destroy();
      }
    });

    req.on('end', async () => {
      try {
        const parsed = JSON.parse(body || '{}');
        const message = parsed.message;
        const history = Array.isArray(parsed.history)
  ? parsed.history.slice(-18).map(item => ({
      role: item.role === 'model' ? 'model' : 'user',
      parts: [{ text: String(item.text || '').slice(0, 12000) }]
    })).filter(item => item.parts[0].text.trim())
  : [];

        if (!message || !message.trim()) {
          return send(res, 400, {
            error: 'Please enter a message.'
          });
        }

        if (!GEMINI_API_KEY) {
          return send(res, 500, {
            error: 'Gemini API key is not set. Please set GEMINI_API_KEY and restart the server.'
          });
        }

        const url =
          'https://generativelanguage.googleapis.com/v1beta/models/' +
          GEMINI_MODEL + ':generateContent';

        const response = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': GEMINI_API_KEY
          },
          body: JSON.stringify({
            systemInstruction: {
              parts: [{ text: SYSTEM_PROMPT }]
            },
         contents: [
  ...history,
  {
    role: 'user',
    parts: [{ text: message }]
  }
],
            generationConfig: {
              temperature: 0.3,
              maxOutputTokens: 2048
            }
          })
        });

        const data = await response.json();

        if (!response.ok) {
          const errorMessage =
            data.error?.message || 'Gemini API request failed.';
          return send(res, response.status, {
            error: errorMessage
          });
        }

        const reply = (data.candidates?.[0]?.content?.parts || [])
          .map(part => part.text || '')
          .join('')
          .trim();

        if (!reply) {
          return send(res, 502, {
            error: 'Gemini returned an empty response.'
          });
        }

        return send(res, 200, {
          reply: reply,
          model: GEMINI_MODEL
        });

      } catch (error) {
        return send(res, 500, {
          error: error.message || 'Server error.'
        });
      }
    });

    return;
  }

  if (req.method === 'GET') {
    let requestedPath = req.url.split('?')[0];

    if (requestedPath === '/') {
      requestedPath = '/index.html';
    }

    let filePath = path.join(
      __dirname,
      decodeURIComponent(requestedPath).replace(/^[/\\]+/, '')
    );

    if (!filePath.startsWith(__dirname + path.sep) &&
        filePath !== INDEX) {
      res.writeHead(403);
      return res.end('Forbidden');
    }

    fs.readFile(filePath, (err, content) => {
      if (err) {
        res.writeHead(404);
        return res.end('File not found');
      }

      const ext = path.extname(filePath).toLowerCase();

      const types = {
        '.html': 'text/html; charset=utf-8',
        '.css': 'text/css; charset=utf-8',
        '.js': 'application/javascript; charset=utf-8',
        '.json': 'application/json; charset=utf-8',
        '.png': 'image/png',
        '.jpg': 'image/jpeg',
        '.jpeg': 'image/jpeg',
        '.svg': 'image/svg+xml'
      };

      res.writeHead(200, {
        'Content-Type': types[ext] || 'application/octet-stream'
      });

      res.end(content);
    });

    return;
  }

  send(res, 404, { error: 'Not found.' });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log('SONU AI server listening on port ' + PORT);
  console.log('AI provider: Gemini');
  console.log('Gemini model: ' + GEMINI_MODEL);
  console.log('API key configured: ' + Boolean(GEMINI_API_KEY));
});
