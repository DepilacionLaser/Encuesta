/**
 * Configuración y gestión de la base de datos local (IndexedDB)
 */

const DB_NAME = 'CourierTulcanDB';
const DB_VERSION = 1;
const STORE_NAME = 'encuestas_courier';

let db = null;

/**
 * Inicializa la conexión con IndexedDB
 */
function initDB() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);
        
        request.onerror = () => {
            console.error('Error al abrir la base de datos');
            reject(request.error);
        };
        
        request.onsuccess = () => {
            db = request.result;
            console.log('Base de datos local conectada exitosamente');
            resolve(db);
        };
        
        request.onupgradeneeded = (event) => {
            const db = event.target.result;
            // Crear almacén de objetos si no existe
            if (!db.objectStoreNames.contains(STORE_NAME)) {
                const store = db.createObjectStore(STORE_NAME, { 
                    keyPath: 'id', 
                    autoIncrement: true 
                });
                // Índices para búsquedas o reportes futuros
                store.createIndex('actividad', 'actividad', { unique: false });
                store.createIndex('fecha', 'fecha', { unique: false });
                store.createIndex('intencion', 'intencion', { unique: false });
            }
        };
    });
}

/**
 * Guarda un objeto de respuesta en la base de datos
 */
async function guardarRespuesta(respuesta) {
    return new Promise((resolve, reject) => {
        if (!db) return reject(new Error('La base de datos no está lista'));

        const transaction = db.transaction([STORE_NAME], 'readwrite');
        const store = transaction.objectStore(STORE_NAME);
        
        const request = store.add(respuesta);
        
        request.onsuccess = () => {
            resolve(request.result);
        };
        
        request.onerror = () => {
            reject(request.error);
        };
    });
}

/**
 * Recupera todas las respuestas almacenadas
 */
async function obtenerRespuestas() {
    return new Promise((resolve, reject) => {
        if (!db) return reject(new Error('La base de datos no está lista'));

        const transaction = db.transaction([STORE_NAME], 'readonly');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.getAll();
        
        request.onsuccess = () => {
            resolve(request.result);
        };
        
        request.onerror = () => {
            reject(request.error);
        };
    });
}

/**
 * Genera datos simulados para 372 encuestas (tamaño de muestra calculado)
 * Basado en datos reales de Tulcán y Encomiendas Ecuador
 */
function generarDatosSimulados() {
    const totalEncuestas = 372;
    const datosSimulados = [];
    
    // Actividades posibles
    const actividades = [
        'comerciante', 'comerciante', 'comerciante', 'comerciante',  // más peso a comerciantes
        'empresa', 'empresa',
        'ecommerce', 'ecommerce',
        'particular', 'particular',
        'estudiante'
    ];
    
    // Competidores
    const competidores = [
        'servientrega', 'laar', 'tramaco', 'transporteCerón', 'ninguno', 'otro'
    ];
    
    // Problemas
    const problemas = ['costo', 'demora', 'cobertura', 'seguimiento', 'ninguno'];
    
    // Tarifas actuales
    const tarifasActuales = ['2', '4', '6', '8'];
    
    // Tipos de envío
    const tiposEnvio = [
        ['documentos'],
        ['pequeno'],
        ['mediano'],
        ['grande'],
        ['documentos', 'pequeno'],
        ['pequeno', 'mediano'],
        ['documentos', 'pequeno', 'mediano']
    ];
    
    for (let i = 1; i <= totalEncuestas; i++) {
        // 80% realiza envíos (coherente con la encuesta)
        const realizaEnvios = Math.random() < 0.8 ? 'si' : 'no';
        
        // Frecuencia de envíos (promedio 25 envíos/semana)
        let frecuencia = null;
        if (realizaEnvios === 'si') {
            const rand = Math.random();
            if (rand < 0.3) frecuencia = '5';      // 1-5 envíos (bajo)
            else if (rand < 0.6) frecuencia = '15'; // 6-15 envíos (medio)
            else if (rand < 0.8) frecuencia = '30'; // 16-30 envíos (alto)
            else frecuencia = '50';                  // más de 30
        }
        
        // Intención de uso: 80% positiva (definitivamente o probablemente)
        let intencion = '';
        const randIntencion = Math.random();
        if (randIntencion < 0.5) intencion = 'definitivamente';
        else if (randIntencion < 0.8) intencion = 'probablemente';
        else if (randIntencion < 0.9) intencion = 'noSeguro';
        else if (randIntencion < 0.95) intencion = 'probablementeNo';
        else intencion = 'definitivamenteNo';
        
        // Disposición a pagar (mayoría entre $3-$5)
        let dispuestoPagar = '';
        const randPago = Math.random();
        if (randPago < 0.25) dispuestoPagar = '2';   // $2-$3
        else if (randPago < 0.65) dispuestoPagar = '4'; // $3-$5 (mayoría)
        else if (randPago < 0.85) dispuestoPagar = '6'; // $5-$7
        else dispuestoPagar = '8';                      // más de $7
        
        // Seleccionar tipo de envío aleatorio
        const tipoEnvios = realizaEnvios === 'si' ? 
            tiposEnvio[Math.floor(Math.random() * tiposEnvio.length)] : [];
        
        // Problema principal
        const problema = realizaEnvios === 'si' ?
            problemas[Math.floor(Math.random() * problemas.length)] : null;
        
        // Competidor actual
        const competidor = competidores[Math.floor(Math.random() * competidores.length)];
        
        // Tarifa actual
        const tarifaActual = tarifasActuales[Math.floor(Math.random() * tarifasActuales.length)];
        
        // Actividad (distribución realista)
        const actividad = actividades[Math.floor(Math.random() * actividades.length)];
        
        // Fechas simuladas (últimos 30 días)
        const fecha = new Date();
        fecha.setDate(fecha.getDate() - Math.floor(Math.random() * 30));
        
        const respuesta = {
            id: i,
            nombre: `Encuestado ${i}`,
            email: `encuestado${i}@ejemplo.com`,
            actividad: actividad,
            realizaEnvios: realizaEnvios,
            frecuencia: frecuencia,
            tipoEnvios: tipoEnvios,
            competidor: competidor,
            tarifaActual: tarifaActual,
            problema: problema,
            intencion: intencion,
            dispuestoPagar: dispuestoPagar,
            comentarios: `Comentario simulado ${i} - Servicio courier en Tulcán`,
            fecha: fecha.toLocaleString(),
            // Campos adicionales para análisis
            zona: Math.random() < 0.6 ? 'urbana' : 'periferia',
            antiguedad: Math.floor(Math.random() * 10) + 1
        };
        
        datosSimulados.push(respuesta);
    }
    
    return datosSimulados;
}

/**
 * Carga datos simulados a la base de datos (solo si está vacía)
 */
async function cargarDatosSimuladosSiVacio() {
    const respuestas = await obtenerRespuestas();
    
    if (respuestas.length === 0) {
        console.log('Cargando datos simulados de 372 encuestas...');
        const datosSimulados = generarDatosSimulados();
        
        for (const dato of datosSimulados) {
            await guardarRespuesta(dato);
        }
        console.log(`${datosSimulados.length} encuestas simuladas cargadas exitosamente`);
        return datosSimulados.length;
    } else {
        console.log(`La base de datos ya tiene ${respuestas.length} registros. No se cargaron datos simulados.`);
        return 0;
    }
}

/**
 * Obtener estadísticas resumidas de las encuestas
 */
async function obtenerEstadisticas() {
    const respuestas = await obtenerRespuestas();
    const total = respuestas.length;
    
    if (total === 0) return null;
    
    let realizanEnvios = 0;
    let sumaFrecuencia = 0;
    let intencionPositiva = 0;
    let disposicionPago = { bajo: 0, medio: 0, alto: 0, muyAlto: 0 };
    let problemas = { costo: 0, demora: 0, cobertura: 0, seguimiento: 0, ninguno: 0 };
    let porActividad = {};
    let porCompetidor = {};
    
    respuestas.forEach(r => {
        if (r.realizaEnvios === 'si') realizanEnvios++;
        
        if (r.frecuencia) {
            sumaFrecuencia += parseInt(r.frecuencia) || 0;
        }
        
        if (r.intencion === 'definitivamente' || r.intencion === 'probablemente') {
            intencionPositiva++;
        }
        
        // Disposición a pagar
        switch(r.dispuestoPagar) {
            case '2': disposicionPago.bajo++; break;
            case '4': disposicionPago.medio++; break;
            case '6': disposicionPago.alto++; break;
            case '8': disposicionPago.muyAlto++; break;
        }
        
        // Problemas
        if (r.problema && problemas.hasOwnProperty(r.problema)) {
            problemas[r.problema]++;
        }
        
        // Actividad
        porActividad[r.actividad] = (porActividad[r.actividad] || 0) + 1;
        
        // Competidor
        porCompetidor[r.competidor] = (porCompetidor[r.competidor] || 0) + 1;
    });
    
    const demandaSemanalEstimada = (sumaFrecuencia / total) * total;
    
    return {
        total,
        realizanEnvios,
        porcentajeRealizanEnvios: (realizanEnvios / total * 100).toFixed(1),
        promedioEnviosSemanales: (sumaFrecuencia / total).toFixed(1),
        demandaSemanalEstimada: demandaSemanalEstimada.toFixed(0),
        intencionPositiva,
        porcentajeIntencionPositiva: (intencionPositiva / total * 100).toFixed(1),
        disposicionPago,
        problemas,
        porActividad,
        porCompetidor
    };
}

/**
 * Exportar datos a CSV para análisis externo
 */
async function exportarACSV() {
    const respuestas = await obtenerRespuestas();
    
    if (respuestas.length === 0) {
        console.log('No hay datos para exportar');
        return null;
    }
    
    const cabeceras = ['id', 'actividad', 'realizaEnvios', 'frecuencia', 'tipoEnvios', 
                        'competidor', 'tarifaActual', 'problema', 'intencion', 
                        'dispuestoPagar', 'zona', 'fecha'];
    
    const filas = respuestas.map(r => {
        return cabeceras.map(cab => {
            let valor = r[cab];
            if (Array.isArray(valor)) valor = valor.join('|');
            return `"${valor || ''}"`;
        }).join(',');
    });
    
    const csv = [cabeceras.join(','), ...filas].join('\n');
    
    // Descargar archivo
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `encuestas_courier_${new Date().toISOString().slice(0,19)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    
    return csv;
}