import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

import tripsRouter from './routes/trips';
import ordersRouter from './routes/orders';
import matchesRouter from './routes/matches';
import usersRouter from './routes/users';

dotenv.config();

const app = express();
const PORT = process.env.PORT ?? 3000;

app.use(cors());
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'NeighborLink API' });
});

app.use('/users', usersRouter);
app.use('/trips', tripsRouter);
app.use('/orders', ordersRouter);
app.use('/matches', matchesRouter);

app.listen(PORT, () => {
  console.log(`NeighborLink backend listening on port ${PORT}`);
});

export default app;
