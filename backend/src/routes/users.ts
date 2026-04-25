import { Router, Request, Response } from 'express';
import { supabase } from '../supabase';

const router = Router();

// Called on every app open — registers new users or returns existing record
router.post('/upsert', async (req: Request, res: Response) => {
  const { telegram_id, full_name } = req.body;

  if (!telegram_id || !full_name) {
    return res.status(400).json({ error: 'telegram_id and full_name are required' });
  }

  const { data, error } = await supabase
    .from('users')
    .upsert(
      { telegram_id: Number(telegram_id), full_name },
      { onConflict: 'telegram_id', ignoreDuplicates: false }
    )
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  return res.json(data);
});

export default router;
