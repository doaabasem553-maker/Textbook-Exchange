import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

function issueToken(user) {
  return jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

export async function register(req, res) {
  const { name, email, password, campus } = req.body;
  if (!name || !email || !password || !campus) return res.status(400).json({ message: 'Name, university email, password, and campus are required.' });
  if (password.length < 8) return res.status(400).json({ message: 'Use a password with at least 8 characters.' });
  try {
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ name, email, campus, passwordHash });
    return res.status(201).json({ token: issueToken(user), user: { id: user._id, name: user.name, email: user.email, campus: user.campus, role: user.role } });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'An account with this email already exists.' });
    throw error;
  }
}

export async function login(req, res) {
  const user = await User.findOne({ email: String(req.body.email || '').toLowerCase() });
  if (!user || !(await bcrypt.compare(req.body.password || '', user.passwordHash))) return res.status(401).json({ message: 'Email or password is incorrect.' });
  return res.json({ token: issueToken(user), user: { id: user._id, name: user.name, email: user.email, campus: user.campus, role: user.role } });
}

export async function me(req, res) {
  return res.json({ user: { id: req.user._id, name: req.user.name, email: req.user.email, campus: req.user.campus, role: req.user.role } });
}

export async function updateMe(req, res) {
  const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
  const campus = typeof req.body.campus === 'string' ? req.body.campus.trim() : '';
  if (!name || !campus) return res.status(400).json({ message: 'Name and campus are required.' });
  req.user.name = name;
  req.user.campus = campus;
  await req.user.save();
  return res.json({ user: { id: req.user._id, name: req.user.name, email: req.user.email, campus: req.user.campus, role: req.user.role } });
}
