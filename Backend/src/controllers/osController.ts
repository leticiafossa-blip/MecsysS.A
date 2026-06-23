import { Request, Response } from 'express';
import { openDb } from '../database';

export const getAllOS = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as any).user.id; // Pega o ID de quem está logado
    const db = await openDb();
    
    // FILTRA SÓ AS OS DESTE USUÁRIO
    const orders = await db.all(`
      SELECT * FROM orders 
      WHERE user_id = ?
      ORDER BY 
        CASE status WHEN 'PENDENTE' THEN 1 ELSE 2 END,
        CASE priority WHEN 'ALTA' THEN 1 WHEN 'MÉDIA' THEN 2 ELSE 3 END,
        created_at DESC
    `, [userId]);
    
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: "Erro interno no servidor ao buscar as OS." });
  }
};

export const createOS = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as any).user.id; // Pega o ID de quem está logado
    const { title, description, equipment, priority } = req.body;
    const db = await openDb();
    
    // INSERE A OS AMARRADA AO USUÁRIO
    const result = await db.run(
      'INSERT INTO orders (user_id, title, description, equipment, priority) VALUES (?, ?, ?, ?, ?)',
      [userId, title, description, equipment, priority || 'BAIXA']
    );
    res.status(201).json({ id: result.lastID, title, status: 'PENDENTE' });
  } catch (error) {
    res.status(500).json({ error: "Erro ao salvar a OS no banco de dados." });
  }
};

export const updateOSStatus = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as any).user.id;
    const { id } = req.params;
    const { status, technician_notes } = req.body; 
    
    const db = await openDb();
    const resolved_at = status === 'CONCLUIDA' ? new Date().toISOString() : null;

    // ATUALIZA SÓ SE FOR DO USUÁRIO LOGADO
    await db.run(
      'UPDATE orders SET status = ?, technician_notes = ?, resolved_at = ? WHERE id = ? AND user_id = ?', 
      [status, technician_notes, resolved_at, id, userId]
    );
    res.json({ message: `OS ${id} atualizada para ${status}` });
  } catch (error) {
    res.status(500).json({ error: "Erro ao atualizar a OS." });
  }
};

export const deleteOS = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as any).user.id;
    const { id } = req.params;
    const db = await openDb();
    
    // DELETA SÓ SE FOR DO USUÁRIO LOGADO
    await db.run('DELETE FROM orders WHERE id = ? AND user_id = ?', [id, userId]);
    res.json({ message: `OS ${id} deletada com sucesso.` });
  } catch (error) {
    res.status(500).json({ error: "Erro ao deletar a OS." });
  }
};