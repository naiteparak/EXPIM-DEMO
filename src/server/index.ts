import { existsSync } from 'node:fs';
import { loadEnvFile } from 'node:process';
import express from 'express';
import { api } from './routes/api';
import { inventory } from './services/inventory';
import { createServer } from 'node:http';
if (existsSync('.env')) loadEnvFile('.env');
if (process.argv.includes('--demo')) process.env.DB = ':memory:';
const app = express();
const server = createServer(app);
const dev = process.argv.includes('--dev');
app.use('/api', api(inventory(process.env.DB || 'expim.sqlite')));
if (dev) {
  const { createServer: createVite } = await import('vite');
  const vite = await createVite({
    server: { middlewareMode: true, hmr: { server } },
  });
  app.use(vite.middlewares);
} else app.use(express.static('dist'));
const preferredPort = Number(process.env.PORT || (dev ? 5173 : 4173));
if (
  !Number.isInteger(preferredPort) ||
  preferredPort < 0 ||
  preferredPort > 65535
)
  throw new RangeError('PORT должен быть целым числом от 0 до 65535.');
let port = preferredPort;
const host = '127.0.0.1';
function onBindError(error: NodeJS.ErrnoException) {
  if (error.code !== 'EADDRINUSE' || port === 0) throw error;
  console.warn('Порт ' + port + ' занят. Выбираю свободный порт…');
  port = port < 65535 && port - preferredPort < 9 ? port + 1 : 0;
  server.listen(port, host);
}
server.on('error', onBindError);
server.once('listening', () => {
  server.off('error', onBindError);
  const address = server.address();
  if (address && typeof address !== 'string') {
    const mode = process.env.DB === ':memory:' ? 'Демо EXPIM' : 'EXPIM';
    console.log(mode + ' → http://' + host + ':' + address.port);
  }
});
server.listen(port, host);
