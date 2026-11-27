const SUPABASE_URL = "https://cexwyoyigzmseweiqlea.supabase.co";
const SUPABASE_KEY = "sb_publishable_VVMJhtrVMeQvr5-h4slVGw_Augo56_w";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);
const encuestas = {
    usuario: {
        titulo: "Encuesta para propietarios de mascotas",
        descripcion: "Queremos conocer cómo conservas los recuerdos de tu mascota.",
        preguntas: [
            {
                texto: "¿Qué tipo de mascota tienes?",
                opciones: ["Perro", "Gato", "Ambos"]
            },
            {
                texto: "¿Dónde guardas las fotografías y videos?",
                opciones: ["Galería del celular", "Redes sociales", "Computador", "Nube", "Otro"]
            },
            {
                texto: "¿Cómo organizas los recuerdos?",
                opciones: ["Por fechas", "Por acontecimientos", "No los organizo", "Otro"]
            },
            {
                texto: "¿Te resulta difícil encontrar recuerdos antiguos?",
                opciones: ["Nunca", "Algunas veces", "Frecuentemente"]
            },
            {
                texto: "¿Te gustaría tener un diario digital privado?",
                opciones: ["Sí", "No", "Tal vez"]
            },
            {
                texto: "¿Qué funcionalidades te interesan?",
                multiple: true,
                opciones: ["Perfil de la mascota", "Álbum de fotos y videos", "Línea de tiempo", "Libro digital"]
            },
            {
                texto: "¿Qué momentos de tu mascota te gustaría conservar?",
                abierta: true
            },
            {
                texto: "¿Qué tan importante es la privacidad?",
                opciones: ["Muy importante", "Importante", "Poco importante"]
            }
        ]
    },

    gestion: {
        titulo: "Encuesta para el administrador de usuarios y contenidos",
        descripcion: "Queremos conocer tus necesidades de administración de WOOBA.",
        preguntas: [
            {
                texto: "¿Qué información considera necesaria gestionar?",
                multiple: true,
                opciones: ["Datos de registro", "Perfiles de mascotas", "Fotografías y videos", "Reportes de uso"]
            },
            {
                texto: "¿Qué acciones administrativas considera prioritarias?",
                multiple: true,
                opciones: ["Registrar usuarios", "Actualizar información", "Administrar contenidos", "Atender solicitudes"]
            },
            {
                texto: "¿Qué nivel de permisos considera adecuado?",
                opciones: ["Básico", "Intermedio", "Avanzado"]
            },
            {
                texto: "¿Qué reportes serían útiles?",
                multiple: true,
                opciones: ["Usuarios registrados", "Mascotas registradas", "Recuerdos almacenados", "Uso de la plataforma"]
            },
            {
                texto: "¿Qué dificultades podrían presentarse al administrar los contenidos?",
                abierta: true
            }
        ]
    },

    tecnologia: {
        titulo: "Encuesta para el responsable tecnológico",
        descripcion: "Queremos identificar los requerimientos técnicos de WOOBA.",
        preguntas: [
            {
                texto: "¿Qué aspectos técnicos son prioritarios?",
                multiple: true,
                opciones: ["Disponibilidad", "Seguridad", "Rendimiento", "Almacenamiento"]
            },
            {
                texto: "¿Qué medidas recomienda para proteger la información?",
                multiple: true,
                opciones: ["Autenticación", "Contraseñas seguras", "Control de acceso", "Copias de seguridad"]
            },
            {
                texto: "¿Qué tipo de soporte considera necesario?",
                multiple: true,
                opciones: ["Soporte a usuarios", "Mantenimiento", "Monitoreo", "Copias de seguridad"]
            },
            {
                texto: "¿Qué dispositivos deberían permitir el acceso?",
                multiple: true,
                opciones: ["Computador", "Celular", "Tableta"]
            },
            {
                texto: "¿Qué herramientas o tecnologías recomendaría?",
                abierta: true
            }
        ]
    }
};

const zona = document.getElementById("zonaEncuesta");
const seleccion = document.getElementById("seleccionActores");

function mostrarEncuesta(actor) {
    const encuesta = encuestas[actor];

    seleccion.style.display = "none";

    let html = `
        <h2>${encuesta.titulo}</h2>
        <p>${encuesta.descripcion}</p>

        <form id="formulario">
    `;

    encuesta.preguntas.forEach((pregunta, indice) => {
        html += `
            <div class="pregunta">
                <strong>${indice + 1}. ${pregunta.texto}</strong>
        `;

        if (pregunta.abierta) {
            html += `
                <textarea
                    name="pregunta${indice + 1}"
                    placeholder="Escribe tu respuesta..."
                    required></textarea>
            `;
        } else {
            pregunta.opciones.forEach(opcion => {
                const tipo = pregunta.multiple ? "checkbox" : "radio";
                const nombre = `pregunta${indice + 1}`;

                html += `
                    <label>
                        <input
                            type="${tipo}"
                            name="${nombre}"
                            value="${opcion}"
                            ${pregunta.multiple ? "" : "required"}>
                        ${opcion}
                    </label>
                `;
            });
        }

        html += `</div>`;
    });

    html += `
        <button type="submit" class="boton-enviar">
            Enviar respuestas
        </button>
        </form>
    <button type="button" class="boton-volver" onclick="volver()">
        Cambiar perfil
    </button>
       
    `;

    zona.innerHTML = html;

    document.getElementById("formulario").addEventListener("submit", async function(event) {
    event.preventDefault();

    const formulario = event.currentTarget;
    const respuestas = {};

    encuesta.preguntas.forEach((pregunta, indice) => {
        const nombre = `pregunta${indice + 1}`;

        if (pregunta.abierta) {
            respuestas[pregunta.texto] = formulario.elements[nombre].value.trim();

        } else if (pregunta.multiple) {
            respuestas[pregunta.texto] = [
                ...formulario.querySelectorAll(`input[name="${nombre}"]:checked`)
            ].map(elemento => elemento.value);

        } else {
            const seleccionada = formulario.querySelector(
                `input[name="${nombre}"]:checked`
            );

            respuestas[pregunta.texto] = seleccionada ? seleccionada.value : "";
        }
    });

    const { error } = await supabaseClient
        .from("respuestas_encuestas")
        .insert([
            {
                actor: actor,
                respuestas: respuestas
            }
        ]);

    if (error) {
        console.error("Error al guardar:", error);
        alert("No fue posible guardar las respuestas. Revisa la conexión.");
        return;
    }

   alert("¡Gracias por participar! Tus respuestas han sido registradas correctamente. Tu aporte es importante para el desarrollo de WOOBA.");
    
});
}


function volver() {
    zona.innerHTML = `
        <p>Selecciona uno de los tres perfiles para comenzar.</p>
    `;

    seleccion.style.display = "grid";
}
