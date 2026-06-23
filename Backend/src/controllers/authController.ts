import { Request, Response } from 'express';
import { openDb } from '../database';
import jwt from 'jsonwebtoken';

const SECRET = 'mecsys_secret_key'; 

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { username, password } = req.body;
    const db = await openDb();
    await db.run('INSERT INTO users (username, password) VALUES (?, ?)', [username, password]);
    res.status(201).json({ message: 'Usuário criado com sucesso' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao criar usuário' });
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { username, password } = req.body;
    const db = await openDb();
    const user = await db.get('SELECT * FROM users WHERE username = ? AND password = ?', [username, password]);
    
    if (user) {
      // Assina o token embutindo o ID do usuário do banco de dados
      const token = jwt.sign({ id: user.id, username: user.username }, SECRET);
      res.json({ token });
    } else {
      res.status(401).json({ error: 'Credenciais inválidas' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Erro no login' });
  }
};