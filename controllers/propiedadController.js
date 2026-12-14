import { unlink } from 'node:fs/promises'
import { validationResult } from 'express-validator'
import { Precio, Categoria, Propiedad, Mensaje, Usuario } from '../models/index.js'
import { esVendedor, formatearFecha } from '../helpers/index.js'

const admin = async (req, res) => {

    //Leer QueryString
    const { pagina: paginaActual } = req.query

    const expresion = /^[1-9]$/

    if(!expresion.test(paginaActual)){
        return res.redirect('/mis-propiedades?pagina=1')
    }

    try{

        const { id } = req.usuario

        //Limites y Offset para el paginador
        const limit = 4
        const offset = ((paginaActual * limit) - limit)

        const propiedades = await Promise.all([
            Propiedad.findAll({
                limit: limit,
                offset: offset,
                where: {
                    usuarioId: id
                },
                include: [
                    {model: Categoria, as: 'categoria' },
                    {model: Precio, as: 'precio' },
                    {model: Mensaje, as: 'mensajes' }
                ],
            }),
            Propiedad.count({
                where: {
                    usuarioId: id
                }
            })
        ])

        res.render('propiedades/admin', {
            pagina: 'Mis Propiedades',
            csrfToken: req.csrfToken(),
            propiedades: propiedades[0],
            total: propiedades[1],
            offset,
            limit,
            paginas: Math.ceil(propiedades[1] / limit),
            paginaActual: Number(paginaActual)  
        })

    }catch(error){
        console.log(error)
    }
}

//Formulario para crear una nueva propiedad
const crear = async (req, res) =>{
    //Consultar Modelo de Precio y Categorías
    const [categorias, precios] = await Promise.all([
        Categoria.findAll(),
        Precio.findAll()
    ])

    res.render('propiedades/crear', {
        pagina: 'Crear Propiedad',
        categorias: categorias,
        precios: precios,
        csrfToken: req.csrfToken(),
        datos: {}
    })
}

const guardar = async (req,res) => {


    //Validación 
    let resultado = validationResult(req)

    if(!resultado.isEmpty()){

        //Consultar Modelo de Precio y Categorías
        const [categorias, precios] = await Promise.all([
            Categoria.findAll(),
            Precio.findAll()
        ])

        return res.render('propiedades/crear',{
            pagina: 'Crear Propiedad',
            csrfToken: req.csrfToken(),
            categorias,
            precios,
            errores: resultado.array(),
            datos: req.body
        })
    }

    //Crear un registro
    const { titulo, descripcion, habitaciones, parqueadero, wc, calle, lat, lng, precio: precioId, categoria: categoriaId } = req.body

    const { id: usuarioId } = req.usuario

    try{
        const propiedadGuardada = await Propiedad.create({
            titulo,
            descripcion, 
            habitaciones, 
            parqueadero, 
            wc,
            calle,
            lat,
            lng,
            precioId,
            categoriaId,
            usuarioId,
            imagen: ''
        })

        const { id } = propiedadGuardada

        res.redirect(`/propiedades/agregar-imagen/${id}`)

    }catch(error){
        console.log(error)
    }

}

const agregarImagen = async (req, res) => {

    const { id } = req.params

    //Validar que la propiedad exista
    const propiedad = await Propiedad.findByPk(id)

    if(!propiedad)
    {
        res.redirect('/mis-propiedades')
    }
    //Validar que la propiedad no esté publicada
    if(propiedad.publicado)
    {
        return res.redirect('/mis-propiedades')
    }

    //Validar que la propiedad pertenece a quien visita esta página
    if(req.usuario.id.toString() !== propiedad.usuarioId.toString())
    {
        return res.redirect('/mis-propiedades')
    }


    res.render('propiedades/agregar-imagen', {
        pagina: `Agregar Imagen: ${propiedad.titulo}`,
        csrfToken: req.csrfToken(),
        propiedad
    })
}

const almacenarImagen = async (req, res, next) =>{
    
    const { id } = req.params

    //Validar que la propiedad exista
    const propiedad = await Propiedad.findByPk(id)

    if(!propiedad)
    {
        res.redirect('/mis-propiedades')
    }
    //Validar que la propiedad no esté publicada
    if(propiedad.publicado)
    {
        return res.redirect('/mis-propiedades')
    }

    //Validar que la propiedad pertenece a quien visita esta página
    if(req.usuario.id.toString() !== propiedad.usuarioId.toString())
    {
        return res.redirect('/mis-propiedades')
    }

    try{
        console.log(req.file.filename)

        //Almacenar Imagen y publicar propiedad
        propiedad.imagen = req.file.filename
        propiedad.publicado = 1

        await propiedad.save()

        return res.status(200).json({ ok: true })

    } catch(error){
        console.log(error)
    }
}

const editar = async (req, res) => {

    const { id } = req.params

    //Validar que la propiedad exista
    const propiedad = await Propiedad.findByPk(id)

    if(!propiedad)
    {
        res.redirect('/mis-propiedades')
    }

    //Revisar que la propiedad pertenece a quien visita esta página
    if(req.usuario.id.toString() !== propiedad.usuarioId.toString())
    {
        return res.redirect('/mis-propiedades')
    }

    //Consultar Modelo de Precio y Categorías
    const [categorias, precios] = await Promise.all([
        Categoria.findAll(),
        Precio.findAll()
    ])

    res.render('propiedades/editar', {
        pagina: `Editar Propiedad: ${propiedad.titulo}`,
        categorias: categorias,
        precios: precios,
        csrfToken: req.csrfToken(),
        datos: propiedad
    })    
}

const guardarCambios = async (req,res) =>{

    //Verificar la validación
    let resultado = validationResult(req)

    if(!resultado.isEmpty()){

        //Consultar Modelo de Precio y Categorías
        const [categorias, precios] = await Promise.all([
            Categoria.findAll(),
            Precio.findAll()
        ])

        return res.render('propiedades/editar', {
            pagina: 'Editar Propiedad 2',
            categorias: categorias,
            precios: precios,
            csrfToken: req.csrfToken(),
            errores: resultado.array(),
            datos: req.body
        }) 
    }
    
    const { id } = req.params

    //Validar que la propiedad exista
    const propiedad = await Propiedad.findByPk(id)

    if(!propiedad)
    {
        res.redirect('/mis-propiedades')
    }

    //Validar que la propiedad pertenece a quien visita esta página
    if(req.usuario.id.toString() !== propiedad.usuarioId.toString())
    {
        return res.redirect('/mis-propiedades')
    }

    //Reescribir el objeto
    try{

        const { titulo, descripcion, habitaciones, parqueadero, wc, calle, lat, lng, precio: precioId, categoria: categoriaId } = req.body

        propiedad.set({
            titulo,
            descripcion,
            habitaciones,
            parqueadero,
            wc,
            calle,
            lat,
            lng,
            precioId,
            categoriaId
        })

        await propiedad.save()

        res.redirect('/mis-propiedades')
        
    } catch(error){
        console.log(error)
    }

}

const eliminar = async (req,res) => {
    
    const { id } = req.params

    //Validar que la propiedad exista
    const propiedad = await Propiedad.findByPk(id)

    if(!propiedad)
    {
        res.redirect('/mis-propiedades')
    }

    //Validar que la propiedad pertenece a quien visita esta página
    if(req.usuario.id.toString() !== propiedad.usuarioId.toString())
    {
        return res.redirect('/mis-propiedades')
    }

    //Eliminar la Propiedad
    try{

        ///Eliminar Imagen asociada si existe
        if (propiedad.imagen) {
            try {
                await unlink(`public/uploads/${propiedad.imagen}`);
                console.log(`Se eliminó la imagen ${propiedad.imagen}`);
            } catch (e) {
                console.log("Imagen no encontrada en disco, continuando eliminación...");
            }
        }

        await propiedad.destroy()

        res.redirect('/mis-propiedades')
    } catch(error){
        console.log(error)
    }
}

//Modificar el estado de una propiedad
const cambiarEstado = async (req, res) => {
    
    const { id } = req.params

    //Validar que la propiedad exista
    const propiedad = await Propiedad.findByPk(id)  
    if(!propiedad)    {
        return res.redirect('/mis-propiedades')
    }

    //Validar que la propiedad pertenece a quien visita esta página
    if(req.usuario.id.toString() !== propiedad.usuarioId.toString())
    {
        return res.redirect('/mis-propiedades')
    }   

    //Actualizar la propiedad
    propiedad.publicado = !propiedad.publicado

    await propiedad.save()

    res.json({
        resultado: 'ok'
    })

}

//Muestra una propiedad
const mostrarPropiedad = async (req, res)=>{

    const { id } = req.params

    //Validar que la propiedad exista
    const propiedad = await Propiedad.findByPk(id,{
        include: [
            {model: Categoria, as: 'categoria' },
            {model: Precio, as: 'precio' }
        ]
    })

    
    if(!propiedad || !propiedad.publicado)
    {
        return res.redirect('/404')
    }


    res.render('propiedades/mostrar',{
        propiedad,
        pagina: propiedad.titulo,
        csrfToken: req.csrfToken(),
        usuario: req.usuario,
        esVendedor: esVendedor(req.usuario?.id, propiedad.usuarioId)
    })
}

const enviarMensaje = async (req, res) => {

    
    const { id } = req.params

    //Validar que la propiedad exista
    const propiedad = await Propiedad.findByPk(id,{
        include: [
            {model: Categoria, as: 'categoria' },
            {model: Precio, as: 'precio' }
        ]
    })

    
    if(!propiedad || !propiedad.publicado)
    {
        return res.redirect('/404')
    }

    //Renderizar error si la validación del mensaje no se cumple
    //Validación 
    let resultado = validationResult(req)

    if(!resultado.isEmpty()){

        return res.render('propiedades/mostrar',{
            propiedad,
            pagina: propiedad.titulo,
            csrfToken: req.csrfToken(),
            usuario: req.usuario,
            esVendedor: esVendedor(req.usuario?.id, propiedad.usuarioId),
            errores: resultado.array(),
        })
    }

    const { mensaje } = req.body
    const { id: propiedadId } = req.params
    const { id: usuarioId } = req.usuario

    console.log(mensaje)
    console.log(propiedadId)
    console.log(usuarioId)

    //Almacenar el mensaje
    await Mensaje.create({
        mensaje: mensaje,
        propiedadId: propiedadId,
        usuarioId: usuarioId
    })


    res.render('propiedades/mostrar',{
        propiedad,
        pagina: propiedad.titulo,
        csrfToken: req.csrfToken(),
        usuario: req.usuario,
        esVendedor: esVendedor(req.usuario?.id, propiedad.usuarioId),
        enviado: true
    }) 
}

//leer mensajes recibidos
const verMensajes = async (req, res) => {
    
    const { id } = req.params

    //Validar que la propiedad exista
    const propiedad = await Propiedad.findByPk(id, {
        include: [
            {model: Mensaje, as: 'mensajes',
                include: [
                    {model: Usuario.scope('eliminarPassword'), as: 'usuario'}
                ]
             }
        ]
    })

    if(!propiedad)
    {
        res.redirect('/mis-propiedades')
    }

    //Validar que la propiedad pertenece a quien visita esta página
    if(req.usuario.id.toString() !== propiedad.usuarioId.toString())
    {
        return res.redirect('/mis-propiedades')
    }

    res.render('propiedades/mensajes', {
        pagina: 'Mensajes Recibidos',
        mensajes: propiedad.mensajes,
        formatearFecha,
        csrfToken: req.csrfToken()
    })
    
}

export {
    admin,
    crear,
    guardar,
    agregarImagen,
    almacenarImagen,
    editar, 
    guardarCambios,
    eliminar,
    cambiarEstado,
    mostrarPropiedad, 
    enviarMensaje,
    verMensajes
}