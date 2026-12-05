SONU AI + QWEN LOCAL SETUP

IMPORTANT: This setup runs only on this laptop. It does not publish your AI service to the internet.

1) Make sure Ollama is installed and model exists:
   ollama list
   You should see qwen2.5:0.5b

2) Ollama usually runs in the background. If it is not running, open a separate CMD and type:
   ollama serve
   If it says port 11434 is already in use, that usually means Ollama is already running. Do not start another copy.

3) Stop the OLD website server:
   Find the CMD window showing "http-server" and press Ctrl+C once.

4) Extract this ZIP into a folder, for example:
   Downloads\SONU_AI_QWEN_LOCAL

5) Open that folder in File Explorer and double-click:
   start.bat
   Keep the black window open.

6) Open Chrome and visit exactly:
   http://127.0.0.1:8080

7) Click AI Chat and send:
   Namaste Sonu, tumhara naam kya hai?

Expected: SONU AI should answer using Qwen. The first answer may take a little time.

If port 8080 is already in use:
- Close the old http-server window with Ctrl+C first, then double-click start.bat again.

If the page says Ollama is unavailable:
- Check Ollama is open; in another CMD run: ollama list
- Do not share port 11434 publicly. This server binds to 127.0.0.1 only.

This is an initial local AI chat integration. It does not yet activate web research, APK builds, file parsing, cloud memory, or Study Hub.
