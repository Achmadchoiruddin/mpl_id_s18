import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs/promises';
import path from 'path';
import express from 'express';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import { createPostgresApi } from './server/postgresApi.js';
import { createTelegramNotificationMiddleware } from './server/telegramNotifications.js';

const telegramNotifications = (env: Record<string, string>): Plugin => ({
  name: 'telegram-admin-notifications',
  configureServer(server) {
    server.middlewares.use(createTelegramNotificationMiddleware(env));
  },
  configurePreviewServer(server) {
    server.middlewares.use(createTelegramNotificationMiddleware(env));
  }
});

const teamLogoDatabase = (): Plugin => {
  const databasePath = path.resolve(import.meta.dirname, '.mpl-data', 'team-logos.json');
  const localApi = express();
  localApi.get('/api/team-logos', async (_request, response) => {
    try {
      response.json(JSON.parse(await fs.readFile(databasePath, 'utf8')));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        response.json({});
        return;
      }
      response.status(500).json({ error: 'Failed to read team logos.' });
    }
  });
  localApi.put('/api/team-logos', express.json({ limit: '20mb' }), async (request, response) => {
    const { teamId, logo } = request.body || {};
    if (typeof teamId !== 'string' || (logo !== null && typeof logo !== 'string')) {
      response.status(400).json({ error: 'Invalid team logo data.' });
      return;
    }
    try {
let logos: Record<string, string> = {};
      try {
        logos = JSON.parse(await fs.readFile(databasePath, 'utf8')) as Record<string, string>;
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
      }
      if (logo === null) delete logos[teamId];
      else logos[teamId] = logo;
      await fs.mkdir(path.dirname(databasePath), { recursive: true });
      await fs.writeFile(databasePath, JSON.stringify(logos, null, 2), 'utf8');
      response.json(logos);
    } catch {
      response.status(500).json({ error: 'Failed to save team logos.' });
    }
  });
  localApi.delete('/api/team-logos', async (_request, response) => {
    try {
      await fs.mkdir(path.dirname(databasePath), { recursive: true });
      await fs.writeFile(databasePath, '{}', 'utf8');
      response.json({});
    } catch {
      response.status(500).json({ error: 'Failed to clear team logos.' });
    }
  });

  return {
    name: 'local-team-logo-fallback',
    configureServer(server) {
      server.middlewares.use(localApi as any);
    },
    configurePreviewServer(server) {
      server.middlewares.use(localApi as any);
    }
  };
};

const postgresApi = (env: Record<string, string>): Plugin => {
  const api = createPostgresApi(env);
  return {
    name: 'postgres-api',
    configureServer(server) {
      server.middlewares.use(api as any);
    },
    configurePreviewServer(server) {
      server.middlewares.use(api as any);
    }
  };
};

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const whatsappApiProxy = {
    '/api/whatsapp-bot': {
      target: `http://127.0.0.1:${process.env.MPL_DEV_API_PORT || '3001'}`
    },
    '/api/whatsapp-notifications': {
      target: `http://127.0.0.1:${process.env.MPL_DEV_API_PORT || '3001'}`
    }
  };
  return {
    plugins: [
      telegramNotifications(env),
      postgresApi(env),
      teamLogoDatabase(),
      react(),
      tailwindcss()
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    server: {
      port: Number(env.PORT || process.env.PORT || 3000),
      strictPort: true,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true'
        ? null
        : { ignored: ['**/.wwebjs_auth/**'] },
      proxy: {
        '/api/whatsapp-bot': whatsappApiProxy['/api/whatsapp-bot'],
        '/api/whatsapp-notifications': whatsappApiProxy['/api/whatsapp-notifications']
      },
    },
    preview: {
      proxy: whatsappApiProxy
    },
  };
});
