import * as eventModel from '../models/eventModel.js';
import * as enrollmentModel from '../models/enrollmentModel.js';
import * as eventLocationModel from '../models/eventLocationModel.js';
import { hasMinLen, isPositiveInt, isPositiveNum } from '../middlewares/validateFields.js';

export const list = async (req, res) => {
  const { limit=10, offset=0, name, startdate, tag } = req.query;
  const data = await eventModel.listEvents({ limit:+limit, offset:+offset, name, startdate, tag });
  res.json(data);
};

export const detail = async (req, res) => {
  const event = await eventModel.getEvent(req.params.id);
  if (!event) return res.status(404).json({ message:'Evento inexistente' });
  res.json(event);
};

const validateEvent = async (ev, update=false) => {
  if (!hasMinLen(ev.name) || !hasMinLen(ev.description))
    throw 'Nombre o descripción inválidos';
  if (!isPositiveInt(ev.duration_in_minutes) || !isPositiveNum(ev.price))
    throw 'Duración o precio inválidos';
  const loc = await eventLocationModel.getEventLocation(ev.id_event_location);
  if (!loc) throw 'Location inexistente';
  if (ev.max_assistance > +loc.max_capacity)
    throw 'max_assistance supera max_capacity de la location';
  if (update && !isPositiveInt(ev.id))
    throw 'ID inválido para update';
};

export const create = async (req, res) => {
  try {
    const body = { ...req.body, id_creator_user: req.user.id };
    await validateEvent(body);
    const created = await eventModel.insertEvent(body);
    res.status(201).json(created);
  } catch (e) {
    res.status(400).json({ message: e.toString() });
  }
};

export const update = async (req, res) => {
  try {
    const body = req.body;
    const original = await eventModel.getEvent(body.id);
    if (!original)  return res.status(404).json({ message:'Evento inexistente' });
    if (original.id_creator_user !== req.user.id)
      return res.status(404).json({ message:'No es tu evento' });

    await validateEvent(body,true);
    const updated = await eventModel.updateEvent(body);
    res.json(updated);
  } catch (e) {
    res.status(400).json({ message:e.toString() });
  }
};

export const remove = async (req, res) => {
  const event = await eventModel.getEvent(req.params.id);
  if (!event || event.id_creator_user !== req.user.id)
    return res.status(404).json({ message:'No es tu evento' });

  const enrolled = await enrollmentModel.countEnrolled(event.id);
  if (enrolled > 0)
    return res.status(400).json({ message:'Hay inscriptos al evento' });

  await eventModel.deleteEvent(event.id);
  res.json({ message:'Evento eliminado' });
};

export const listParticipants = async (req, res) => {
  const event = await eventModel.getEvent(req.params.id);
  if (!event) return res.status(404).json({ message:'Evento inexistente' });
  const list = await enrollmentModel.listParticipants(event.id);
  res.json({ collection:list });
};
