import { Router } from 'express';
import * as ctrl from '../controllers/eventController.js';
import * as enrollmentCtrl from '../controllers/enrollmentController.js'; 
import { authenticate } from '../middlewares/authMiddleware.js';

const r = Router();


r.get('/',                      ctrl.list);
r.get('/:id',                   ctrl.detail);
r.get('/:id/participants',      ctrl.listParticipants);


r.post('/',                    authenticate, ctrl.create);
r.put('/',                     authenticate, ctrl.update);
r.delete('/:id',               authenticate, ctrl.remove);


r.post('/:id/enrollment',      authenticate, enrollmentCtrl.enroll);
r.delete('/:id/enrollment',    authenticate, enrollmentCtrl.unEnroll);

export default r;

