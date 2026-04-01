// Referencias al DOM (Maquetación)
const formRegistro = document.getElementById('formRegistro');
const formLogin = document.getElementById('formLogin');
const seccionPublica = document.getElementById('seccionPublica');
const seccionPrivada = document.getElementById('seccionPrivada');
const mensajeSistema = document.getElementById('mensajeSistema');
const btnConsultarDatos = document.getElementById('btnConsultarDatos');
const datosProtegidos = document.getElementById('datosProtegidos');
const btnCerrarSesion = document.getElementById('btnCerrarSesion');

// Función para mostrar mensajes en pantalla
function mostrarMensaje(texto, tipo) {
    mensajeSistema.textContent = texto;
    mensajeSistema.className = `mensaje ${tipo}`;
    setTimeout(() => { mensajeSistema.textContent = ''; mensajeSistema.className = 'mensaje'; }, 3000);
}

// 1. Integración: Registro de Usuario
formRegistro.addEventListener('submit', async (e) => {
    e.preventDefault(); // Evita que recargue la página
    
    // Validaciones
    const correo = document.getElementById('regCorreo').value.trim();
    const password = document.getElementById('regPassword').value.trim();
    
    if (!correo || !password) {
        return mostrarMensaje('Todos los campos son obligatorios', 'error');
    }

    try {
        // Consumo de API
        const res = await fetch('/api/registro', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ correo, password })
        });
        const data = await res.json();

        if (res.ok) {
            mostrarMensaje(data.mensaje, 'exito');
            formRegistro.reset();
        } else {
            mostrarMensaje(data.error, 'error');
        }
    } catch (error) {
        mostrarMensaje('Error de conexión con el servidor', 'error');
    }
});

// 2. Integración: Iniciar Sesión
formLogin.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const correo = document.getElementById('logCorreo').value.trim();
    const password = document.getElementById('logPassword').value.trim();

    if (!correo || !password) {
        return mostrarMensaje('Por favor ingresa correo y contraseña', 'error');
    }

    try {
        const res = await fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ correo, password })
        });
        const data = await res.json();

        if (res.ok) {
            mostrarMensaje(data.mensaje, 'exito');
            // Interacción: Cambiar de pantalla
            seccionPublica.style.display = 'none';
            seccionPrivada.style.display = 'block';
            formLogin.reset();
        } else {
            mostrarMensaje(data.error, 'error');
        }
    } catch (error) {
        mostrarMensaje('Error al intentar iniciar sesión', 'error');
    }
});

// 3. Consumo de API: Consultar Ruta Protegida
btnConsultarDatos.addEventListener('click', async () => {
    try {
        const res = await fetch('/api/protegida'); // La cookie viaja sola automáticamente
        const data = await res.json();

        if (res.ok) {
            datosProtegidos.innerHTML = `<strong>Mensaje:</strong> ${data.mensaje} <br> <strong>Usuario:</strong> ${data.usuario}`;
            datosProtegidos.style.display = 'block';
        } else {
            mostrarMensaje(data.error, 'error');
            // Si hay error (token expirado), regresamos al login
            btnCerrarSesion.click();
        }
    } catch (error) {
        mostrarMensaje('Error al obtener datos', 'error');
    }
});

// 4. Cerrar Sesión (Reiniciar vista)
btnCerrarSesion.addEventListener('click', () => {
    // Para borrar la cookie de sesión desde el frontend (simulado al limpiar la vista)
    document.cookie = "token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    seccionPrivada.style.display = 'none';
    datosProtegidos.style.display = 'none';
    seccionPublica.style.display = 'block';
    mostrarMensaje('Sesión cerrada', 'exito');
});

// EJEMPLO ASÍNCRONO: Consumo de API en el Frontend (app.js)
formLogin.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const correo = document.getElementById('logCorreo').value;
    const password = document.getElementById('logPassword').value;

    try {
        // Ejecución asíncrona (await): El navegador no se congela mientras 
        // viaja la petición HTTP hacia el backend
        const res = await fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ correo, password })
        });
        
        // Espera de forma asíncrona a que el servidor formatee la respuesta a JSON
        const data = await res.json();

        if (res.ok) {
            mostrarMensaje(data.mensaje, 'exito');
        }
    } catch (error) {
        mostrarMensaje('Error al intentar iniciar sesión', 'error');
    }
});