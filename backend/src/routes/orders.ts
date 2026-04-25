import { Router, Request, Response } from 'express';
import { supabase } from '../supabase';

const router = Router();

router.post('/', async (req: Request, res: Response) => {
  const { requester_id, title, reward_amount } = req.body;

  if (!requester_id || !title) {
    return res.status(400).json({ error: 'requester_id and title are required' });
  }

  const { data, error } = await supabase
    .from('orders')
    .insert({
      requester_id,
      title,
      reward_amount: reward_amount ? Number(reward_amount) : 0,
      status: 'open',
    })
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  return res.status(201).json(data);
});

router.get('/nearby', async (req: Request, res: Response) => {
  const { building_id } = req.query;

  if (!building_id) {
    return res.status(400).json({ error: 'building_id query param is required' });
  }

  // Resolve all user IDs belonging to this building
  const { data: residents, error: residentsError } = await supabase
    .from('users')
    .select('id')
    .eq('building_id', building_id as string);

  if (residentsError) return res.status(500).json({ error: residentsError.message });

  const residentIds = (residents ?? []).map((u) => u.id);
  if (residentIds.length === 0) return res.json([]);

  const { data, error } = await supabase
    .from('orders')
    .select(`
      id,
      title,
      reward_amount,
      status,
      created_at,
      requester:users!requester_id (
        full_name,
        trust_score
      )
    `)
    .in('requester_id', residentIds)
    .eq('status', 'open')
    .order('created_at', { ascending: false });

  if (error) return res.status(500).json({ error: error.message });
  return res.json(data);
});

export default router;
