import * as model from '../models/eventLocationModel.js';
import { hasMinLen, isPositiveInt } from '../middlewares/validateFields.js';

export const list = async (req,res)=>{
  const { limit=10, offset=0 } = req.query;
  const data = await model.listEventLocations(req.user.id, +limit, +offset);
  res.json(data);
};

export const detail = async (req,res)=>{
  const loc = await model.getEventLocation(req.params.id);
  if (!loc || loc.id_creator_user!==req.user.id)
    return res.status(404).json({ message:'Location inexistente' });
  res.json(loc);
};

const validateLoc = (loc)=>{
  if (!hasMinLen(loc.name) || !hasMinLen(loc.full_address))
    throw 'Nombre o dirección inválidos';
  if (!isPositiveInt(+loc.max_capacity))
    throw 'Capacidad inválida';
};

export const create = async (req,res)=>{
  try{
    const body = { ...req.body, id_creator_user:req.user.id };
    validateLoc(body);
    const created = await model.insertEventLocation(body);
    res.status(201).json(created);
  }catch(e){ res.status(400).json({message:e.toString()}); }
};

export const update = async (req,res)=>{
  try{
    const loc = await model.getEventLocation(req.body.id);
    if (!loc || loc.id_creator_user!==req.user.id)
      return res.status(404).json({ message:'Location inexistente' });
    validateLoc(req.body);
    const updated = await model.updateEventLocation(req.body);
    res.json(updated);
  }catch(e){ res.status(400).json({message:e.toString()}); }
};

export const remove = async (req,res)=>{
  const loc = await model.getEventLocation(req.params.id);
  if (!loc || loc.id_creator_user!==req.user.id)
    return res.status(404).json({ message:'Location inexistente' });
  await model.deleteEventLocation(loc.id);
  res.json({ message:'Location eliminada' });
};
