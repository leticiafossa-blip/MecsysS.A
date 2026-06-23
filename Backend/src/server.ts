import express from 'express';
import cors from 'cors';
import { initDb } from './database';
import { register, login } from './controllers/authController';
import { getAllOS, createOS, updateOSStatus, deleteOS } from './controllers/osController';
import { authenticateToken } from './middlewares/authMiddleware';

const app = express();
app.use(cors());
app.use(express.json());

// Rotas Públicas (Autenticação)
app.post('/auth/register', register);
app.post('/auth/login', login);

// Rotas Protegidas (Requerem JWT)
app.get('/os', authenticateToken, getAllOS);
app.post('/os', authenticateToken, createOS);
app.put('/os/:id/status', authenticateToken, updateOSStatus);

// 👇 Rota de exclusão garantida aqui 👇
app.delete('/os/:id', authenticateToken, deleteOS); 

const PORT = 3000;

initDb().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 Servidor rodando na porta ${PORT}`);
  });
});