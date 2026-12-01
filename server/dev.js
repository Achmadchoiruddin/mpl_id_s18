import { spawn } from 'node:child_process';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectDirectory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const apiPort = Number(process.env.MPL_DEV_API_PORT || 3001);
const webPort = Number(process.env.PORT || 3000);

if (!Number.isInteger(apiPort) || apiPort < 1 || apiPort > 65535) {
  throw new Error('MPL_DEV_API_PORT must be a valid TCP port.');
}

const isPortInUse = (port) => new Promise((resolve) => {
  const socket = net.createConnection({ host: '127.0.0.1', port });
  socket.setTimeout(1000);
  socket.once('connect', () => {
    socket.destroy();
    resolve(true);
  });
  socket.once('timeout', () => {
    socket.destroy();
    resolve(false);
  });
  socket.once('error', () => resolve(false));
});

const isWhatsAppApiAvailable = async () => {
  try {
    const response = await fetch(`http://127.0.0.1:${apiPort}/api/whatsapp-bot/status`, {
      signal: AbortSignal.timeout(1500)
    });
    if (!response.ok) return false;
    const status = await response.json();
    return typeof status.status === 'string' && typeof status.isConnected === 'boolean';
  } catch {
    return false;
  }
};

const children = [];
let isStopping = false;

const stop = (exitCode) => {
  if (isStopping) return;
  isStopping = true;
  process.exitCode = exitCode;
  for (const child of children) {
    if (child.exitCode !== null) continue;
    if (child.connected) {
      child.send('shutdown');
      const forceStopTimer = setTimeout(() => {
        if (child.exitCode === null) child.kill();
      }, 5000);
      forceStopTimer.unref();
    } else {
      child.kill();
    }
  }
};

const startChild = (args, env, withIpc = false) => {
  const child = spawn(process.execPath, args, {
    cwd: projectDirectory,
    env,
    stdio: withIpc ? ['inherit', 'inherit', 'inherit', 'ipc'] : 'inherit'
  });
  children.push(child);
  child.on('error', (error) => {
    console.error('[dev] Failed to start process:', error.message);
    stop(1);
  });
  child.on('exit', (code, signal) => {
    if (isStopping) return;
    console.error(`[dev] Process stopped (${signal || code}).`);
    stop(code || 1);
  });
  return child;
};

process.on('SIGINT', () => stop(0));
process.on('SIGTERM', () => stop(0));

if (await isPortInUse(apiPort)) {
  if (!await isWhatsAppApiAvailable()) {
    throw new Error(
      `Port ${apiPort} is already in use by a service that is not the WhatsApp API. Set MPL_DEV_API_PORT to another free port.`
    );
  }
  console.log(`[dev] Reusing WhatsApp API server on port ${apiPort}.`);
} else {
  startChild(['server.js'], {
    ...process.env,
    PORT: String(apiPort),
    MPL_DEV_API_PORT: String(apiPort),
    MPL_DEV_WEB_PORT: String(webPort)
  }, true);
}

if (await isPortInUse(webPort)) {
  console.log(`[dev] Reusing existing web app on port ${webPort}.`);
} else {
  startChild(
    [
      path.join(projectDirectory, 'node_modules', 'vite', 'bin', 'vite.js'),
      `--port=${webPort}`,
      '--strictPort',
      '--host=0.0.0.0'
    ],
    { ...process.env, MPL_DEV_API_PORT: String(apiPort) }
  );
}
