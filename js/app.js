
async function verificarSesion() {
    const { data } = await cliente.auth.getSession();

    if (!data.session) {
        window.location.href = "login.html";
    }
}

verificarSesion();

const buscarArchivo = document.getElementById("buscarArchivo");

buscarArchivo.addEventListener("input", function() {
    const texto = buscarArchivo.value.toLowerCase();
    const documentos = document.querySelectorAll("#listaDocumentos p");

    documentos.forEach(function(documento) {
        const nombre = documento.textContent.toLowerCase();

        if (nombre.includes(texto)) {
            documento.style.display = "";
        } else {
            documento.style.display = "none";
        }
    });
});

const archivo = document.getElementById("archivo");
const btnSubir = document.getElementById("btnSubir");

btnSubir.addEventListener("click", async function() {
    const archivoSeleccionado = archivo.files[0];

    if (!archivoSeleccionado) {
        alert("Selecciona un documento primero");
        return;
    }

    const carpetaSeleccionada = document.getElementById("carpeta").value;
    const tipoSeleccionado = document.getElementById("tipoDocumento").value;

    if (!carpetaSeleccionada) {
        alert("Selecciona una carpeta primero");
        return;
    }

    if (!tipoSeleccionado) {
        alert("Selecciona el tipo de documento");
        return;
    }

    const nombreArchivo = archivoSeleccionado.name.replace(/\s+/g, "_");
    const ruta = `${carpetaSeleccionada}/${tipoSeleccionado}_${nombreArchivo}`;

    const { error } = await cliente.storage
        .from("documentos")
        .upload(ruta, archivoSeleccionado);

    if (error) {
        console.log("Error al subir:", error.message);
        alert("No se pudo subir el documento");
        return;
    }

    const { error: errorTabla } = await cliente
        .from("reyli_isidoro_huerta")
        .insert({
            nombre_documento: archivoSeleccionado.name,
            categoria: carpetaSeleccionada + " - " + tipoSeleccionado,
            archivo_url: ruta
        });

    if (errorTabla) {
        console.log("Error al guardar en la tabla:", errorTabla.message);
        alert("El archivo se subió, pero no se registró en la tabla");
        return;
    }

    console.log("Documento subido correctamente");
    alert("Documento subido correctamente");

    mostrarDocumentos();
});

async function mostrarDocumentos() {
    const lista = document.getElementById("listaDocumentos");

    const carpetas = [
        "Documentos Privados",
        "Cursos de Actualización",
        "Documentos Académicos",
        "Documentos Familiares"
    ];

    lista.innerHTML = "";

    for (const carpeta of carpetas) {
        const { data, error } = await cliente.storage
            .from("documentos")
            .list(carpeta);

        if (error) {
            console.log("Error al consultar:", error.message);
            continue;
        }

        lista.innerHTML += `<h5>${carpeta}</h5>`;

        data.forEach(function(archivo) {
            const ruta = `${carpeta}/${archivo.name}`;

            lista.innerHTML += `
                <p>
                    ${archivo.name}
                    <button onclick="abrirDocumento('${ruta}')">Ver imagen</button>
                    <button onclick="eliminarDocumento('${ruta}')">Eliminar</button>
                    <button onclick="editarDocumento('${ruta}')">Editar</button>
                </p>
            `;
        });
    }
}

mostrarDocumentos();

async function abrirDocumento(ruta) {
    const { data, error } = await cliente.storage
        .from("documentos")
        .createSignedUrl(ruta, 60);

    if (error) {
        alert("No se pudo abrir el documento");
        console.log(error.message);
        return;
    }

    window.open(data.signedUrl, "_blank");
}

async function eliminarDocumento(ruta) {
    const confirmar = confirm("¿Deseas eliminar este documento?");
    if (!confirmar) return;

    const { error } = await cliente.storage
        .from("documentos")
        .remove([ruta]);

    if (error) {
        alert("No se pudo eliminar el documento");
        console.log(error.message);
        return;
    }

    const { error: errorTabla } = await cliente
        .from("reyli_isidoro_huerta")
        .delete()
        .eq("archivo_url", ruta);

    if (errorTabla) {
        alert("El archivo se eliminó, pero no su registro de la tabla");
        console.log(errorTabla.message);
        return;
    }

    alert("Documento eliminado correctamente");
    mostrarDocumentos();
}

async function editarDocumento(ruta) {
    const nuevoNombre = prompt("Escribe el nuevo nombre del documento:");

    if (!nuevoNombre) return;

    const carpeta = ruta.substring(0, ruta.lastIndexOf("/") + 1);
    const nuevaRuta = carpeta + nuevoNombre;

    const { error } = await cliente.storage
        .from("documentos")
        .move(ruta, nuevaRuta);

    if (error) {
        alert("No se pudo editar el documento");
        console.log(error.message);
        return;
    }

    const { error: errorTabla } = await cliente
        .from("reyli_isidoro_huerta")
        .update({
            nombre_documento: nuevoNombre,
            archivo_url: nuevaRuta
        })
        .eq("archivo_url", ruta);

    if (errorTabla) {
        alert("El archivo cambió de nombre, pero no se actualizó la tabla");
        console.log(errorTabla.message);
        return;
    }

    alert("Documento actualizado correctamente");
    mostrarDocumentos();
}

const btnCerrarSesion = document.getElementById("btnCerrarSesion");

btnCerrarSesion.addEventListener("click", async function() {
    const { error } = await cliente.auth.signOut();

    if (error) {
        alert("No se pudo cerrar la sesión");
    } else {
        window.location.href = "login.html";
    }
});
