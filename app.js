import express from 'express';
import cors    from 'cors';
import dotenv  from 'dotenv';
import userRoutes        from './routes/userRoutes.js';
import eventRoutes       from './routes/eventRoutes.js';
import eventLocationRts  from './routes/eventLocationRoutes.js';

import miscRoutes        from './routes/miscRoutes.js';

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/user', userRoutes);
app.use('/api/event', eventRoutes); 
app.use('/api/event-location', eventLocationRts);
app.use('/api', miscRoutes);

app.use('*', (_req,res)=> res.status(404).json({ message:'Endpoint inexistente' }));

export default app;

