(function() {
    const lat = 6.2418705;
    const lng = -75.5688844;
    const mapa = L.map('mapa-inicio').setView([lat, lng ], 15);

    let markers = new L.FeatureGroup().addTo(mapa)

    let propiedadesGlobal = []
    
    //Filtros
    const filtros = {
        categoria: '',
        precio: ''
    }
    
    const categoriasSelect = document.querySelector('#categorias')
    const preciosSelect = document.querySelector('#precios')

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(mapa);

    //Filtrado de Categorias y precios
    categoriasSelect.addEventListener('change', e => {
        filtros.categoria = +e.target.value
        filtrarPropiedades()
    })

    preciosSelect.addEventListener('change', e => {
        filtros.precio = +e.target.value
        filtrarPropiedades()
    })

    const obtenerPropiedades = async () => {
        try {
            const url = '/api/propiedades'
            const respuesta = await fetch(url)
            const { propiedades } = await respuesta.json()

            //Asigna globalmente las propiedades para el filtrado
            propiedadesGlobal = propiedades

            mostrarPropiedades(propiedadesGlobal)

        } catch (error) {
            console.error('Error al obtener las propiedades:', error)
        }
    }

    const mostrarPropiedades = (propiedades) => {

        //Limpiar los pines previos
        markers.clearLayers()

        propiedades.forEach(propiedad => {
            //Agregar los pines
            const marker = new L.marker([propiedad?.lat, propiedad?.lng], {
                autoPan: true
            })
            .addTo(mapa)
            .bindPopup(`
                <p class="font-bold text-indigo-600">${propiedad?.categoria?.nombre}</p>
                <h1 class="text-xl font-extrabold uppercase my-3">${propiedad?.titulo}</h1>
                <img src="/uploads/${propiedad?.imagen}" alt="Imagen propiedad ${propiedad?.titulo}" class="w-full h-52 object-cover object-center rounded-md mb-4">
                <p class="font-bold text-gray-600">$${propiedad?.precio?.nombre}</p>                
                <a href="/propiedad/${propiedad?.id}" class="block text-center my-5 bg-indigo-600 py-2 rounded-md uppercase font-bold">Ver Propiedad</a>
            `)

            markers.addLayer(marker)
        })

    }

    const filtrarPropiedades = () => {
        const resultado = propiedadesGlobal.filter(filtrarCategoria).filter( filtrarPrecio)
        mostrarPropiedades(resultado)
    }

    const filtrarCategoria = (propiedad) => {
        return filtros.categoria ? propiedad?.categoriaId === filtros.categoria : propiedad
    }

    const filtrarPrecio = (propiedad) => {
        return filtros.precio ? propiedad?.precioId === filtros.precio : propiedad
    }

    obtenerPropiedades()
})()