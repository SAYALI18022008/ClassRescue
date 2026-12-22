import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { createUser, findUserByEmail, writeUserState } from '../storage.js';
import { cloneState } from '../data.js';

const router = Router();
const secret = process.env.JWT_SECRET || 'classrescue-local-demo-secret-change-before-deployment';
const publicUser = user => ({ id: user.id, name: user.name, email: user.email });

router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body || {};
    if (!name?.trim() || !email?.trim() || !password) return res.status(400).json({ message: 'Name, email and password are required.' });
    if (password.length < 8) return res.status(400).json({ message: 'Use a password with at least 8 characters.' });
    const normalizedEmail = email.toLowerCase().trim();
    if (await findUserByEmail(normalizedEmail)) return res.status(409).json({ message: 'An account with this email already exists. Please sign in.' });
    const user = { id: randomUUID(), name: name.trim(), email: normalizedEmail, password: await bcrypt.hash(password, 12), createdAt: new Date().toISOString() };
    await createUser(user);
    await writeUserState(user.id, cloneState());
    const token = jwt.sign(publicUser(user), secret, { expiresIn: '7d' });
    res.status(201).json({ token, user: publicUser(user) });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Could not create account. Check that the server can write to its data folder.' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email?.trim() || !password) return res.status(400).json({ message: 'Enter your email and password.' });
    const user = await findUserByEmail(email.toLowerCase().trim());
    if (!user || !await bcrypt.compare(password, user.password)) return res.status(401).json({ message: 'Email or password is incorrect. If you are new, create an account first.' });
    const token = jwt.sign(publicUser(user), secret, { expiresIn: '7d' });
    res.json({ token, user: publicUser(user) });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Could not sign in. Please try again.' });
  }
});
export default router;
