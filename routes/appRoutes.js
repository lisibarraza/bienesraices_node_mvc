import express from 'express'
import { inicio, categoria, noEncontrado, buscador } from '../controllers/appController.js';
import identificarUsuario from '../middleware/identificarUsuario.js';

const router = express.Router()

router.get('/', identificarUsuario, inicio);
router.get('/categoria/:id', identificarUsuario, categoria);
router.get('/404', identificarUsuario, noEncontrado);
router.post('/buscador', identificarUsuario, buscador);
router.get('/perfil', (req, res) => res.redirect('/mis-propiedades'));

export default router;
