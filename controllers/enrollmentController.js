import * as eventModel from '../models/eventModel.js';
import * as enrollmentModel from '../models/enrollmentModel.js';

const hasStartedOrToday = (startDate) =>
  new Date(startDate).setHours(0,0,0,0) <= new Date().setHours(0,0,0,0);

export const enroll = async (req,res)=>{
  const event = await eventModel.getEvent(req.params.id);
  if (!event) return res.status(404).json({ message:'Evento inexistente' });

  if (hasStartedOrToday(event.start_date))
    return res.status(400).json({ message:'El evento ya ocurrió o es hoy' });
  if (!event.enabled_for_enrollment)
    return res.status(400).json({ message:'Evento no habilitado para inscripción' });

  if (await enrollmentModel.isUserEnrolled(event.id, req.user.id))
    return res.status(400).json({ message:'Ya estás inscripto' });

  const count = await enrollmentModel.countEnrolled(event.id);
  if (count >= event.max_assistance)
    return res.status(400).json({ message:'Capacidad superada' });

  await enrollmentModel.enrollUser(event.id, req.user.id);
  res.status(201).json({ message:'Inscripto con éxito' });
};

export const unEnroll = async (req,res)=>{
  const event = await eventModel.getEvent(req.params.id);
  if (!event) return res.status(404).json({ message:'Evento inexistente' });

  if (hasStartedOrToday(event.start_date))
    return res.status(400).json({ message:'El evento ya ocurrió o es hoy' });

  if (!(await enrollmentModel.isUserEnrolled(event.id, req.user.id)))
    return res.status(400).json({ message:'No estás inscripto' });

  await enrollmentModel.unEnrollUser(event.id, req.user.id);
  res.json({ message:'Te desinscribiste' });
};
