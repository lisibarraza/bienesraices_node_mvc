import { Dropzone } from 'dropzone'

const token = document.querySelector('meta[name="csrf-token"]').getAttribute('content')

Dropzone.options.imagen = {
    dictDefaultMessage: 'Sube tus imágenes aquí',
    acceptedFiles: '.png, .jpg, .jpeg',
    maxFilesize: 10,
    maxFiles: 1,
    parallelUploads: 1,
    autoProcessQueue: false,
    addRemoveLinks: true,
    dictRemoveFile: 'Borrar Archivo',
    dictMaxFilesExceeded: 'El Límite es 1 Archivo',
    headers: {
        'CSRF-Token': token
    },
    paramName: 'imagen',
    init: function() {
        const dropzone = this
        const btnPublicar = document.querySelector('#publicar')

        // Append _csrf to the upload URL so csurf always validates multipart/form-data
        const baseAction = dropzone.options.url || document.querySelector('#imagen').getAttribute('action')
        dropzone.options.url = `${baseAction}?_csrf=${token}`

        btnPublicar.addEventListener('click', function() {
            dropzone.processQueue()
        })

        dropzone.on('success', function(file, response) {
            window.location.href = '/mis-propiedades'
        })

        dropzone.on('error', function(file, errorMessage) {
            console.error('Error subiendo imagen:', errorMessage)
            alert('Error al subir la imagen: ' + (errorMessage.message || errorMessage))
        })
    }
}
