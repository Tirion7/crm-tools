import { Router, Request, Response } from 'express';
import { supabase } from '../supabase';

const router = Router();

router.post('/', async (req: Request, res: Response) => {
  const { trip_id, order_id } = req.body;

  if (!trip_id || !order_id) {
    return res.status(400).json({ error: 'trip_id and order_id are required' });
  }

  // Idempotency: return existing match if already created
  const { data: existing } = await supabase
    .from('matches')
    .select('id, status')
    .eq('trip_id', trip_id)
    .eq('order_id', order_id)
    .maybeSingle();

  if (existing) {
    return res.status(409).json({ error: 'Match already exists', match: existing });
  }

  const { data: match, error: matchError } = await supabase
    .from('matches')
    .insert({ trip_id, order_id, status: 'pending' })
    .select()
    .single();

  if (matchError) return res.status(500).json({ error: matchError.message });

  // Mark order as matched so it disappears from the feed
  await supabase
    .from('orders')
    .update({ status: 'matched' })
    .eq('id', order_id);

  return res.status(201).json(match);
});

export default router;
