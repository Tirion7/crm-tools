import { Router, Request, Response } from 'express';
import { supabase } from '../supabase';

const router = Router();

router.post('/', async (req: Request, res: Response) => {
  const { provider_id, destination_type, eta_minutes, max_load } = req.body;

  if (!provider_id || !destination_type || !eta_minutes) {
    return res.status(400).json({ error: 'provider_id, destination_type, and eta_minutes are required' });
  }

  const { data, error } = await supabase
    .from('trips')
    .insert({
      provider_id,
      destination_type,
      eta_minutes: Number(eta_minutes),
      max_load: max_load ? Number(max_load) : null,
      status: 'active',
    })
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  return res.status(201).json(data);
});

export default router;
