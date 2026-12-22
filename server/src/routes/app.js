import { Router } from 'express';
import auth from '../middleware/auth.js';
import { cloneState } from '../data.js';
import { readUserState, writeUserState } from '../storage.js';

const router = Router();
const snapshots = new Map();
router.use(auth);
async function getState(userId) { return await readUserState(userId, cloneState()); }
router.get('/state', async (req, res) => { try { res.json(await getState(req.user.id)); } catch (error) { console.error(error); res.status(500).json({ message: 'Could not load your saved timetable.' }); } });

router.post('/disrupt', async (req, res) => {
  const message = String(req.body.message || '').trim();
  if (!message) return res.status(400).json({ message: 'Describe the disruption first.' });

  const lower = message.toLowerCase();
  const state = await getState(req.user.id);
  const next = JSON.parse(JSON.stringify(state));
  let affected = [];
  let explanation = '';
  let fix = null;

  if (lower.includes('patil') && (lower.includes('leave') || lower.includes('absent') || lower.includes('unavailable'))) {
    affected = next.timetable.filter(x => x.teacher === 'Patil' && x.slot >= 1);
    explanation = 'Patil is unavailable after 11:00. The affected classes are identified from the timetable.';
  } else if (lower.includes('lab 2') && (lower.includes('pc') || lower.includes('computer') || lower.includes('down'))) {
    affected = next.timetable.filter(x => x.room === 'Lab 2');
    explanation = 'Lab 2 is unavailable, so its scheduled session needs another room.';
  } else if (lower.includes('joshi') && (lower.includes('leave') || lower.includes('absent') || lower.includes('unavailable'))) {
    affected = next.timetable.filter(x => x.teacher === 'Joshi' && x.slot >= 1);
    explanation = 'Joshi is unavailable for the later slot. No safe automatic replacement is available in this small demo dataset.';
  } else {
    return res.json({ understood: false, clarification: 'I could not confidently identify the teacher, room or time affected. Try “Patil is on leave after 11” or “Lab 2 PCs are down today”.', state });
  }

  if (!affected.length) return res.json({ understood: true, affected: [], fix: null, explanation: 'No timetable entries match this disruption.', state });

  const target = affected[0];
  const usedTeachers = next.timetable.filter(x => x.id !== target.id && x.slot === target.slot).map(x => x.teacher);
  const usedRooms = next.timetable.filter(x => x.id !== target.id && x.slot === target.slot).map(x => x.room);
  const teacher = next.teachers.find(t => t !== target.teacher && !usedTeachers.includes(t));
  const room = next.rooms.find(r => !usedRooms.includes(r) && (lower.includes('lab 2') ? r !== 'Lab 2' : true));

  if (teacher && room && !lower.includes('lab 2')) {
    fix = { id: target.id, cls: target.cls, subject: target.subject, oldTeacher: target.teacher, teacher, oldRoom: target.room, room, slot: next.slots[target.slot] };
    const history = snapshots.get(req.user.id) || []; history.push(JSON.parse(JSON.stringify(state))); snapshots.set(req.user.id, history);
    target.teacher = teacher;
    target.room = room;
    target.status = 'changed';
    next.changes.unshift({ id: Date.now(), text: `${target.cls}: ${target.subject} reassigned to ${teacher} · Room ${room}`, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) });
    next.notices.unshift(`${target.cls}: ${target.subject} has been updated to ${teacher}, Room ${room} (${next.slots[target.slot]}).`);
  } else if (room && lower.includes('lab 2')) {
    fix = { id: target.id, cls: target.cls, subject: target.subject, oldTeacher: target.teacher, teacher: target.teacher, oldRoom: target.room, room, slot: next.slots[target.slot] };
    const history = snapshots.get(req.user.id) || []; history.push(JSON.parse(JSON.stringify(state))); snapshots.set(req.user.id, history);
    target.room = room;
    target.status = 'changed';
    next.changes.unshift({ id: Date.now(), text: `${target.cls}: ${target.subject} moved to Room ${room}`, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) });
    next.notices.unshift(`${target.cls}: ${target.subject} is now in Room ${room} (${next.slots[target.slot]}).`);
  }

  await writeUserState(req.user.id, next);
  res.json({ understood: true, affected, fix, explanation, state: next, message: fix ? 'A clash-checked change has been applied.' : 'The disruption was identified, but no safe replacement was found.' });
});

router.post('/undo', async (req, res) => {
  const history = snapshots.get(req.user.id) || [];
  const state = history.length ? history.pop() : await getState(req.user.id);
  snapshots.set(req.user.id, history);
  await writeUserState(req.user.id, state);
  res.json(state);
});
router.post('/reset', async (req, res) => { const state = cloneState(); snapshots.set(req.user.id, []); await writeUserState(req.user.id, state); res.json(state); });

export default router;