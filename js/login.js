console.log("ARCHIVOS DIGITALES funcionando");
const formulario = document.getElementById("formLogin");
const mensaje = document.getElementById("mensaje");

formulario.addEventListener("submit", async function(event) {

    event.preventDefault();

    const correo = document.getElementById("correo").value;
    const contrasena = document.getElementById("contrasena").value;

    const { data, error } = await cliente.auth.signInWithPassword({
        email: correo,
        password: contrasena
    });

    if (error) {
        mensaje.textContent = "Correo o contraseña incorrectos";
    } else {
        mensaje.textContent = "Inicio de sesión correcto";

        window.location.href = "index.html";
    }

});