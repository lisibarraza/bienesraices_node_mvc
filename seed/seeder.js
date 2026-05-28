import { exit } from 'node:process'
import categorias from './categorias.js'
import precios from './precios.js'
import usuarios from './usuarios.js'
import db from '../config/db.js'
import { truncate } from 'node:fs'
import { Categoria, Mensaje, Precio, Usuario } from '../models/index.js'

const importarDatos = async () => {

    try{
        // Autenticar
        await db.authenticate()

        // Generar las Columnas
        await db.sync()

        // Insertamos los datos
        await Promise.all([
            Categoria.bulkCreate(categorias),
            Precio.bulkCreate(precios),
            Usuario.bulkCreate(usuarios),
            Mensaje.bulkCreate([])
        ])

        console.log('Datos importados correctamente')
        exit()

    } catch (error){
        console.log(error)
        process.exit(1)
    }
}

const eliminarDatos = async() => {
    try{
        // Destrurir los datos
        await Promise.all([
            Categoria.destroy({where: {}, truncate: true}),
            Precio.destroy({where: {}, truncate: true})
        ])
        console.log('Datos eliminados exitosamente')
        exit()
    }catch (error){
        console.log(error)
        process.exit(1)
    }

}

if(process.argv[2] === "-i")
{
    importarDatos();
}

if(process.argv[2] === "-e")
{
    eliminarDatos();
}