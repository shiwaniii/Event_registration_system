const router = require('express').Router();
const validate = require('../middleware/validate');
const { authRequired, adminOnly, userOnly } = require('../middleware/auth');

const auth = require('../controllers/authController');
const user = require('../controllers/userController');
const events = require('../controllers/eventController');
const regs = require('../controllers/registrationController');

// auth
router.post('/auth/login',  validate(auth.loginSchema),  auth.login);
router.post('/auth/signup', validate(auth.signupSchema), auth.signup);
router.get ('/auth/me',     authRequired,                auth.me);

// user profile
router.patch('/users/me', authRequired, validate(user.updateSchema), user.updateMe);

// events (public read; admin write)
router.get   ('/events',        events.list);
router.get   ('/events/:id',    events.get);
router.post  ('/events',        authRequired, adminOnly, validate(events.eventSchema), events.create);
router.put   ('/events/:id',    authRequired, adminOnly, validate(events.eventSchema), events.update);
router.delete('/events/:id',    authRequired, adminOnly, events.remove);

// registrations
router.post  ('/events/:eventId/register', authRequired, userOnly, regs.register);
router.get   ('/registrations/me',         authRequired, userOnly, regs.mine);
router.delete('/registrations/:id',        authRequired, userOnly, regs.cancel);

// admin registrations
router.get('/admin/registrations',        authRequired, adminOnly, regs.adminList);
router.get('/admin/registrations/export', authRequired, adminOnly, regs.adminExport);

module.exports = router;
