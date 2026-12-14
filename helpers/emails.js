import nodemailer from 'nodemailer'

const crearTransport = () => {
    return nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.EMAIL_USER,
            pass: (process.env.EMAIL_PASS || '').replace(/\s+/g, '')
        }
    });
};

const emailRegistro = async (datos) => {
    const transport = crearTransport();
    const { email, nombre, token } = datos;
    const baseUrl = (process.env.BACKEND_URL || '').replace(/\/$/, '');

    await transport.sendMail({
        from: `"BienesRaices.com" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: 'Confirma tu cuenta en BienesRaices.com',
        text: `Hola ${nombre}, confirma tu cuenta en: ${baseUrl}/auth/confirmar/${token}`,
        html: `
            <p>Hola ${nombre}, comprueba tu cuenta en BienesRaices.com</p>
            <p>Tu cuenta ya está lista, solo debes confirmarla en el siguiente enlace:</p>
            <a href="${baseUrl}/auth/confirmar/${token}">Confirmar Cuenta</a>
            <p>Si tu no creaste esta cuenta, puedes ignorar el mensaje</p>
        `
    });
};

const emailOlvidePassword = async (datos) => {
    const transport = crearTransport();
    const { email, nombre, token } = datos;
    const baseUrl = (process.env.BACKEND_URL || '').replace(/\/$/, '');

    await transport.sendMail({
        from: `"BienesRaices.com" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: 'Restablece tu Password en BienesRaices.com',
        text: `Hola ${nombre}, restablece tu password en: ${baseUrl}/auth/olvide-password/${token}`,
        html: `
            <p>Hola ${nombre}, has solicitado reestablecer tu password en BienesRaices.com</p>
            <p>Sigue el siguiente enlace para generar un password nuevo:
            <a href="${baseUrl}/auth/olvide-password/${token}">Reestablecer Password</a></p>
            <p>Si tu no solicitaste el cambio de password, puedes ignorar el mensaje</p>
        `
    });
};

export {
    emailRegistro,
    emailOlvidePassword
}
