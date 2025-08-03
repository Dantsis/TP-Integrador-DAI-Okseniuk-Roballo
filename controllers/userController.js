import bcrypt from 'bcrypt';
import { generateToken } from '../utils/jwt.js';
import * as userModel from '../models/userModel.js';
import { isEmail, hasMinLen } from '../middlewares/validateFields.js';

export const register = async (req, res) => {
  const { first_name, last_name, username, password } = req.body;

  if (!hasMinLen(first_name) || !hasMinLen(last_name))
    return res.status(400).json({ message: 'Nombre o apellido inválido' });
  if (!isEmail(username))
    return res.status(400).json({ message: 'Email inválido' });
  if (!hasMinLen(password))
    return res.status(400).json({ message: 'Contraseña inválida' });

  if (await userModel.findByUsername(username))
    return res.status(400).json({ message: 'El usuario ya existe' });

  const hash = await bcrypt.hash(password, 10);
  await userModel.createUser({ first_name, last_name, username, password: hash });
  res.status(201).json({ message: 'Usuario registrado' });
};

export const login = async (req, res) => {
  const { username, password } = req.body;
  if (!isEmail(username))
    return res.status(400).json({ success:false, message:'El email es invalido.', token:'' });

  const user = await userModel.findByUsername(username);
  if (!user) return res.status(401).json({ success:false, message:'Usuario o clave inválida.', token:'' });

  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.status(401).json({ success:false, message:'Usuario o clave inválida.', token:'' });

  const token = generateToken({ id: user.id, username: user.username });
  res.status(200).json({ success:true, message:'', token });
};
