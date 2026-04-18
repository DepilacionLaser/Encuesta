// Mostrar mensaje temporal
function mostrarMensaje(mensaje, tipo = 'success') {
    const mensajeDiv = document.getElementById('mensaje');
    mensajeDiv.style.display = 'block';
    mensajeDiv.textContent = mensaje;
    mensajeDiv.className = `mensaje ${tipo}`;
    
    setTimeout(() => {
        mensajeDiv.style.display = 'none';
    }, 3000);
}

// Limpiar formulario
function limpiarFormulario() {
    document.getElementById('encuestaForm').reset();
    document.getElementById('frecuenciaGroup').style.display = 'none';
    document.getElementById('tipoEnvioGroup').style.display = 'none';
}

// Obtener datos del formulario
function obtenerDatosFormulario() {
    const nombre = document.getElementById('nombre').value.trim();
    const email = document.getElementById('email').value.trim();
    const actividad = document.getElementById('actividad').value;
    const realizaEnvios = document.querySelector('input[name="realizaEnvios"]:checked')?.value;
    const frecuencia = document.getElementById('frecuencia').value;
    const tipoEnvios = Array.from(document.querySelectorAll('input[name="tipo"]:checked')).map(cb => cb.value);
    const competidor = document.getElementById('competidor').value;
    const tarifaActual = document.getElementById('tarifaActual').value;
    const problema = document.querySelector('input[name="problema"]:checked')?.value;
    const intencion = document.querySelector('input[name="intencion"]:checked')?.value;
    const dispuestoPagar = document.querySelector('input[name="dispuestoPagar"]:checked')?.value;
    const comentarios = document.getElementById('comentarios').value.trim();
    
    if (!nombre || !actividad || !realizaEnvios || !intencion || !dispuestoPagar) {
        throw new Error('Por favor complete los campos obligatorios');
    }

    if (realizaEnvios === 'si' && !frecuencia) {
        throw new Error('Por favor indique su frecuencia de envío');
    }
    
    return {
        id: Date.now(),
        nombre,
        email,
        actividad,
        realizaEnvios,
        frecuencia: realizaEnvios === 'si' ? parseInt(frecuencia) : 0,
        tipoEnvios,
        competidor,
        tarifaActual,
        problema,
        intencion,
        dispuestoPagar,
        comentarios,
        fecha: new Date().toLocaleString()
    };
}

// Manejar envío del formulario
async function handleSubmit(event) {
    event.preventDefault();
    
    try {
        const datos = obtenerDatosFormulario();
        await guardarRespuesta(datos);
        mostrarMensaje('✅ ¡Encuesta enviada exitosamente! Gracias por tu participación.', 'success');
        limpiarFormulario();
    } catch (error) {
        mostrarMensaje(`❌ Error: ${error.message}`, 'error');
        console.error('Error al guardar:', error);
    }
}

// Mostrar resultados estadísticos
async function mostrarResultados() {
    try {
        const respuestas = await obtenerRespuestas();
        
        if (respuestas.length === 0) {
            document.getElementById('estadisticas').innerHTML = "<p>Aún no hay respuestas. Envía la primera encuesta.</p>";
            return;
        }
        
        // Cálculos estadísticos
        const total = respuestas.length;
        const realizanEnvios = respuestas.filter(r => r.realizaEnvios === 'si').length;
        const intencionPositiva = respuestas.filter(r => r.intencion === 'definitivamente' || r.intencion === 'probablemente').length;
        const sumaFrecuencia = respuestas.reduce((acc, r) => acc + (parseInt(r.frecuencia) || 0), 0);
        const promedioFrecuencia = (sumaFrecuencia / total).toFixed(1);
        
        const tarifaPref = { "2": 0, "4": 0, "6": 0, "8": 0 };
        respuestas.forEach(r => { if(r.dispuestoPagar) tarifaPref[r.dispuestoPagar]++; });

        const pctIntencion = ((intencionPositiva / total) * 100).toFixed(1);

        const html = `
            <table>
                <tr><th>Indicador</th><th>Valor</th></tr>
                <tr><td>Total encuestas</td><td><strong>${total}</strong></td></tr>
                <tr><td>Realizan envíos</td><td>${realizanEnvios} (${((realizanEnvios/total)*100).toFixed(1)}%)</td></tr>
                <tr><td>Promedio envíos/semana</td><td><strong>${promedioFrecuencia}</strong></td></tr>
                <tr><td>📦 Demanda semanal estimada</td><td><strong>${(promedioFrecuencia * total).toFixed(0)}</strong> envíos</td></tr>
                <tr><td>Intención positiva de uso</td><td>${intencionPositiva} (${pctIntencion}%)</td></tr>
            </table>
            
            <h4>💰 Disposición a pagar:</h4>
            ${Object.entries(tarifaPref).map(([key, val]) => {
                const label = key === "2" ? "$2-$3" : key === "4" ? "$3-$5" : key === "6" ? "$5-$7" : "Más de $7";
                const pct = total > 0 ? ((val/total)*100).toFixed(1) : 0;
                return `
                    <div class="progress-container">
                        <span>${label}: ${val} personas</span>
                        <div class="barra-progreso"><div class="barra" style="width: ${pct}%">${pct}%</div></div>
                    </div>
                `;
            }).join('')}
            
            <p style="margin-top:15px;"><strong>Interpretación:</strong> La viabilidad comercial es del <strong>${pctIntencion}%</strong> basada en la intención de uso.</p>
        `;
        
        document.getElementById('estadisticas').innerHTML = html;
        document.getElementById('resultadosPanel').scrollIntoView({ behavior: 'smooth' });
        
    } catch (error) {
        console.error('Error al cargar resultados:', error);
    }
}

function setupEventListeners() {
    document.getElementById('encuestaForm').addEventListener('submit', handleSubmit);
    document.getElementById('verResultadosBtn').addEventListener('click', mostrarResultados);
    document.getElementById('exportarBtn').addEventListener('click', exportarACSV);
    document.getElementById('limpiarBtn').addEventListener('click', limpiarFormulario);
    
    // Manejo de campos condicionales
    const radiosEnvios = document.querySelectorAll('input[name="realizaEnvios"]');
    radiosEnvios.forEach(radio => {
        radio.addEventListener('change', (e) => {
            const display = e.target.value === 'si' ? 'block' : 'none';
            document.getElementById('frecuenciaGroup').style.display = display;
            document.getElementById('tipoEnvioGroup').style.display = display;
        });
    });
}

async function init() {
    try {
        await initDB();
        // Carga los 372 datos simulados si la base de datos está vacía
        await cargarDatosSimuladosSiVacio();
        setupEventListeners();
        mostrarResultados();
    } catch (error) {
        console.error('Error al inicializar:', error);
    }
}

document.addEventListener('DOMContentLoaded', init);