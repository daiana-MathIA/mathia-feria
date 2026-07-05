// Configuración de la API
const API_BASE_URL = 'http://localhost:5000/api';

// Helper para hacer requests
async function apiCall(endpoint, options = {}) {
  const token = localStorage.getItem('authToken');
  
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.mensaje || 'Error en la API');
    }

    return data;
  } catch (error) {
    console.error('Error API:', error);
    throw error;
  }
}

// AUTENTICACIÓN
export const auth = {
  registro: (nombre, email, contraseña, rol = 'estudiante') => {
    return apiCall('/auth/registro', {
      method: 'POST',
      body: JSON.stringify({ nombre, email, contraseña, rol })
    });
  },

  login: (email, contraseña) => {
    return apiCall('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, contraseña })
    });
  },

  obtenerPerfil: () => {
    return apiCall('/auth/perfil');
  },

  verificarToken: () => {
    return apiCall('/auth/verificar');
  }
};

// PROGRESO
export const progreso = {
  guardarEjercicio: (modulo, leccion, ejercicio, respuestaCorrecta, puntaje, tiempoEmpleado) => {
    return apiCall('/progreso/guardar-ejercicio', {
      method: 'POST',
      body: JSON.stringify({
        modulo,
        leccion,
        ejercicio,
        respuestaCorrecta,
        puntaje,
        tiempoEmpleado
      })
    });
  },

  obtenerEstadisticas: () => {
    return apiCall('/progreso/estadisticas');
  },

  actualizarRacha: () => {
    return apiCall('/progreso/actualizar-racha', {
      method: 'POST'
    });
  }
};

// Verificar conexión CON REINTENTOS
export const verificarConexion = async () => {
  const maxIntentos = 5;
  const delayMs = 500; // 500ms entre reintentos

  for (let intento = 1; intento <= maxIntentos; intento++) {
    try {
      const response = await fetch('http://localhost:5000/api/health', {
        timeout: 5000
      });
      const data = await response.json();
      if (data.success) {
        console.log(`✅ Backend conectado en intento ${intento}`);
        return true;
      }
    } catch (error) {
      console.log(`Intento ${intento}/${maxIntentos} falló. Reintentando en ${delayMs}ms...`);
      if (intento < maxIntentos) {
        await new Promise(resolve => setTimeout(resolve, delayMs));
      }
    }
  }

  console.error('❌ No se pudo conectar al backend después de', maxIntentos, 'intentos');
  return false;
};

export default { auth, progreso, verificarConexion };
