import { Router } from 'express';

const USER = { username: 'admin', password: 'kuttu' };
export const authRouter = Router();

authRouter.post('/login', (req, res) => {
  const { username, password } = req.body || {};
  if (username === USER.username && password === USER.password) {
    req.session.user = 'admin';
    return res.json({ success: true, user: username });
  }
  return res.status(401).json({ error: 'Invalid username or password' });
});

authRouter.post('/logout', (req, res) => {
  req.session.destroy();
  return res.json({ success: true });
});

authRouter.get('/me', (req, res) => {
  if (req.session?.user) return res.json({ user: req.session.user });
  return res.status(401).json({ error: 'Not authenticated' });
});
