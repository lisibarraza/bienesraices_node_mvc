import { Sequelize } from 'sequelize'
import { list } from 'postcss'
import { Precio, Categoria, Propiedad } from '../models/index.js'

const inicio = async (req, res) => {

    const [ categorias, precios, casas, apartamentos ] = await Promise.all([
        Categoria.findAll({raw: true}),
        Precio.findAll({raw: true}),
        Propiedad.findAll({
            limit: 3,
            where: {
                categoriaId: 1, publicado: true
            },
            include: [{
                model: Precio,
                as: 'precio'
            }],
            order: [
                ['createdAt', 'DESC']
            ]
        }),
        Propiedad.findAll({
            limit: 3,
            where: {
                categoriaId: 2, publicado: true
            },
            include: [{
                model: Precio,
                as: 'precio'
            }],
            order: [
                ['createdAt', 'DESC']
            ]
        })
    ])

    console.log(categorias)
    console.log(precios)
    console.log(casas)
    console.log(apartamentos)

    res.render('inicio', {
        pagina: 'Inicio',
        categorias,
        precios,
        casas,
        apartamentos,
        csrfToken: req.csrfToken(), usuario: req.usuario
    })
}

const categoria = async (req, res) => {

    const { id } = req.params

    //comprobar que la categoría exista
    const categoria = await Categoria.findOne({
        where: {
            id
        }
    })

    if (!categoria) {
        return res.redirect('/404')
    }

    //Obtener las propiedades de la categoría
    const propiedades = await Propiedad.findAll({
        where: {
            categoriaId: id
        },
        include: [{
            model: Precio,
            as: 'precio'
        }]
    })

    res.render('categoria', {
        pagina: `Resultados de la categoría: ${categoria.nombre}s en Venta`,
        propiedades,
        csrfToken: req.csrfToken(), usuario: req.usuario
    })

}

const noEncontrado = (req, res) => {
    res.render('404', {
        pagina: 'No Encontrada',
        csrfToken: req.csrfToken(), usuario: req.usuario
    })
}

const buscador = async (req, res) => {
    const { termino } = req.body

    ///Validar que el término no esté vacío
    if (!termino.trim()) {
        return res.redirect('back')
    }

    //Buscar las propiedades que coincidan con el término
    const propiedades = await Propiedad.findAll({
        where: {
            titulo: {
                [Sequelize.Op.like]: '%' + termino + '%'
            }
        },
        include: [{
            model: Precio,
            as: 'precio'
        }]
    })

    res.render('busqueda', {
        pagina: 'Resultados de la Búsqueda',
        propiedades,
        csrfToken: req.csrfToken(), usuario: req.usuario
    })
}

const nosotros = (req, res) => {
}

export {
    inicio,
    noEncontrado,
    categoria,
    buscador,
    nosotros
}