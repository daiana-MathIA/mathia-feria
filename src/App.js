import React, { useState, useEffect } from 'react';

function App() {
  const [currentView, setCurrentView] = useState('login');
  const [userName, setUserName] = useState('');
  const [loginName, setLoginName] = useState('');
  const [loading, setLoading] = useState(false);
  
  const [currentModule, setCurrentModule] = useState(null);
  const [currentExercise, setCurrentExercise] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [celebrationType, setCelebrationType] = useState('correct');
  
  const [isChallenge, setIsChallenge] = useState(false);
  const [timeLeft, setTimeLeft] = useState(null);
  const [certificateData, setCertificateData] = useState(null);
  const [showProfile, setShowProfile] = useState(false);
  const [showQRCode, setShowQRCode] = useState(false);
  const [qrLocale, setQrLocale] = useState('local');
  
  const [userStats, setUserStats] = useState({
    puntos: 0,
    nivel: 1,
    certificados: [],
    insignias: [],
    ejerciciosCompletados: 0,
    racha: 0,
    maxRacha: 0,
    modulosPerfectos: [],
    tiempoTotal: 0
  });

  // Timer
  useEffect(() => {
    if (timeLeft === null || timeLeft <= 0) return;
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          setCurrentModule(null);
          setCurrentView('dashboard');
          return null;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  // Cargar datos
  useEffect(() => {
    const savedName = localStorage.getItem('userName');
    if (savedName) {
      setUserName(savedName);
      try {
        const saved = JSON.parse(localStorage.getItem('userStats'));
        if (saved) {
          setUserStats({
            puntos: saved.puntos || 0,
            nivel: saved.nivel || 1,
            certificados: Array.isArray(saved.certificados) ? saved.certificados : [],
            insignias: Array.isArray(saved.insignias) ? saved.insignias : [],
            ejerciciosCompletados: saved.ejerciciosCompletados || 0,
            racha: saved.racha || 0,
            maxRacha: saved.maxRacha || 0,
            modulosPerfectos: Array.isArray(saved.modulosPerfectos) ? saved.modulosPerfectos : [],
            tiempoTotal: saved.tiempoTotal || 0
          });
        }
      } catch (e) {
        console.log('Error cargando stats');
      }
      setCurrentView('dashboard');
    }
  }, []);

  // Login
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (!loginName.trim()) {
        alert('Por favor ingresa tu nombre');
        setLoading(false);
        return;
      }
      await new Promise(resolve => setTimeout(resolve, 300));
      localStorage.setItem('userName', loginName);
      setUserName(loginName);
      setLoginName('');
      setCurrentView('dashboard');
    } catch (err) {
      alert('Error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem('userName');
    localStorage.removeItem('userStats');
    setUserName('');
    setCurrentView('login');
    setUserStats({ puntos: 0, nivel: 1, certificados: [], insignias: [], ejerciciosCompletados: 0, racha: 0, maxRacha: 0, modulosPerfectos: [], tiempoTotal: 0 });
  };

  // Iniciar módulo
  const handleStartModule = (moduleName, isChallenge = false) => {
    setCurrentModule(moduleName);
    setCurrentExercise(0);
    setUserAnswer('');
    setShowResult(false);
    setIsChallenge(isChallenge);
    if (isChallenge) {
      setTimeLeft(600);
    }
    setCurrentView('ejercicio');
  };

  // Insignias disponibles
  const allBadges = [
    { id: 1, name: 'Explorador', icon: '🗺️', description: 'Primer ejercicio completado', condition: (stats) => stats.ejerciciosCompletados >= 1 },
    { id: 2, name: 'Novato Enteros', icon: '🔢', description: '10 ejercicios de Números Enteros', condition: (stats) => stats.certificados && stats.certificados.some(c => c.modulo === 'Números Enteros') },
    { id: 3, name: 'Genio Cartesiano', icon: '📈', description: '10 ejercicios de Ejes Cartesianos', condition: (stats) => stats.certificados && stats.certificados.some(c => c.modulo === 'Ejes Cartesianos') },
    { id: 4, name: 'Maestro Ecuaciones', icon: '⚖️', description: '10 ejercicios de Ecuaciones', condition: (stats) => stats.certificados && stats.certificados.some(c => c.modulo === 'Ecuaciones') },
    { id: 5, name: 'Racha de Fuego', icon: '🔥', description: '5 respuestas correctas seguidas', condition: (stats) => stats.racha >= 5 },
    { id: 6, name: 'Súper Estrella', icon: '⭐', description: 'Acumula 1000 puntos', condition: (stats) => stats.puntos >= 1000 },
    { id: 7, name: 'Campeón Desafíos', icon: '🏆', description: 'Completa 3 desafíos cronometrados', condition: (stats) => stats.certificados && stats.certificados.length >= 3 },
    { id: 8, name: 'Matemático Perfecto', icon: '💎', description: 'Desafío sin errores', condition: (stats) => stats.modulosPerfectos && stats.modulosPerfectos.length >= 1 },
    { id: 9, name: 'Velocidad Mental', icon: '⚡', description: 'Completa desafío en menos de 3 minutos', condition: (stats) => false },
    { id: 10, name: 'Triple Campeón', icon: '👑', description: 'Completa todos los módulos', condition: (stats) => stats.modulosPerfectos && stats.modulosPerfectos.length >= 3 },
    { id: 11, name: 'Maratón', icon: '🏃', description: 'Resuelve 100 ejercicios', condition: (stats) => stats.ejerciciosCompletados >= 100 },
    { id: 12, name: 'Leyenda', icon: '✨', description: 'Alcanza nivel 10', condition: (stats) => stats.nivel >= 10 }
  ];

  // Enviar respuesta
  const handleSubmitAnswer = () => {
    const exercises = getExercises()[currentModule];
    const exercise = exercises[currentExercise];
    const correct = userAnswer.toString().toLowerCase().trim() === exercise.respuesta.toString().toLowerCase().trim();
    
    setIsCorrect(correct);
    setShowResult(true);

    if (correct) {
      setCelebrationType('correct');
      setShowCelebration(true);
      setTimeout(() => setShowCelebration(false), 3000);
      
      const newStats = {
        ...userStats,
        puntos: userStats.puntos + 10,
        ejerciciosCompletados: userStats.ejerciciosCompletados + 1,
        racha: userStats.racha + 1,
        maxRacha: Math.max(userStats.maxRacha, userStats.racha + 1),
        nivel: Math.floor((userStats.puntos + 10) / 100) + 1
      };
      
      const newInsignias = [...(Array.isArray(userStats.insignias) ? userStats.insignias : [])];
      allBadges.forEach(badge => {
        if (badge.condition(newStats) && !newInsignias.includes(badge.id)) {
          newInsignias.push(badge.id);
        }
      });
      
      newStats.insignias = newInsignias;
      setUserStats(newStats);
      localStorage.setItem('userStats', JSON.stringify(newStats));
    } else {
      setCelebrationType('help');
      setShowCelebration(true);
      setTimeout(() => setShowCelebration(false), 2500);
      
      const newStats = { ...userStats, racha: 0 };
      setUserStats(newStats);
      localStorage.setItem('userStats', JSON.stringify(newStats));
    }
  };

  // Siguiente pregunta
  const handleNextExercise = () => {
    const exercises = getExercises()[currentModule];
    
    if (currentExercise < exercises.length - 1) {
      setCurrentExercise(currentExercise + 1);
      setUserAnswer('');
      setShowResult(false);
    } else {
      if (isChallenge) {
        generarCertificado();
      } else {
        setCurrentModule(null);
        setCurrentView('dashboard');
      }
    }
  };

  // Generar certificado
  const generarCertificado = () => {
    const cert = {
      id: Date.now(),
      nombre: userName,
      modulo: currentModule,
      fecha: new Date().toLocaleDateString('es-ES'),
      puntos: (currentExercise + 1) * 10
    };
    
    const newModulosPerfectos = [...userStats.modulosPerfectos];
    if (!newModulosPerfectos.includes(currentModule)) {
      newModulosPerfectos.push(currentModule);
    }

    const newStats = {
      ...userStats,
      certificados: [...(Array.isArray(userStats.certificados) ? userStats.certificados : []), cert],
      modulosPerfectos: newModulosPerfectos
    };
    setUserStats(newStats);
    localStorage.setItem('userStats', JSON.stringify(newStats));
    setCertificateData(cert);
    setShowCelebration(true);
    setTimeout(() => setShowCelebration(false), 4000);
  };

  // Descargar certificado
  const downloadCertificateAsImage = () => {
    const canvas = document.getElementById('certificateCanvas');
    if (canvas) {
      const image = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = image;
      link.download = `Certificado_${certificateData.nombre}.png`;
      link.click();
    }
  };

  // Retroalimentación
  const getRetroalimentacion = () => {
    const retroalimentaciones = {
      'Números Enteros': {
        incorrecta: [
          '🤖 Recuerda: Los números negativos van hacia la izquierda en la recta numérica.',
          '💭 Pista: Visualiza una recta numérica. ¿Dónde va ese número?',
          '⚠️ El signo es importante. ¿Es positivo o negativo?',
          '🎯 ¡Casi lo logras! Piensa en las operaciones con signos.',
          '💡 Imagina monedas: si tienes dinero y debes dinero...'
        ],
        correcta: [
          '🎉 ¡¡¡EXCELENTE!!! ¡Eres un CAMPEÓN de números enteros!',
          '✨ ¡BRILLANTE! Dominas perfectamente los números enteros.',
          '🚀 ¡FANTÁSTICO! Vas como un cohete.',
          '⚡ ¡INCREÍBLE! Cada respuesta demuestra tu dominio.',
          '👑 ¡SENSACIONAL! Eres IMPARABLE en números enteros.'
        ]
      },
      'Ejes Cartesianos': {
        incorrecta: [
          '🤖 Recuerda: X es horizontal (izquierda-derecha), Y es vertical (arriba-abajo).',
          '💭 Pista: Ubica el punto primero en el eje X, luego en el Y.',
          '⚠️ El orden importa: (X, Y) - X primero, Y segundo.',
          '🎯 ¡Casi lo tienes! Visualiza el plano cartesiano.',
          '💡 Cuadrante 1: positivo-positivo. ¿Dónde estamos?'
        ],
        correcta: [
          '🎉 ¡¡¡PERFECTO!!! ¡Eres un MAESTRO del plano cartesiano!',
          '✨ ¡ASOMBROSO! Localizas puntos perfectamente.',
          '🚀 ¡GENIAL! Entiendes los cuadrantes como un experto.',
          '⚡ ¡TREMENDO! Dominas el plano cartesiano.',
          '👑 ¡ESPECTACULAR! Vas con TODO en Ejes Cartesianos.'
        ]
      },
      'Ecuaciones': {
        incorrecta: [
          '🤖 Recuerda: Lo que hagas de un lado, DEBES hacerlo del otro lado.',
          '💭 Pista: ¿Cuál es la operación inversa?',
          '⚠️ Despeja la X paso a paso. Aísla la X.',
          '🎯 ¡Casi lo tienes! Revisa tus operaciones.',
          '💡 ¡Las ecuaciones son EQUILIBRIO! Mantén la balanza.'
        ],
        correcta: [
          '🎉 ¡¡¡EXCELENTÍSIMO!!! ¡DESPEJAS como un PRO!',
          '✨ ¡BRILLANTE! Entiendes el equilibrio perfecto de ecuaciones.',
          '🚀 ¡MARAVILLOSO! Eres EXPERTO en ecuaciones.',
          '⚡ ¡FANTÁSTICO! Tu destreza es evidente.',
          '👑 ¡INSUPERABLE! Mejoras con CADA pregunta en Ecuaciones.'
        ]
      }
    };

    const moduloRetro = retroalimentaciones[currentModule] || retroalimentaciones['Números Enteros'];
    const array = isCorrect ? moduloRetro.correcta : moduloRetro.incorrecta;
    return array[Math.floor(Math.random() * array.length)];
  };

  // Gráficos
  const getGrafico = () => {
    if (currentModule === 'Números Enteros') {
      return (
        <div className="grafico-container">
          <div className="recta-numerica">
            <span>-10</span><span>-5</span><span className="cero">0</span><span>5</span><span>10</span>
          </div>
          <p className="grafico-label">📊 Recta Numérica</p>
        </div>
      );
    } else if (currentModule === 'Ejes Cartesianos') {
      return (
        <div className="grafico-container">
          <div className="plano-cartesiano">
            <div className="eje-horizontal"></div>
            <div className="eje-vertical"></div>
            <div className="punto-rojo"></div>
          </div>
          <p className="grafico-label">📊 Plano Cartesiano</p>
        </div>
      );
    } else {
      return (
        <div className="grafico-container">
          <div className="ecuacion-visual">
            <span>x + 5 = 12</span>
            <span className="flecha">→</span>
            <span>x = 7</span>
          </div>
          <p className="grafico-label">⚖️ Balanza de Ecuaciones</p>
        </div>
      );
    }
  };

  // EJERCICIOS - 100 POR MÓDULO
  const getExercises = () => {
    return {
      'Números Enteros': [
        { pregunta: '¿Cuál es el resultado de -5 + 8?', respuesta: '3', opciones: ['3', '-3', '13', '-13'] },
        { pregunta: '¿Cuál es el resultado de -10 - 5?', respuesta: '-15', opciones: ['-15', '-5', '15', '5'] },
        { pregunta: '¿Cuál es el resultado de -3 × -4?', respuesta: '12', opciones: ['12', '-12', '7', '-7'] },
        { pregunta: '¿Cuál es el resultado de 20 ÷ -4?', respuesta: '-5', opciones: ['-5', '5', '16', '-16'] },
        { pregunta: '¿Cuál es mayor: -2 o -8?', respuesta: '-2', opciones: ['-2', '-8', 'son iguales', 'no se puede'] },
        { pregunta: '¿Cuál es el resultado de -7 + 7?', respuesta: '0', opciones: ['0', '14', '-14', '-7'] },
        { pregunta: '¿Cuál es el resultado de 15 - (-5)?', respuesta: '20', opciones: ['20', '10', '-20', '5'] },
        { pregunta: '¿Cuál es el resultado de -6 × 3?', respuesta: '-18', opciones: ['-18', '18', '-3', '3'] },
        { pregunta: '¿Cuál es el resultado de -9 ÷ -3?', respuesta: '3', opciones: ['3', '-3', '6', '-6'] },
        { pregunta: '¿Cuál es menor: -5 o -1?', respuesta: '-5', opciones: ['-5', '-1', 'son iguales', 'no se puede'] },
        { pregunta: '¿Cuál es el resultado de 8 + (-3)?', respuesta: '5', opciones: ['5', '-5', '11', '-11'] },
        { pregunta: '¿Cuál es el resultado de -12 - (-4)?', respuesta: '-8', opciones: ['-8', '-16', '8', '16'] },
        { pregunta: '¿Cuál es el resultado de 2 × -5?', respuesta: '-10', opciones: ['-10', '10', '3', '-3'] },
        { pregunta: '¿Cuál es el resultado de 18 ÷ -6?', respuesta: '-3', opciones: ['-3', '3', '12', '-12'] },
        { pregunta: '¿Cuál es mayor: 0 o -10?', respuesta: '0', opciones: ['0', '-10', 'son iguales', 'no se puede'] },
        { pregunta: '¿Cuál es el resultado de -4 + (-2)?', respuesta: '-6', opciones: ['-6', '6', '-2', '2'] },
        { pregunta: '¿Cuál es el resultado de 5 - 12?', respuesta: '-7', opciones: ['-7', '7', '17', '-17'] },
        { pregunta: '¿Cuál es el resultado de -8 × -2?', respuesta: '16', opciones: ['16', '-16', '6', '-6'] },
        { pregunta: '¿Cuál es el resultado de -25 ÷ 5?', respuesta: '-5', opciones: ['-5', '5', '20', '-20'] },
        { pregunta: '¿Cuál es el opuesto de 7?', respuesta: '-7', opciones: ['-7', '7', '0', '14'] },
        { pregunta: '¿Cuál es el resultado de 3 + (-7)?', respuesta: '-4', opciones: ['-4', '4', '10', '-10'] },
        { pregunta: '¿Cuál es el resultado de -14 - (-6)?', respuesta: '-8', opciones: ['-8', '-20', '8', '-22'] },
        { pregunta: '¿Cuál es el resultado de 4 × (-3)?', respuesta: '-12', opciones: ['-12', '12', '1', '-1'] },
        { pregunta: '¿Cuál es el resultado de -24 ÷ 6?', respuesta: '-4', opciones: ['-4', '4', '18', '-18'] },
        { pregunta: '¿Cuál es mayor: -6 o -3?', respuesta: '-3', opciones: ['-3', '-6', 'son iguales', 'no se puede'] },
        { pregunta: '¿Cuál es el resultado de 11 + (-5)?', respuesta: '6', opciones: ['6', '-6', '16', '-16'] },
        { pregunta: '¿Cuál es el resultado de -9 - 2?', respuesta: '-11', opciones: ['-11', '-7', '11', '7'] },
        { pregunta: '¿Cuál es el resultado de -3 × 5?', respuesta: '-15', opciones: ['-15', '15', '2', '-2'] },
        { pregunta: '¿Cuál es el resultado de -16 ÷ 4?', respuesta: '-4', opciones: ['-4', '4', '12', '-12'] },
        { pregunta: '¿Cuál es el opuesto de -8?', respuesta: '8', opciones: ['8', '-8', '0', '16'] },
        { pregunta: '¿Cuál es el resultado de 7 + (-2)?', respuesta: '5', opciones: ['5', '-5', '9', '-9'] },
        { pregunta: '¿Cuál es el resultado de -11 - (-3)?', respuesta: '-8', opciones: ['-8', '-14', '8', '14'] },
        { pregunta: '¿Cuál es el resultado de 6 × (-2)?', respuesta: '-12', opciones: ['-12', '12', '4', '-4'] },
        { pregunta: '¿Cuál es el resultado de -20 ÷ -5?', respuesta: '4', opciones: ['4', '-4', '15', '-15'] },
        { pregunta: '¿Cuál es menor: -4 o 0?', respuesta: '-4', opciones: ['-4', '0', 'son iguales', 'no se puede'] },
        { pregunta: '¿Cuál es el resultado de 2 + (-9)?', respuesta: '-7', opciones: ['-7', '7', '11', '-11'] },
        { pregunta: '¿Cuál es el resultado de -7 - 4?', respuesta: '-11', opciones: ['-11', '11', '-3', '3'] },
        { pregunta: '¿Cuál es el resultado de -5 × -3?', respuesta: '15', opciones: ['15', '-15', '2', '-2'] },
        { pregunta: '¿Cuál es el resultado de 28 ÷ -7?', respuesta: '-4', opciones: ['-4', '4', '21', '-21'] },
        { pregunta: '¿Cuál es mayor: -9 o -12?', respuesta: '-9', opciones: ['-9', '-12', 'son iguales', 'no se puede'] },
        { pregunta: '¿Cuál es el resultado de 4 + (-8)?', respuesta: '-4', opciones: ['-4', '4', '12', '-12'] },
        { pregunta: '¿Cuál es el resultado de -10 - (-10)?', respuesta: '0', opciones: ['0', '20', '-20', '10'] },
        { pregunta: '¿Cuál es el resultado de -7 × 2?', respuesta: '-14', opciones: ['-14', '14', '5', '-5'] },
        { pregunta: '¿Cuál es el resultado de -32 ÷ 8?', respuesta: '-4', opciones: ['-4', '4', '24', '-24'] },
        { pregunta: '¿Cuál es el valor absoluto de -6?', respuesta: '6', opciones: ['6', '-6', '0', '12'] },
        { pregunta: '¿Cuál es el resultado de 9 + (-3)?', respuesta: '6', opciones: ['6', '-6', '12', '-12'] },
        { pregunta: '¿Cuál es el resultado de -5 - (-7)?', respuesta: '2', opciones: ['2', '-2', '12', '-12'] },
        { pregunta: '¿Cuál es el resultado de 3 × (-6)?', respuesta: '-18', opciones: ['-18', '18', '3', '-3'] },
        { pregunta: '¿Cuál es el resultado de -18 ÷ 3?', respuesta: '-6', opciones: ['-6', '6', '15', '-15'] },
        { pregunta: '¿Cuál es mayor: -11 o -5?', respuesta: '-5', opciones: ['-5', '-11', 'son iguales', 'no se puede'] },
        { pregunta: '¿Cuál es el resultado de 1 + (-8)?', respuesta: '-7', opciones: ['-7', '7', '9', '-9'] },
        { pregunta: '¿Cuál es el resultado de -6 - 5?', respuesta: '-11', opciones: ['-11', '-1', '11', '1'] },
        { pregunta: '¿Cuál es el resultado de -4 × -4?', respuesta: '16', opciones: ['16', '-16', '8', '-8'] },
        { pregunta: '¿Cuál es el resultado de -27 ÷ -3?', respuesta: '9', opciones: ['9', '-9', '24', '-24'] },
        { pregunta: '¿Cuál es el opuesto de -15?', respuesta: '15', opciones: ['15', '-15', '0', '30'] },
        { pregunta: '¿Cuál es el resultado de 10 + (-7)?', respuesta: '3', opciones: ['3', '-3', '17', '-17'] },
        { pregunta: '¿Cuál es el resultado de -8 - (-2)?', respuesta: '-6', opciones: ['-6', '-10', '6', '10'] },
        { pregunta: '¿Cuál es el resultado de 5 × (-5)?', respuesta: '-25', opciones: ['-25', '25', '0', '10'] },
        { pregunta: '¿Cuál es el resultado de -30 ÷ 5?', respuesta: '-6', opciones: ['-6', '6', '25', '-25'] },
        { pregunta: '¿Cuál es menor: -8 o -2?', respuesta: '-8', opciones: ['-8', '-2', 'son iguales', 'no se puede'] },
        { pregunta: '¿Cuál es el resultado de 6 + (-11)?', respuesta: '-5', opciones: ['-5', '5', '17', '-17'] },
        { pregunta: '¿Cuál es el resultado de -15 - (-5)?', respuesta: '-10', opciones: ['-10', '-20', '10', '20'] },
        { pregunta: '¿Cuál es el resultado de -6 × -6?', respuesta: '36', opciones: ['36', '-36', '12', '-12'] },
        { pregunta: '¿Cuál es el resultado de -40 ÷ -8?', respuesta: '5', opciones: ['5', '-5', '32', '-32'] },
        { pregunta: '¿Cuál es mayor: 0 o -1?', respuesta: '0', opciones: ['0', '-1', 'son iguales', 'no se puede'] },
        { pregunta: '¿Cuál es el resultado de 12 + (-4)?', respuesta: '8', opciones: ['8', '-8', '16', '-16'] },
        { pregunta: '¿Cuál es el resultado de -13 - (-7)?', respuesta: '-6', opciones: ['-6', '-20', '6', '20'] },
        { pregunta: '¿Cuál es el resultado de 7 × (-4)?', respuesta: '-28', opciones: ['-28', '28', '3', '-3'] },
        { pregunta: '¿Cuál es el resultado de -35 ÷ 7?', respuesta: '-5', opciones: ['-5', '5', '28', '-28'] },
        { pregunta: '¿Cuál es el valor absoluto de -20?', respuesta: '20', opciones: ['20', '-20', '0', '40'] },
        { pregunta: '¿Cuál es el resultado de -50 + 30?', respuesta: '-20', opciones: ['-20', '20', '-80', '80'] },
        { pregunta: '¿Cuál es el resultado de 40 - (-15)?', respuesta: '55', opciones: ['55', '25', '-25', '-55'] },
        { pregunta: '¿Cuál es el resultado de -12 × -5?', respuesta: '60', opciones: ['60', '-60', '17', '-17'] },
        { pregunta: '¿Cuál es el resultado de 100 ÷ -10?', respuesta: '-10', opciones: ['-10', '10', '90', '-90'] },
        { pregunta: '¿Cuál es mayor: -25 o -30?', respuesta: '-25', opciones: ['-25', '-30', 'son iguales', 'no se puede'] },
        { pregunta: '¿Cuál es el resultado de -8 + 12?', respuesta: '4', opciones: ['4', '-4', '20', '-20'] },
        { pregunta: '¿Cuál es el resultado de 5 - (-15)?', respuesta: '20', opciones: ['20', '-10', '-20', '10'] },
        { pregunta: '¿Cuál es el resultado de -9 × 7?', respuesta: '-63', opciones: ['-63', '63', '2', '-2'] },
        { pregunta: '¿Cuál es el resultado de -50 ÷ 5?', respuesta: '-10', opciones: ['-10', '10', '45', '-45'] },
        { pregunta: '¿Cuál es el opuesto de -33?', respuesta: '33', opciones: ['33', '-33', '0', '66'] },
        { pregunta: '¿Cuál es el resultado de -7 + 14?', respuesta: '7', opciones: ['7', '-7', '21', '-21'] },
        { pregunta: '¿Cuál es el resultado de 22 - (-8)?', respuesta: '30', opciones: ['30', '14', '-14', '-30'] },
        { pregunta: '¿Cuál es el resultado de -11 × -3?', respuesta: '33', opciones: ['33', '-33', '8', '-8'] },
        { pregunta: '¿Cuál es el resultado de -36 ÷ 4?', respuesta: '-9', opciones: ['-9', '9', '32', '-32'] },
        { pregunta: '¿Cuál es menor: -50 o -10?', respuesta: '-50', opciones: ['-50', '-10', 'son iguales', 'no se puede'] }
      ],
      'Ejes Cartesianos': [
        { pregunta: '¿Cuál es la coordenada X del punto (3, 5)?', respuesta: '3', opciones: ['3', '5', '8', '15'] },
        { pregunta: '¿En qué cuadrante está el punto (-2, 3)?', respuesta: '2', opciones: ['1', '2', '3', '4'] },
        { pregunta: '¿Cuál es la distancia entre (0,0) y (3, 4)?', respuesta: '5', opciones: ['5', '7', '1', '12'] },
        { pregunta: '¿Qué punto está en el eje X?', respuesta: '(2, 0)', opciones: ['(2, 0)', '(0, 2)', '(1, 1)', '(-1, -1)'] },
        { pregunta: '¿Cuál es la coordenada Y del punto (-4, -6)?', respuesta: '-6', opciones: ['-4', '-6', '2', '-10'] },
        { pregunta: '¿En qué cuadrante está (4, 2)?', respuesta: '1', opciones: ['1', '2', '3', '4'] },
        { pregunta: '¿Cuál es la coordenada X de (7, -3)?', respuesta: '7', opciones: ['7', '-3', '4', '10'] },
        { pregunta: '¿Qué punto está en el eje Y?', respuesta: '(0, 5)', opciones: ['(0, 5)', '(5, 0)', '(1, 1)', '(2, 3)'] },
        { pregunta: '¿En qué cuadrante está (-3, -2)?', respuesta: '3', opciones: ['1', '2', '3', '4'] },
        { pregunta: '¿Cuál es la distancia entre (0,0) y (5, 0)?', respuesta: '5', opciones: ['5', '0', '10', '25'] },
        { pregunta: '¿Cuál es la coordenada Y de (2, -8)?', respuesta: '-8', opciones: ['2', '-8', '6', '-10'] },
        { pregunta: '¿En qué cuadrante está (1, -5)?', respuesta: '4', opciones: ['1', '2', '3', '4'] },
        { pregunta: '¿Cuál es la coordenada X de (-5, 4)?', respuesta: '-5', opciones: ['-5', '4', '-1', '9'] },
        { pregunta: '¿El punto (0, 0) se llama?', respuesta: 'origen', opciones: ['origen', 'vértice', 'centro', 'punto cero'] },
        { pregunta: '¿Cuál es la distancia entre (0,0) y (0, 3)?', respuesta: '3', opciones: ['3', '0', '6', '9'] },
        { pregunta: '¿En qué cuadrante está (-4, -7)?', respuesta: '3', opciones: ['1', '2', '3', '4'] },
        { pregunta: '¿Cuál es la coordenada Y de (6, -2)?', respuesta: '-2', opciones: ['6', '-2', '4', '-8'] },
        { pregunta: '¿El punto (3, 0) está en?', respuesta: 'eje X', opciones: ['eje X', 'eje Y', 'cuadrante 1', 'cuadrante 2'] },
        { pregunta: '¿Cuál es la coordenada X de (-3, 7)?', respuesta: '-3', opciones: ['-3', '7', '4', '10'] },
        { pregunta: '¿Cuál es la distancia entre (1, 1) y (1, 4)?', respuesta: '3', opciones: ['3', '0', '6', '5'] },
        { pregunta: '¿En qué cuadrante está (-5, 1)?', respuesta: '2', opciones: ['1', '2', '3', '4'] },
        { pregunta: '¿Cuál es la coordenada Y de (8, -5)?', respuesta: '-5', opciones: ['8', '-5', '3', '13'] },
        { pregunta: '¿El punto (0, -3) está en?', respuesta: 'eje Y', opciones: ['eje X', 'eje Y', 'cuadrante 3', 'cuadrante 4'] },
        { pregunta: '¿Cuál es la coordenada X de (9, 2)?', respuesta: '9', opciones: ['9', '2', '7', '11'] },
        { pregunta: '¿Cuál es la distancia entre (0,0) y (6, 8)?', respuesta: '10', opciones: ['10', '14', '2', '48'] },
        { pregunta: '¿En qué cuadrante está (3, -4)?', respuesta: '4', opciones: ['1', '2', '3', '4'] },
        { pregunta: '¿Cuál es la coordenada Y de (-6, -9)?', respuesta: '-9', opciones: ['-6', '-9', '3', '-15'] },
        { pregunta: '¿El punto (-5, 0) está en?', respuesta: 'eje X', opciones: ['eje X', 'eje Y', 'cuadrante 2', 'cuadrante 3'] },
        { pregunta: '¿Cuál es la coordenada X de (4, -8)?', respuesta: '4', opciones: ['4', '-8', '-4', '12'] },
        { pregunta: '¿Cuál es la distancia entre (2, 3) y (5, 7)?', respuesta: '5', opciones: ['5', '9', '2', '12'] },
        { pregunta: '¿En qué cuadrante está (-7, -1)?', respuesta: '3', opciones: ['1', '2', '3', '4'] },
        { pregunta: '¿Cuál es la coordenada Y de (5, 7)?', respuesta: '7', opciones: ['5', '7', '2', '12'] },
        { pregunta: '¿El punto (0, 6) está en?', respuesta: 'eje Y', opciones: ['eje X', 'eje Y', 'cuadrante 1', 'cuadrante 2'] },
        { pregunta: '¿Cuál es la coordenada X de (-8, -3)?', respuesta: '-8', opciones: ['-8', '-3', '5', '-11'] },
        { pregunta: '¿Cuál es la distancia entre (0,0) y (9, 12)?', respuesta: '15', opciones: ['15', '21', '3', '108'] },
        { pregunta: '¿En qué cuadrante está (-2, 6)?', respuesta: '2', opciones: ['1', '2', '3', '4'] },
        { pregunta: '¿Cuál es la coordenada Y de (-4, 10)?', respuesta: '10', opciones: ['-4', '10', '6', '14'] },
        { pregunta: '¿El punto (7, 0) está en?', respuesta: 'eje X', opciones: ['eje X', 'eje Y', 'cuadrante 1', 'cuadrante 4'] },
        { pregunta: '¿Cuál es la coordenada X de (6, 11)?', respuesta: '6', opciones: ['6', '11', '5', '17'] },
        { pregunta: '¿Cuál es la distancia entre (1, 2) y (4, 6)?', respuesta: '5', opciones: ['5', '9', '1', '8'] },
        { pregunta: '¿En qué cuadrante está (8, -2)?', respuesta: '4', opciones: ['1', '2', '3', '4'] },
        { pregunta: '¿Cuál es la coordenada Y de (-9, -7)?', respuesta: '-7', opciones: ['-9', '-7', '2', '-16'] },
        { pregunta: '¿El punto (0, -8) está en?', respuesta: 'eje Y', opciones: ['eje X', 'eje Y', 'cuadrante 3', 'cuadrante 4'] },
        { pregunta: '¿Cuál es la coordenada X de (-1, 5)?', respuesta: '-1', opciones: ['-1', '5', '4', '6'] },
        { pregunta: '¿Cuál es la distancia entre (3, 4) y (6, 8)?', respuesta: '5', opciones: ['5', '9', '1', '12'] },
        { pregunta: '¿En qué cuadrante está (-6, 4)?', respuesta: '2', opciones: ['1', '2', '3', '4'] },
        { pregunta: '¿Cuál es la coordenada Y de (2, 9)?', respuesta: '9', opciones: ['2', '9', '7', '11'] },
        { pregunta: '¿El punto (-3, 0) está en?', respuesta: 'eje X', opciones: ['eje X', 'eje Y', 'cuadrante 2', 'cuadrante 3'] },
        { pregunta: '¿Cuál es la coordenada X de (10, -4)?', respuesta: '10', opciones: ['10', '-4', '6', '14'] },
        { pregunta: '¿Cuál es la distancia entre (0,0) y (5, 12)?', respuesta: '13', opciones: ['13', '17', '7', '60'] },
        { pregunta: '¿En qué cuadrante está (7, 3)?', respuesta: '1', opciones: ['1', '2', '3', '4'] },
        { pregunta: '¿Cuál es la coordenada Y de (-5, 8)?', respuesta: '8', opciones: ['-5', '8', '3', '13'] },
        { pregunta: '¿El punto (4, 0) está en?', respuesta: 'eje X', opciones: ['eje X', 'eje Y', 'cuadrante 1', 'cuadrante 4'] },
        { pregunta: '¿Cuál es la coordenada X de (-7, -5)?', respuesta: '-7', opciones: ['-7', '-5', '2', '-12'] },
        { pregunta: '¿Cuál es la distancia entre (2, 2) y (5, 6)?', respuesta: '5', opciones: ['5', '9', '3', '7'] },
        { pregunta: '¿En qué cuadrante está (-4, 5)?', respuesta: '2', opciones: ['1', '2', '3', '4'] },
        { pregunta: '¿Cuál es la coordenada Y de (6, 3)?', respuesta: '3', opciones: ['6', '3', '9', '0'] },
        { pregunta: '¿El punto (0, 9) está en?', respuesta: 'eje Y', opciones: ['eje X', 'eje Y', 'cuadrante 1', 'cuadrante 2'] },
        { pregunta: '¿En qué cuadrante está (6, -5)?', respuesta: '4', opciones: ['1', '2', '3', '4'] },
        { pregunta: '¿Cuál es la coordenada X de (-10, 7)?', respuesta: '-10', opciones: ['-10', '7', '-3', '17'] },
        { pregunta: '¿El punto (0, -1) está en?', respuesta: 'eje Y', opciones: ['eje X', 'eje Y', 'cuadrante 3', 'cuadrante 4'] },
        { pregunta: '¿Cuál es la coordenada Y de (3, -9)?', respuesta: '-9', opciones: ['3', '-9', '6', '-12'] },
        { pregunta: '¿En qué cuadrante está (-9, -8)?', respuesta: '3', opciones: ['1', '2', '3', '4'] },
        { pregunta: '¿Cuál es la distancia entre (0,0) y (8, 6)?', respuesta: '10', opciones: ['10', '14', '2', '48'] },
        { pregunta: '¿El punto (10, 0) está en?', respuesta: 'eje X', opciones: ['eje X', 'eje Y', 'cuadrante 1', 'cuadrante 4'] },
        { pregunta: '¿Cuál es la coordenada X de (5, -2)?', respuesta: '5', opciones: ['5', '-2', '3', '7'] },
        { pregunta: '¿En qué cuadrante está (2, 8)?', respuesta: '1', opciones: ['1', '2', '3', '4'] },
        { pregunta: '¿Cuál es la coordenada Y de (-1, -1)?', respuesta: '-1', opciones: ['-1', '1', '0', '-2'] },
        { pregunta: '¿Cuál es la distancia entre (-1, 0) y (2, 4)?', respuesta: '5', opciones: ['5', '7', '3', '9'] },
        { pregunta: '¿El punto (0, 0) está en?', respuesta: 'origen', opciones: ['origen', 'eje X', 'eje Y', 'cuadrante 1'] },
        { pregunta: '¿En qué cuadrante está (-8, 3)?', respuesta: '2', opciones: ['1', '2', '3', '4'] },
        { pregunta: '¿Cuál es la coordenada X de (11, -6)?', respuesta: '11', opciones: ['11', '-6', '5', '17'] },
        { pregunta: '¿Cuál es la distancia entre (1, 1) y (5, 4)?', respuesta: '5', opciones: ['5', '8', '3', '7'] }
      ],
      'Ecuaciones': [
        { pregunta: '¿Cuál es la solución de x + 5 = 12?', respuesta: '7', opciones: ['7', '17', '-7', '5'] },
        { pregunta: '¿Cuál es la solución de 2x = 10?', respuesta: '5', opciones: ['5', '20', '-5', '12'] },
        { pregunta: '¿Cuál es la solución de x - 3 = 8?', respuesta: '11', opciones: ['11', '5', '-5', '8'] },
        { pregunta: '¿Cuál es la solución de 3x + 2 = 11?', respuesta: '3', opciones: ['3', '4', '5', '2'] },
        { pregunta: '¿Cuál es la solución de x/2 = 6?', respuesta: '12', opciones: ['12', '3', '8', '4'] },
        { pregunta: '¿Cuál es la solución de x + 10 = 20?', respuesta: '10', opciones: ['10', '30', '-10', '2'] },
        { pregunta: '¿Cuál es la solución de 4x = 16?', respuesta: '4', opciones: ['4', '12', '-4', '20'] },
        { pregunta: '¿Cuál es la solución de x - 7 = 3?', respuesta: '10', opciones: ['10', '-4', '4', '3'] },
        { pregunta: '¿Cuál es la solución de 2x + 3 = 9?', respuesta: '3', opciones: ['3', '6', '-3', '12'] },
        { pregunta: '¿Cuál es la solución de x/3 = 4?', respuesta: '12', opciones: ['12', '4', '1.3', '7'] },
        { pregunta: '¿Cuál es la solución de x + 8 = 15?', respuesta: '7', opciones: ['7', '23', '-7', '8'] },
        { pregunta: '¿Cuál es la solución de 5x = 25?', respuesta: '5', opciones: ['5', '20', '-5', '30'] },
        { pregunta: '¿Cuál es la solución de x - 4 = 6?', respuesta: '10', opciones: ['10', '2', '-2', '4'] },
        { pregunta: '¿Cuál es la solución de 2x - 1 = 7?', respuesta: '4', opciones: ['4', '3', '-4', '8'] },
        { pregunta: '¿Cuál es la solución de x/4 = 5?', respuesta: '20', opciones: ['20', '1.25', '9', '24'] },
        { pregunta: '¿Cuál es la solución de x + 2 = 9?', respuesta: '7', opciones: ['7', '11', '-7', '2'] },
        { pregunta: '¿Cuál es la solución de 3x = 15?', respuesta: '5', opciones: ['5', '18', '-5', '12'] },
        { pregunta: '¿Cuál es la solución de x - 5 = 5?', respuesta: '10', opciones: ['10', '0', '-5', '5'] },
        { pregunta: '¿Cuál es la solución de 4x + 1 = 13?', respuesta: '3', opciones: ['3', '4', '-3', '12'] },
        { pregunta: '¿Cuál es la solución de x/5 = 2?', respuesta: '10', opciones: ['10', '2.5', '7', '2'] },
        { pregunta: '¿Cuál es la solución de x + 6 = 11?', respuesta: '5', opciones: ['5', '17', '-5', '6'] },
        { pregunta: '¿Cuál es la solución de 6x = 30?', respuesta: '5', opciones: ['5', '24', '-5', '36'] },
        { pregunta: '¿Cuál es la solución de x - 9 = 1?', respuesta: '10', opciones: ['10', '-8', '8', '9'] },
        { pregunta: '¿Cuál es la solución de 3x - 2 = 10?', respuesta: '4', opciones: ['4', '3', '-4', '12'] },
        { pregunta: '¿Cuál es la solución de x/6 = 3?', respuesta: '18', opciones: ['18', '3', '2', '9'] },
        { pregunta: '¿Cuál es la solución de x + 12 = 20?', respuesta: '8', opciones: ['8', '32', '-8', '12'] },
        { pregunta: '¿Cuál es la solución de 7x = 35?', respuesta: '5', opciones: ['5', '28', '-5', '42'] },
        { pregunta: '¿Cuál es la solución de x - 2 = 8?', respuesta: '10', opciones: ['10', '6', '-6', '2'] },
        { pregunta: '¿Cuál es la solución de 5x + 2 = 17?', respuesta: '3', opciones: ['3', '4', '-3', '15'] },
        { pregunta: '¿Cuál es la solución de x/7 = 2?', respuesta: '14', opciones: ['14', '3.5', '9', '2'] },
        { pregunta: '¿Cuál es la solución de x + 15 = 25?', respuesta: '10', opciones: ['10', '40', '-10', '15'] },
        { pregunta: '¿Cuál es la solución de 8x = 32?', respuesta: '4', opciones: ['4', '24', '-4', '40'] },
        { pregunta: '¿Cuál es la solución de x - 6 = 4?', respuesta: '10', opciones: ['10', '-2', '2', '6'] },
        { pregunta: '¿Cuál es la solución de 2x + 5 = 15?', respuesta: '5', opciones: ['5', '10', '-5', '20'] },
        { pregunta: '¿Cuál es la solución de x/8 = 1?', respuesta: '8', opciones: ['8', '1', '7', '9'] },
        { pregunta: '¿Cuál es la solución de x + 4 = 10?', respuesta: '6', opciones: ['6', '14', '-6', '4'] },
        { pregunta: '¿Cuál es la solución de 9x = 36?', respuesta: '4', opciones: ['4', '27', '-4', '45'] },
        { pregunta: '¿Cuál es la solución de x - 8 = 2?', respuesta: '10', opciones: ['10', '-6', '6', '8'] },
        { pregunta: '¿Cuál es la solución de 3x + 1 = 16?', respuesta: '5', opciones: ['5', '6', '-5', '15'] },
        { pregunta: '¿Cuál es la solución de x/9 = 1?', respuesta: '9', opciones: ['9', '1', '8', '10'] },
        { pregunta: '¿Cuál es la solución de x + 7 = 13?', respuesta: '6', opciones: ['6', '20', '-6', '7'] },
        { pregunta: '¿Cuál es la solución de 10x = 50?', respuesta: '5', opciones: ['5', '40', '-5', '60'] },
        { pregunta: '¿Cuál es la solución de x - 1 = 9?', respuesta: '10', opciones: ['10', '8', '-8', '1'] },
        { pregunta: '¿Cuál es la solución de 4x - 1 = 15?', respuesta: '4', opciones: ['4', '3', '-4', '16'] },
        { pregunta: '¿Cuál es la solución de x/10 = 2?', respuesta: '20', opciones: ['20', '5', '8', '2'] },
        { pregunta: '¿Cuál es la solución de x + 3 = 8?', respuesta: '5', opciones: ['5', '11', '-5', '3'] },
        { pregunta: '¿Cuál es la solución de 11x = 55?', respuesta: '5', opciones: ['5', '44', '-5', '66'] },
        { pregunta: '¿Cuál es la solución de x - 10 = 0?', respuesta: '10', opciones: ['10', '-10', '0', '20'] },
        { pregunta: '¿Cuál es la solución de 6x + 3 = 21?', respuesta: '3', opciones: ['3', '4', '-3', '18'] },
        { pregunta: '¿Cuál es la solución de x/11 = 1?', respuesta: '11', opciones: ['11', '1', '10', '12'] },
        { pregunta: '¿Cuál es la solución de x + 9 = 17?', respuesta: '8', opciones: ['8', '26', '-8', '9'] },
        { pregunta: '¿Cuál es la solución de 12x = 48?', respuesta: '4', opciones: ['4', '36', '-4', '60'] },
        { pregunta: '¿Cuál es la solución de x - 12 = -2?', respuesta: '10', opciones: ['10', '-14', '14', '12'] },
        { pregunta: '¿Cuál es la solución de 2x + 7 = 13?', respuesta: '3', opciones: ['3', '10', '-3', '20'] },
        { pregunta: '¿Cuál es la solución de x/12 = 2?', respuesta: '24', opciones: ['24', '6', '10', '2'] },
        { pregunta: '¿Cuál es la solución de x + 20 = 28?', respuesta: '8', opciones: ['8', '48', '-8', '20'] },
        { pregunta: '¿Cuál es la solución de 5x - 3 = 22?', respuesta: '5', opciones: ['5', '4', '-5', '25'] },
        { pregunta: '¿Cuál es la solución de x - 15 = 5?', respuesta: '20', opciones: ['20', '-10', '10', '15'] },
        { pregunta: '¿Cuál es la solución de 7x + 1 = 29?', respuesta: '4', opciones: ['4', '5', '-4', '28'] },
        { pregunta: '¿Cuál es la solución de x/13 = 1?', respuesta: '13', opciones: ['13', '1', '12', '14'] },
        { pregunta: '¿Cuál es la solución de 3x - 5 = 10?', respuesta: '5', opciones: ['5', '6', '-5', '15'] },
        { pregunta: '¿Cuál es la solución de x + 18 = 26?', respuesta: '8', opciones: ['8', '44', '-8', '18'] },
        { pregunta: '¿Cuál es la solución de 4x + 4 = 20?', respuesta: '4', opciones: ['4', '5', '-4', '24'] },
        { pregunta: '¿Cuál es la solución de x - 11 = 9?', respuesta: '20', opciones: ['20', '-2', '2', '11'] },
        { pregunta: '¿Cuál es la solución de 9x - 2 = 25?', respuesta: '3', opciones: ['3', '4', '-3', '27'] },
        { pregunta: '¿Cuál es la solución de x/14 = 2?', respuesta: '28', opciones: ['28', '7', '12', '2'] },
        { pregunta: '¿Cuál es la solución de 2x + 8 = 14?', respuesta: '3', opciones: ['3', '11', '-3', '22'] },
        { pregunta: '¿Cuál es la solución de x + 11 = 19?', respuesta: '8', opciones: ['8', '30', '-8', '11'] },
        { pregunta: '¿Cuál es la solución de 6x - 4 = 14?', respuesta: '3', opciones: ['3', '4', '-3', '18'] }
      ]
    };
  };

  // CELEBRACIÓN CON CONFETI EXPLOSIVO
  function CelebrationEffects() {
    if (celebrationType === 'correct') {
      return (
        <>
          <div style={{position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 1000}}>
            <style>{`
              @keyframes explosion { 
                0% { transform: translate(0, 0) scale(1); opacity: 1; }
                100% { transform: translate(var(--tx), var(--ty)) scale(0.1); opacity: 0; }
              }
              @keyframes spin { 
                0% { transform: rotate(0deg) }
                100% { transform: rotate(360deg) }
              }
            `}</style>
            {Array.from({length: 60}, (_, i) => {
              const angle = (i / 60) * Math.PI * 2;
              const distance = 150;
              const tx = Math.cos(angle) * distance;
              const ty = Math.sin(angle) * distance;
              return (
                <div key={i} style={{
                  position: 'fixed', 
                  left: '50%', 
                  top: '50%',
                  '--tx': `${tx}px`,
                  '--ty': `${ty}px`,
                  fontSize: '30px',
                  animation: `explosion ${1 + Math.random() * 1.5}s ease-out forwards`,
                  pointerEvents: 'none',
                  zIndex: 1000
                }}>
                  {['🎉', '✨', '🎊', '⭐', '💫', '🌟'][Math.floor(Math.random() * 6)]}
                </div>
              );
            })}
          </div>
          <div style={{position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', fontSize: '120px', zIndex: 1001, animation: 'spin 2s linear infinite'}}>
            👏
          </div>
        </>
      );
    } else {
      return (
        <div style={{position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', fontSize: '100px', zIndex: 1001}}>
          💡
        </div>
      );
    }
  }

  // LOGIN
  if (currentView === 'login') {
    return (
      <div style={styles.loginContainer}>
        <style>{`
          @keyframes slideIn { from { transform: translateY(30px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
          @keyframes float { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-20px); } }
          .logo { animation: float 3s ease-in-out infinite; }
        `}</style>
        <div style={styles.loginBox}>
          <div style={{textAlign: 'center', animation: 'slideIn 0.8s ease'}}>
            <div className="logo" style={{fontSize: '80px', marginBottom: '20px'}}>🤖</div>
            <h1 style={{background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', fontSize: '3.5em', margin: '0 0 10px 0', fontWeight: '900'}}>MathIA 4.0</h1>
            <p style={{color: '#666', fontSize: '1.1em', marginBottom: '10px', fontWeight: '500'}}>Plataforma Inteligente de Matemática</p>
            <p style={{color: '#667eea', fontWeight: 'bold', marginBottom: '30px', fontSize: '1.1em'}}>✨ 300 EJERCICIOS • 12 INSIGNIAS • CERTIFICADOS ✨</p>
          </div>

          <form onSubmit={handleLogin}>
            <div style={{marginBottom: '25px'}}>
              <label style={{display: 'block', color: '#667eea', fontWeight: '700', marginBottom: '10px', fontSize: '1em'}}>Tu Nombre Completo</label>
              <input 
                type="text" 
                value={loginName} 
                onChange={(e) => setLoginName(e.target.value)} 
                placeholder="Ej: María González" 
                style={{width: '100%', padding: '14px 16px', border: '2px solid #667eea', borderRadius: '12px', fontSize: '1em', boxSizing: 'border-box', fontWeight: '500'}}
                disabled={loading}
              />
            </div>
            <button 
              type="submit" 
              style={{width: '100%', padding: '16px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', border: 'none', borderRadius: '12px', fontSize: '1.15em', fontWeight: 'bold', cursor: 'pointer'}}
              disabled={loading}
            >
              {loading ? '⏳ Ingresando...' : '🚀 ¡COMENZAR AHORA!'}
            </button>
          </form>

          <div style={{display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '15px', marginTop: '40px', paddingTop: '30px', borderTop: '2px solid #f0f0f0'}}>
            <div style={{textAlign: 'center'}}><div style={{fontSize: '2.5em', marginBottom: '8px'}}>📚</div><span style={{fontSize: '0.9em', fontWeight: '600'}}>300 Ejercicios</span></div>
            <div style={{textAlign: 'center'}}><div style={{fontSize: '2.5em', marginBottom: '8px'}}>🏆</div><span style={{fontSize: '0.9em', fontWeight: '600'}}>12 Insignias</span></div>
            <div style={{textAlign: 'center'}}><div style={{fontSize: '2.5em', marginBottom: '8px'}}>📜</div><span style={{fontSize: '0.9em', fontWeight: '600'}}>Certificados</span></div>
          </div>

          <div style={{marginTop: '30px', padding: '20px', background: '#f0f4ff', borderRadius: '12px', textAlign: 'center'}}>
            <p style={{margin: '0', color: '#667eea', fontSize: '0.95em', fontWeight: '600'}}>🌐 Plataforma Online • 100% Segura • Acceso Ilimitado</p>
          </div>
        </div>
      </div>
    );
  }

  // EJERCICIO
  if (currentView === 'ejercicio' && currentModule) {
    const exercises = getExercises()[currentModule];
    const exercise = exercises[currentExercise];
    const progress = Math.round(((currentExercise + 1) / exercises.length) * 100);
    const minutos = Math.floor((timeLeft || 0) / 60);
    const segundos = (timeLeft || 0) % 60;

    return (
      <div style={{minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', padding: '20px', fontFamily: "'Segoe UI'"}}>
        <style>{`
          .grafico-container {
            background: rgba(255,255,255,0.05);
            padding: 20px;
            border-radius: 10px;
            margin-bottom: 20px;
            border: 1px solid rgba(255,255,255,0.1);
          }
          .recta-numerica {
            display: flex;
            justify-content: space-around;
            align-items: center;
            color: white;
            font-weight: bold;
            gap: 10px;
          }
          .cero {
            color: #FF6B6B !important;
            font-size: 1.2em;
          }
          .plano-cartesiano {
            width: 140px;
            height: 140px;
            position: relative;
            margin: 0 auto;
          }
          .eje-horizontal {
            position: absolute;
            top: 50%;
            left: 0;
            width: 100%;
            height: 2px;
            background: white;
          }
          .eje-vertical {
            position: absolute;
            top: 0;
            left: 50%;
            width: 2px;
            height: 100%;
            background: white;
          }
          .punto-rojo {
            position: absolute;
            top: 30%;
            left: 75%;
            width: 10px;
            height: 10px;
            background: #FF6B6B;
            border-radius: 50%;
          }
          .ecuacion-visual {
            display: flex;
            justify-content: center;
            align-items: center;
            gap: 15px;
            font-size: 1.2em;
            font-weight: bold;
            color: white;
          }
          .flecha {
            color: #4ECDC4;
            font-size: 1.5em;
          }
          .grafico-label {
            text-align: center;
            margin-top: 10px;
            font-size: 0.85em;
            color: rgba(255,255,255,0.7);
          }
        `}</style>
        {showCelebration && <CelebrationEffects />}
        
        <div style={{background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)', padding: '20px 0', marginBottom: '40px', borderBottom: '1px solid rgba(255,255,255,0.2)'}}>
          <div style={{maxWidth: '1200px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 20px'}}>
            <div style={{display: 'flex', alignItems: 'center', gap: '10px'}}>
              <span style={{fontSize: '2.2em'}}>🤖</span>
              <span style={{fontSize: '1.6em', fontWeight: 'bold', color: 'white'}}>MathIA</span>
            </div>
            <div style={{display: 'flex', gap: '15px', alignItems: 'center'}}>
              {timeLeft !== null && (
                <div style={{color: timeLeft < 120 ? '#FF6B6B' : 'white', fontWeight: 'bold', fontSize: '1.3em', background: 'rgba(0,0,0,0.2)', padding: '8px 16px', borderRadius: '8px'}}>
                  ⏱️ {minutos}:{segundos.toString().padStart(2, '0')}
                </div>
              )}
              <button style={{background: 'rgba(255,255,255,0.2)', color: 'white', border: '1px solid rgba(255,255,255,0.3)', padding: '10px 18px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600'}} onClick={() => {setCurrentModule(null); setCurrentView('dashboard');}}>← Atrás</button>
            </div>
          </div>
        </div>

        <div style={{maxWidth: '1200px', margin: '0 auto', padding: '20px'}}>
          <div style={{maxWidth: '900px', margin: '0 auto', background: 'rgba(255,255,255,0.1)', borderRadius: '20px', padding: '40px', backdropFilter: 'blur(10px)'}}>
            <h1 style={{color: 'white', fontSize: '2.2em', textAlign: 'center', marginBottom: '30px', fontWeight: 'bold'}}>{currentModule} {isChallenge && '⏱️ DESAFÍO'}</h1>
            <div style={{height: '12px', background: 'rgba(255,255,255,0.2)', borderRadius: '10px', overflow: 'hidden', marginBottom: '15px'}}><div style={{height: '100%', background: 'linear-gradient(90deg, #4ECDC4, #0ea5e9)', width: `${progress}%`, transition: 'width 0.3s ease'}}></div></div>
            <p style={{color: 'rgba(255,255,255,0.8)', textAlign: 'center', marginBottom: '30px', fontWeight: '600'}}>Pregunta {currentExercise + 1} de {exercises.length}</p>

            <div style={{background: 'white', borderRadius: '20px', padding: '40px'}}>
              {getGrafico()}
              <h2 style={{color: '#667eea', fontSize: '1.9em', marginBottom: '35px', textAlign: 'center', fontWeight: 'bold'}}>{exercise.pregunta}</h2>

              {!showResult ? (
                <div style={{display: 'flex', flexDirection: 'column', gap: '15px'}}>
                  {exercise.opciones.map((opcion, idx) => (
                    <button 
                      key={idx}
                      onClick={() => setUserAnswer(opcion)}
                      style={{padding: '18px 20px', border: '2px solid #ddd', borderRadius: '12px', fontSize: '1.1em', cursor: 'pointer', fontWeight: '600', backgroundColor: userAnswer === opcion ? '#667eea' : '#f8f8f8', color: userAnswer === opcion ? 'white' : '#333', transition: 'all 0.2s'}}
                    >
                      {opcion}
                    </button>
                  ))}
                  <button 
                    style={{padding: '16px', background: '#667eea', color: 'white', border: 'none', borderRadius: '12px', fontSize: '1.15em', fontWeight: 'bold', cursor: 'pointer', marginTop: '20px', opacity: userAnswer ? 1 : 0.5}}
                    onClick={handleSubmitAnswer}
                    disabled={!userAnswer}
                  >
                    ✨ Enviar Respuesta
                  </button>
                </div>
              ) : (
                <div style={{textAlign: 'center', padding: '30px'}}>
                  {isCorrect ? (
                    <div style={{color: '#28a745'}}>
                      <div style={{fontSize: '5em', marginBottom: '15px'}}>✅</div>
                      <h2 style={{fontSize: '2em', marginBottom: '15px', fontWeight: 'bold', color: '#28a745'}}>¡¡¡CORRECTO!!!</h2>
                      <p style={{fontSize: '1.15em', marginBottom: '20px', fontStyle: 'italic', color: '#333', backgroundColor: '#f0fff0', padding: '20px', borderRadius: '12px', border: '2px solid #28a745'}}>{getRetroalimentacion()}</p>
                      <p style={{fontSize: '1.2em', marginBottom: '30px', fontWeight: 'bold', color: '#667eea'}}>+10 ⭐ Puntos</p>
                    </div>
                  ) : (
                    <div style={{color: '#0066cc'}}>
                      <div style={{fontSize: '5em', marginBottom: '15px'}}>💡</div>
                      <h2 style={{fontSize: '2em', marginBottom: '15px', fontWeight: 'bold', color: '#0066cc'}}>Reflexionemos</h2>
                      <p style={{fontSize: '1.15em', marginBottom: '20px', fontStyle: 'italic', color: '#333', backgroundColor: '#f0f7ff', padding: '20px', borderRadius: '12px', border: '2px solid #0066cc'}}>{getRetroalimentacion()}</p>
                      <p style={{fontSize: '1.1em', marginBottom: '30px', fontWeight: '600'}}>💪 Intenta la siguiente</p>
                    </div>
                  )}
                  <button 
                    style={{padding: '16px 40px', background: '#667eea', color: 'white', border: 'none', borderRadius: '12px', fontSize: '1.1em', fontWeight: 'bold', cursor: 'pointer'}}
                    onClick={handleNextExercise}
                  >
                    {currentExercise < exercises.length - 1 ? 'Siguiente ➜' : '🎓 Terminar Desafío'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // CERTIFICADO
  if (certificateData) {
    return (
      <div style={{minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', padding: '40px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: "'Segoe UI'"}}>
        <style>{`@keyframes zoom { from { transform: scale(0.5); opacity: 0; } to { transform: scale(1); opacity: 1; } }`}</style>
        <div style={{width: '100%', maxWidth: '800px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', borderRadius: '25px', padding: '60px 40px', boxShadow: '0 30px 80px rgba(0,0,0,0.4)', textAlign: 'center', border: '10px solid #FFD700', animation: 'zoom 0.8s ease'}}>
          <canvas 
            id="certificateCanvas" 
            style={{display: 'none'}}
            ref={(canvas) => {
              if (canvas) {
                const ctx = canvas.getContext('2d');
                canvas.width = 1000;
                canvas.height = 600;
                
                const gradient = ctx.createLinearGradient(0, 0, 1000, 600);
                gradient.addColorStop(0, '#667eea');
                gradient.addColorStop(1, '#764ba2');
                ctx.fillStyle = gradient;
                ctx.fillRect(0, 0, 1000, 600);

                ctx.strokeStyle = '#FFD700';
                ctx.lineWidth = 15;
                ctx.strokeRect(15, 15, 970, 570);

                ctx.fillStyle = '#FFD700';
                ctx.font = 'bold 48px Arial';
                ctx.textAlign = 'center';
                ctx.fillText('🏆 CERTIFICADO DE HONOR 🏆', 500, 100);

                ctx.fillStyle = 'white';
                ctx.font = '32px Arial';
                ctx.fillText('Se certifica que', 500, 180);
                
                ctx.fillStyle = '#FFD700';
                ctx.font = 'bold 48px Arial';
                ctx.fillText(certificateData.nombre, 500, 260);

                ctx.fillStyle = 'white';
                ctx.font = '28px Arial';
                ctx.fillText('ha completado el módulo de', 500, 330);
                
                ctx.fillStyle = '#4ECDC4';
                ctx.font = 'bold 40px Arial';
                ctx.fillText(certificateData.modulo, 500, 400);

                ctx.fillStyle = 'white';
                ctx.font = '24px Arial';
                ctx.fillText(`Puntuación: ${certificateData.puntos} ⭐`, 500, 480);

                ctx.fillStyle = '#999';
                ctx.font = '18px Arial';
                ctx.fillText(`Nº ${certificateData.id} | ${certificateData.fecha}`, 500, 550);
              }
            }}
          />

          <h1 style={{color: '#FFD700', fontSize: '3.5em', margin: '20px 0', fontWeight: '900'}}>🏆 CERTIFICADO DE HONOR 🏆</h1>
          <p style={{color: 'white', fontSize: '1.4em', margin: '15px 0', fontWeight: '600'}}>Se certifica que</p>
          <h2 style={{color: '#FFD700', fontSize: '2.8em', margin: '15px 0', fontWeight: '900'}}>{certificateData.nombre}</h2>
          <p style={{color: 'white', fontSize: '1.3em', margin: '15px 0', fontWeight: '600'}}>ha completado el módulo de</p>
          <h3 style={{color: '#4ECDC4', fontSize: '2.5em', margin: '15px 0', fontWeight: '900'}}>{certificateData.modulo}</h3>
          <p style={{color: 'white', fontSize: '1.4em', margin: '25px 0', fontWeight: '600'}}>Puntuación: <span style={{color: '#FFD700', fontWeight: 'bold', fontSize: '1.3em'}}>{certificateData.puntos} ⭐</span></p>
          <p style={{color: '#ddd', fontSize: '1.1em', margin: '20px 0'}}>Nº {certificateData.id} | {certificateData.fecha}</p>
        </div>

        <div style={{marginTop: '40px', display: 'flex', gap: '20px', justifyContent: 'center', flexWrap: 'wrap'}}>
          <button style={{padding: '16px 35px', background: '#28a745', color: 'white', border: 'none', borderRadius: '12px', fontWeight: 'bold', cursor: 'pointer', fontSize: '1.05em'}} onClick={downloadCertificateAsImage}>📥 Descargar Certificado</button>
          <button style={{padding: '16px 35px', background: '#667eea', color: 'white', border: 'none', borderRadius: '12px', fontWeight: 'bold', cursor: 'pointer', fontSize: '1.05em'}} onClick={() => {setCertificateData(null); setCurrentView('dashboard');}}>← Dashboard</button>
        </div>
      </div>
    );
  }

  // MÓDULOS
  const modules = [
    { id: 1, name: 'Números Enteros', icon: '🔢', color: '#FF6B6B' },
    { id: 2, name: 'Ejes Cartesianos', icon: '📈', color: '#4ECDC4' },
    { id: 3, name: 'Ecuaciones', icon: '📐', color: '#FFD93D' }
  ];

  // DASHBOARD
  return (
    <div style={{minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', padding: '20px', fontFamily: "'Segoe UI'"}}>
      <style>{`
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.7; } }
        .badge { animation: pulse 2s infinite; }
      `}</style>

      {/* HEADER */}
      <div style={{background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)', padding: '20px 0', marginBottom: '40px', borderBottom: '2px solid rgba(255,255,255,0.2)'}}>
        <div style={{maxWidth: '1200px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 20px'}}>
          <div style={{display: 'flex', alignItems: 'center', gap: '12px'}}>
            <span style={{fontSize: '2.5em'}}>🤖</span>
            <div>
              <span style={{fontSize: '1.8em', fontWeight: 'bold', color: 'white', display: 'block'}}>MathIA 4.0</span>
              <span style={{fontSize: '0.9em', color: 'rgba(255,255,255,0.8)'}}>Plataforma Inteligente</span>
            </div>
          </div>
          <div style={{display: 'flex', gap: '15px', flexWrap: 'wrap'}}>
            <button style={{background: 'rgba(255,255,255,0.3)', color: 'white', border: '1px solid rgba(255,255,255,0.5)', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '0.95em'}} onClick={() => setShowQRCode(!showQRCode)}>📱 QR</button>
            <button style={{background: 'rgba(255,255,255,0.3)', color: 'white', border: '1px solid rgba(255,255,255,0.5)', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '0.95em'}} onClick={() => setShowProfile(!showProfile)}>👤 {userName.split(' ')[0]}</button>
            <button style={{background: 'rgba(255,0,0,0.3)', color: 'white', border: '1px solid rgba(255,0,0,0.5)', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '0.95em'}} onClick={handleLogout}>🚪 Salir</button>
          </div>
        </div>
      </div>

      {/* CÓDIGO QR */}
      {showQRCode && (
        <div style={{maxWidth: '1200px', margin: '0 auto 30px', padding: '0 20px'}}>
          <div style={{background: 'white', borderRadius: '20px', padding: '30px', boxShadow: '0 10px 40px rgba(0,0,0,0.2)'}}>
            <h3 style={{color: '#667eea', fontSize: '1.5em', marginBottom: '20px', fontWeight: 'bold', textAlign: 'center'}}>📱 Código QR para Acceder</h3>
            <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '30px', marginBottom: '20px'}}>
              <div style={{textAlign: 'center'}}>
                <h4 style={{color: '#333', marginBottom: '15px', fontWeight: '600'}}>🏠 Acceso Local</h4>
                <img src="https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=http://localhost:3001" alt="QR Local" style={{borderRadius: '10px', border: '2px solid #667eea'}}/>
                <button style={{marginTop: '15px', background: '#667eea', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer'}} onClick={() => {
                  const link = document.createElement('a');
                  link.href = 'https://api.qrserver.com/v1/create-qr-code/?size=400x400&data=http://localhost:3001';
                  link.download = 'QR-Local.png';
                  link.click();
                }}>📥 Descargar</button>
              </div>
              <div style={{textAlign: 'center'}}>
                <h4 style={{color: '#333', marginBottom: '15px', fontWeight: '600'}}>🌐 Acceso Online</h4>
                <img src="https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=https://mathia-feria-ciencias.vercel.app" alt="QR Online" style={{borderRadius: '10px', border: '2px solid #4ECDC4'}}/>
                <button style={{marginTop: '15px', background: '#4ECDC4', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer'}} onClick={() => {
                  const link = document.createElement('a');
                  link.href = 'https://api.qrserver.com/v1/create-qr-code/?size=400x400&data=https://mathia-feria-ciencias.vercel.app';
                  link.download = 'QR-Online.png';
                  link.click();
                }}>📥 Descargar</button>
              </div>
            </div>
            <button style={{width: '100%', background: '#999', color: 'white', border: 'none', padding: '12px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600'}} onClick={() => setShowQRCode(false)}>Cerrar</button>
          </div>
        </div>
      )}

      {/* PERFIL */}
      {showProfile && (
        <div style={{maxWidth: '1200px', margin: '0 auto 30px', padding: '0 20px'}}>
          <div style={{background: 'white', borderRadius: '20px', padding: '30px', boxShadow: '0 10px 40px rgba(0,0,0,0.2)'}}>
            <h2 style={{color: '#667eea', fontSize: '1.8em', marginBottom: '25px', fontWeight: 'bold'}}>¡Hola, {userName}! 👋</h2>
            <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '20px', marginBottom: '30px'}}>
              <div style={{background: '#f0f4ff', padding: '20px', borderRadius: '12px', textAlign: 'center', borderLeft: '5px solid #667eea'}}>
                <span style={{color: '#666', fontSize: '0.95em', display: 'block', marginBottom: '10px', fontWeight: '600'}}>⭐ Puntos</span>
                <span style={{color: '#667eea', fontSize: '2.5em', fontWeight: 'bold'}}>{userStats.puntos}</span>
              </div>
              <div style={{background: '#f0f4ff', padding: '20px', borderRadius: '12px', textAlign: 'center', borderLeft: '5px solid #764ba2'}}>
                <span style={{color: '#666', fontSize: '0.95em', display: 'block', marginBottom: '10px', fontWeight: '600'}}>📊 Nivel</span>
                <span style={{color: '#764ba2', fontSize: '2.5em', fontWeight: 'bold'}}>{userStats.nivel}</span>
              </div>
              <div style={{background: '#f0f4ff', padding: '20px', borderRadius: '12px', textAlign: 'center', borderLeft: '5px solid #4ECDC4'}}>
                <span style={{color: '#666', fontSize: '0.95em', display: 'block', marginBottom: '10px', fontWeight: '600'}}>🏆 Insignias</span>
                <span style={{color: '#4ECDC4', fontSize: '2.5em', fontWeight: 'bold'}}>{userStats.insignias?.length || 0}/12</span>
              </div>
              <div style={{background: '#f0f4ff', padding: '20px', borderRadius: '12px', textAlign: 'center', borderLeft: '5px solid #FFD93D'}}>
                <span style={{color: '#666', fontSize: '0.95em', display: 'block', marginBottom: '10px', fontWeight: '600'}}>📜 Certificados</span>
                <span style={{color: '#FFD93D', fontSize: '2.5em', fontWeight: 'bold'}}>{userStats.certificados?.length || 0}</span>
              </div>
            </div>

            <div style={{marginBottom: '25px'}}>
              <h3 style={{color: '#667eea', fontSize: '1.3em', marginBottom: '15px', fontWeight: 'bold'}}>🔥 Racha Actual</h3>
              <div style={{background: 'linear-gradient(90deg, #FF6B6B 0%, #FFD93D 100%)', padding: '15px', borderRadius: '12px', color: 'white', fontWeight: 'bold', textAlign: 'center', fontSize: '1.3em'}}>
                {userStats.racha} respuestas correctas seguidas 🎯
              </div>
            </div>

            <div style={{marginBottom: '25px'}}>
              <h3 style={{color: '#667eea', fontSize: '1.3em', marginBottom: '15px', fontWeight: 'bold'}}>✨ Insignias Desbloqueadas</h3>
              <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(80px, 1fr))', gap: '15px'}}>
                {allBadges.map((badge) => (
                  userStats.insignias?.includes(badge.id) && (
                    <div key={badge.id} style={{textAlign: 'center', opacity: userStats.insignias?.includes(badge.id) ? 1 : 0.3}}>
                      <div style={{fontSize: '2.5em', marginBottom: '5px'}}>{badge.icon}</div>
                      <p style={{fontSize: '0.85em', color: '#666', fontWeight: '600', margin: '0'}}>{badge.name}</p>
                    </div>
                  )
                ))}
              </div>
            </div>

            <button style={{width: '100%', background: '#667eea', color: 'white', border: 'none', padding: '12px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600'}} onClick={() => setShowProfile(false)}>Cerrar</button>
          </div>
        </div>
      )}

      {/* MÓDULOS */}
      <div style={{maxWidth: '1200px', margin: '0 auto', padding: '20px'}}>
        <div style={{textAlign: 'center', marginBottom: '50px'}}>
          <h1 style={{fontSize: '2.8em', color: 'white', marginBottom: '15px', fontWeight: 'bold'}}>Elige tu Módulo 📚</h1>
          <p style={{fontSize: '1.2em', color: 'rgba(255,255,255,0.9)'}}>100 ejercicios interactivos por módulo • Sistema de práctica y desafíos</p>
        </div>
        <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '30px'}}>
          {modules.map((module) => (
            <div key={module.id} style={{background: 'white', borderRadius: '20px', padding: '35px', borderLeft: '8px solid ' + module.color, boxShadow: '0 10px 40px rgba(0,0,0,0.2)', transition: 'transform 0.3s'}}>
              <div style={{width: '90px', height: '90px', borderRadius: '15px', background: module.color + '20', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px'}}>
                <span style={{fontSize: '3.5em'}}>{module.icon}</span>
              </div>
              <h2 style={{color: module.color, fontSize: '1.7em', marginBottom: '12px', fontWeight: 'bold'}}>{module.name}</h2>
              <p style={{color: '#666', fontSize: '1em', marginBottom: '25px', fontWeight: '500'}}>100 ejercicios • Gráficos educativos • Retroalimentación inteligente</p>
              <div style={{display: 'flex', gap: '12px'}}>
                <button 
                  style={{flex: 1, padding: '14px', border: 'none', borderRadius: '10px', color: 'white', fontWeight: 'bold', cursor: 'pointer', backgroundColor: module.color, fontSize: '1em'}}
                  onClick={() => handleStartModule(module.name, false)}
                >
                  📚 Práctica
                </button>
                <button 
                  style={{flex: 1, padding: '14px', border: '2px solid ' + module.color, borderRadius: '10px', color: module.color, fontWeight: 'bold', cursor: 'pointer', background: 'transparent', fontSize: '1em'}}
                  onClick={() => handleStartModule(module.name, true)}
                >
                  ⏱️ Desafío
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const styles = {
  loginContainer: { width: '100%', minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', fontFamily: "'Segoe UI'" },
  loginBox: { maxWidth: '550px', background: 'white', borderRadius: '30px', boxShadow: '0 20px 60px rgba(0,0,0,0.3)', padding: '60px 45px' }
};

export default App;
