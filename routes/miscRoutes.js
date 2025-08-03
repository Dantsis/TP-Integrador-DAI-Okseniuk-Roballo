import { Router } from 'express';
import * as c from '../controllers/miscController.js';
const r = Router();

r.get('/province',  c.provinces);
r.get('/location',  c.locations);
r.get('/tag',       c.tags);

export default r;
