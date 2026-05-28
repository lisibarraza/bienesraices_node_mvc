import express from "express";
import { formularioLogin, autenticar,cerrarSesion, formularioRegistro, registrar, confirmar, formularioOlvidePassword, resetPassword, comprobarToken, nuevoPassword } from "../controllers/usuarioController.js";

const router = express.Router();

//Routing
router.get('/login', formularioLogin);
router.post('/login', autenticar);

router.get('/registro', formularioRegistro);
router.post('/registro', registrar);

router.get('/confirmar/:token', confirmar)

router.get('/olvide-password', formularioOlvidePassword)
router.post('/olvide-password', resetPassword)

//Almacena el nuevo password
router.get('/olvide-password/:token', comprobarToken)
router.post('/olvide-password/:token', nuevoPassword)

//Cerrar sesión
router.post('/cerrar-sesion', cerrarSesion)

/*router.post('/', function(req, res){
    res.json({msg: 'Respuesta tipo Post'})
});

 //this is another way of doing Routing
router.route('/')
    .get(function(req, res){
        res.json({msg: 'Hola Mundo en express'})
    })
    .post(function(req, res){
        res.json({msg: 'Respuesta tipo Post'})
    })*/

export default router