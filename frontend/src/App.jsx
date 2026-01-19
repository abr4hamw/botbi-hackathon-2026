import { useEffect, useState } from 'react';
import axios from 'axios';
import logoBotbi from './assets/logo.png'; 
import heroImg from './assets/hero.svg';

//Estilos globales
const styles = {
  global: `
    .reveal { opacity: 0; transform: translateY(50px); transition: all 0.8s ease-out; }
    .reveal.active { opacity: 1; transform: translateY(0); }
    html { scroll-behavior: smooth; }
    
    .btn-neon {
      background: linear-gradient(90deg, #a855f7, #d946ef);
      box-shadow: 0 0 15px #d946ef, 0 0 30px #a855f7;
      border: 1px solid rgba(255,255,255,0.4);
    }
    .btn-neon:hover {
      box-shadow: 0 0 25px #d946ef, 0 0 50px #a855f7;
      transform: scale(1.05);
    }

    /* CARRUSEL */
    @keyframes fadeRefresh {
      0% { opacity: 0; transform: translateY(10px); }
      100% { opacity: 1; transform: translateY(0); }
    }
    .animate-refresh {
      animation: fadeRefresh 0.8s cubic-bezier(0.4, 0, 0.2, 1) forwards;
    }
  `
};

//Iconos
const IconoNoticiasNeon = () => (
  <div className="relative flex items-center justify-center w-16 h-16 rounded-full bg-[#1a0b2e] shadow-[0_0_20px_#a855f7] border border-[#a855f7]/50">
    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#d8b4fe" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="drop-shadow-[0_0_5px_#d8b4fe]"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>
  </div>
);

const IconoMercadoNeon = () => (
  <div className="relative flex items-center justify-center w-16 h-16 rounded-full bg-[#0f172a] shadow-[0_0_20px_#3b82f6] border border-[#3b82f6]/50">
    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#60a5fa" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="drop-shadow-[0_0_5px_#60a5fa]"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>
  </div>
);

function App() {
  const [noticias, setNoticias] = useState([]);
  const [mercados, setMercados] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [indexTech, setIndexTech] = useState(0);
  const [indexNeg, setIndexNeg] = useState(0);
  
  //Estado para el Modal (Pop-up)
  const [modalOpen, setModalOpen] = useState(false);

  const techNoticias = noticias.filter(n => n.categoria === "Tecnología");
  const negociosNoticias = noticias.filter(n => n.categoria === "Negocios");

  //Datos
  useEffect(() => {
    const obtenerDatos = async () => {
      try {
        const resNoticias = await axios.get('http://127.0.0.1:8000/noticias');
        const resMercados = await axios.get('http://127.0.0.1:8000/mercados');
        setNoticias(resNoticias.data);
        setMercados(resMercados.data);
        setCargando(false);
      } catch (error) {
        console.error("Error:", error);
        setCargando(false);
      }
    };
    obtenerDatos();
  }, []);

  //Animacion fade In-Out en la pagina
  useEffect(() => {
    if (cargando) return;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add('active');
        else entry.target.classList.remove('active'); 
      });
    }, { threshold: 0.1 });
    
    setTimeout(() => {
        document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
    }, 100);
    return () => observer.disconnect();
  }, [cargando]);

  //Carusel
  useEffect(() => {
    if (techNoticias.length === 0) return;
    const intervalTech = setInterval(() => setIndexTech((prev) => (prev + 1) % techNoticias.length), 8000); 
    if (negociosNoticias.length === 0) return;
    const intervalNeg = setInterval(() => setIndexNeg((prev) => (prev + 1) % negociosNoticias.length), 9000);
    return () => { clearInterval(intervalTech); clearInterval(intervalNeg); };
  }, [techNoticias.length, negociosNoticias.length]);

  //Boton Suscribirse
  const handleSuscribirse = async () => {
    try {
      // Llamada al Backend para enviar el correo real
      await axios.get('http://127.0.0.1:8000/enviar-newsletter');
      // Abrir el modal de éxito
      setModalOpen(true);
    } catch (error) {
      console.error("Error enviando newsletter:", error);
      alert("Error al conectar con el servidor.");
    }
  };

  //Mensaje inicial mientras carga toda la data
  if (cargando) return <div className="min-h-screen flex items-center justify-center bg-[#3c0552]"><div className="text-white text-2xl animate-pulse">Cargando... 👻</div></div>;

  const currentTech = techNoticias.length > 0 ? techNoticias[indexTech] : null;
  const currentNeg = negociosNoticias.length > 0 ? negociosNoticias[indexNeg] : null;

  const recortarTexto = (texto, limite) => texto && texto.length > limite ? texto.substring(0, limite) + "..." : texto || "";

  return (
    <div className="min-h-screen bg-[#3c0552] font-sans text-white overflow-x-hidden relative">
      <style>{styles.global}</style>

      {/*Ventana del suscriborse*/}
      {modalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-refresh">
          <div className="bg-[#1a0b2e] border-2 border-[#d946ef] rounded-2xl p-8 max-w-sm w-full shadow-[0_0_50px_#d946efaa] text-center transform scale-100">
            <div className="mb-4 flex justify-center">
              <span className="text-5xl">✨</span>
            </div>
            <h3 className="text-2xl font-bold text-white mb-2">¡Suscripción Exitosa!</h3>
            <p className="text-gray-300 mb-6">
              Hemos enviado el resumen de noticias a tu correo. 
            </p>
            <button 
              onClick={() => setModalOpen(false)}
              className="bg-gradient-to-r from-[#a855f7] to-[#d946ef] text-white px-8 py-2 rounded-full font-bold hover:opacity-90 transition-opacity"
            >
              Aceptar
            </button>
          </div>
        </div>
      )}


      {/* Barra */}
      <nav className="fixed top-0 left-0 w-full h-20 bg-gradient-to-r from-[#5b087c] to-[#3c0552] shadow-xl z-50 border-b border-white/10 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6 h-full flex justify-between items-center">
          <img src={logoBotbi} alt="Botbi" className="h-12 w-auto object-contain" />
          <div className="hidden md:flex items-center gap-8">
            <a href="#tecnologia" className="text-sm font-bold tracking-wider hover:text-[#c084fc] transition-colors">TECNOLOGÍA</a>
            <a href="#negocios" className="text-sm font-bold tracking-wider hover:text-[#c084fc] transition-colors">NEGOCIOS</a>
            <a href="#mercado" className="text-sm font-bold tracking-wider hover:text-[#c084fc] transition-colors">MERCADO</a>
            
            {/* Evento del boton */}
            <button 
              onClick={handleSuscribirse}
              className="ml-4 btn-neon text-white px-6 py-2 rounded-full font-bold text-sm transition-all"
            >
              SUSCRÍBETE
            </button>
          </div>
        </div>
      </nav>

      {/* Sección Inicial */}
      <header className="relative pt-32 pb-20 px-6 max-w-7xl mx-auto min-h-[90vh] flex flex-col md:flex-row items-center justify-center gap-12 reveal">
        <div className="w-full md:w-5/12 space-y-8 text-center md:text-left md:pl-8 z-10">
          <span className="inline-block btn-neon text-white px-6 py-2 rounded-full text-sm font-extrabold tracking-wide">
            NUEVO: BOTBI DAILY 🚀
          </span>
          <h1 className="text-5xl md:text-7xl font-extrabold leading-tight drop-shadow-xl text-white">
            Las noticias más <br />relevantes y <br /> nuevas 🔥🔥
          </h1>
          <p className="text-xl text-gray-200 opacity-90 leading-relaxed max-w-lg mx-auto md:mx-0">
            Curadas por Inteligencia Artificial y entregadas en tiempo real para mantenerte siempre adelante.
          </p>
        </div>
        <div className="w-full md:w-1/2 flex justify-center relative z-0">
           <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-[#8a2be2] rounded-full blur-[120px] opacity-30"></div>
           <img src={heroImg} alt="Hero" className="relative z-10 w-full max-w-lg drop-shadow-2xl hover:scale-[1.02] transition-transform" />
        </div>
      </header>

      {/* Noticias*/}
      <div className="py-8 px-6 max-w-6xl mx-auto reveal">
        <div className="flex items-center gap-6 justify-start">
          <IconoNoticiasNeon />
          <h2 className="text-5xl md:text-6xl font-black tracking-tight text-white drop-shadow-xl">
            NOTICIAS
          </h2>
        </div>
      </div>

      {/* Sección Tecnología */}
      <section id="tecnologia" className="py-24 w-full bg-gradient-to-r from-[#022c22] to-[#115e59] shadow-inner relative reveal scroll-mt-20">
        <div className="max-w-6xl mx-auto px-6">
          <div className="mb-10 pl-4 border-l-4 border-emerald-400">
            <h3 className="inline-block bg-gradient-to-r from-[#059669] to-[#34d399] text-white px-6 py-2 rounded-full text-xl font-bold tracking-wide shadow-[0_0_20px_#34d399aa]">
              Tecnología
            </h3>
          </div>
          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl p-8 md:p-12 h-[500px] relative overflow-hidden flex flex-col justify-between shadow-2xl hover:bg-white/15">
            {currentTech ? (
              // Fade Out-In de cada noticia del carusel
              <div key={indexTech} className="h-full flex flex-col animate-refresh">
                <h4 className="text-3xl md:text-4xl font-bold text-white mb-6 leading-tight drop-shadow-sm">{currentTech.titulo}</h4>
                <div className="flex-grow">
                  <div className="float-right ml-6 mb-2 w-48 h-48 bg-gradient-to-br from-emerald-900 to-teal-500 rounded-2xl flex items-center justify-center shadow-2xl transform rotate-2 border border-white/20 overflow-hidden">
                     <img src="https://images.unsplash.com/photo-1518770660439-4636190af475?w=500&auto=format&fit=crop&q=60" className="w-full h-full object-cover opacity-80 mix-blend-overlay" />
                  </div>
                  <p className="text-lg text-emerald-50 leading-relaxed text-justify">{recortarTexto(currentTech.contenido, 380)}</p>
                </div>
                <div className="mt-4 flex flex-col gap-4 clear-both">
                  <a href={currentTech.url_original} target="_blank" className="self-start bg-emerald-500 hover:bg-emerald-400 text-white font-bold py-2 px-8 rounded-full shadow-lg hover:scale-105 text-sm">Leer más →</a>
                  <div className="flex gap-2">{techNoticias.map((_, i) => (<button key={i} onClick={() => setIndexTech(i)} className={`h-2 rounded-full transition-all duration-300 ${i === indexTech ? "w-8 bg-emerald-400 shadow-[0_0_10px_#34d399]" : "w-2 bg-white/30 hover:bg-white/50"}`} />))}</div>
                </div>
              </div>
            ) : (<div className="text-center text-white/50 m-auto">Cargando...</div>)}
          </div>
        </div>
      </section>

      <div className="h-24 bg-[#3c0552]"></div>

      {/* Seccíon Negocias */}
      <section id="negocios" className="py-24 w-full bg-gradient-to-r from-[#431407] to-[#7c2d12] shadow-inner relative reveal scroll-mt-20">
        <div className="max-w-6xl mx-auto px-6">
          <div className="mb-10 pl-4 border-l-4 border-orange-500">
             <h3 className="inline-block bg-gradient-to-r from-[#ea580c] to-[#fb923c] text-white px-6 py-2 rounded-full text-xl font-bold tracking-wide shadow-[0_0_20px_#fb923caa]">Negocios</h3>
          </div>
          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl p-8 md:p-12 h-[500px] relative overflow-hidden flex flex-col justify-between shadow-2xl hover:bg-white/15">
            {currentNeg ? (
              <div key={indexNeg} className="h-full flex flex-col animate-refresh">
                <h4 className="text-3xl md:text-4xl font-bold text-white mb-6 leading-tight drop-shadow-sm">{currentNeg.titulo}</h4>
                <div className="flex-grow">
                  <div className="float-right ml-6 mb-2 w-48 h-48 bg-gradient-to-br from-orange-900 to-red-500 rounded-2xl flex items-center justify-center shadow-2xl transform -rotate-2 border border-white/20 overflow-hidden">
                     <img src="https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=500&auto=format&fit=crop&q=60" className="w-full h-full object-cover opacity-80 mix-blend-overlay" />
                  </div>
                  <p className="text-lg text-orange-50 leading-relaxed text-justify">{recortarTexto(currentNeg.contenido, 380)}</p>
                </div>
                <div className="mt-4 flex flex-col gap-4 clear-both">
                   <a href={currentNeg.url_original} target="_blank" className="self-start bg-orange-500 hover:bg-orange-400 text-white font-bold py-2 px-8 rounded-full shadow-lg hover:scale-105 text-sm">Leer más →</a>
                  <div className="flex gap-2">{negociosNoticias.map((_, i) => (<button key={i} onClick={() => setIndexNeg(i)} className={`h-2 rounded-full transition-all duration-300 ${i === indexNeg ? "w-8 bg-orange-400 shadow-[0_0_10px_#fb923c]" : "w-2 bg-white/30 hover:bg-white/50"}`} />))}</div>
                </div>
              </div>
            ) : (<div className="text-center text-white/50 m-auto">Cargando...</div>)}
          </div>
        </div>
      </section>

      <div className="h-24 bg-[#3c0552]"></div>

      {/* Seccion Mercado */}
      <div className="py-8 px-6 max-w-6xl mx-auto reveal">
        <div className="flex items-center gap-6 justify-start">
          <IconoMercadoNeon />
          <h2 className="text-5xl md:text-6xl font-black tracking-tight text-white drop-shadow-xl">
            MERCADO
          </h2>
        </div>
      </div>

      <section id="mercado" className="py-24 w-full bg-gradient-to-r from-[#0f172a] to-[#1e3a8a] shadow-inner relative reveal scroll-mt-20">
        <div className="max-w-7xl mx-auto px-6">
          
          <div className="mb-12">
            <div className="mb-8 pl-4 border-l-4 border-blue-500">
              <h3 className="inline-block bg-gradient-to-r from-[#2563eb] to-[#3b82f6] text-white px-6 py-2 rounded-full text-xl font-bold tracking-wide shadow-[0_0_20px_#3b82f6aa]">
                Acciones (Top 10)
              </h3>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {mercados && mercados.acciones ? (
                mercados.acciones.map((accion, i) => (
                  <div key={i} className="bg-white/5 backdrop-blur-md border border-white/10 rounded-xl p-4 hover:bg-white/10 transition-all hover:scale-105 hover:shadow-[0_0_15px_#3b82f644] flex flex-col justify-between h-32">
                    <div>
                      <h4 className="text-xl font-bold text-blue-300">{accion.ticker}</h4>
                      <p className="text-xs text-blue-100/60 truncate">{accion.nombre}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-2xl font-black text-white">${accion.precio.toFixed(2)}</span>
                    </div>
                  </div>
                ))
              ) : (<div className="col-span-full text-center text-white/50">Cargando datos...</div>)}
            </div>
          </div>

          <div className="mb-12">
            <div className="mb-8 pl-4 border-l-4 border-indigo-500">
              <h3 className="inline-block bg-gradient-to-r from-[#4f46e5] to-[#6366f1] text-white px-6 py-2 rounded-full text-xl font-bold tracking-wide shadow-[0_0_20px_#6366f1aa]">
                Criptomonedas (Top 10)
              </h3>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {mercados && mercados.criptomonedas ? (
                mercados.criptomonedas.map((crypto, i) => (
                  <div key={i} className="bg-white/5 backdrop-blur-md border border-white/10 rounded-xl p-4 hover:bg-white/10 transition-all hover:scale-105 hover:shadow-[0_0_15px_#6366f144] flex flex-col justify-between h-32">
                    <div>
                      <h4 className="text-xl font-bold text-indigo-300">{crypto.ticker.replace('-USD','')}</h4>
                      <p className="text-xs text-indigo-100/60 truncate">{crypto.nombre}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-2xl font-black text-white">${crypto.precio.toLocaleString()}</span>
                    </div>
                  </div>
                ))
              ) : (<div className="col-span-full text-center text-white/50">Cargando datos...</div>)}
            </div>
          </div>

        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#2a0a3d] py-12 text-center text-white/60 text-sm reveal">
        <p className="mb-4">Desarrollado para el Hackathon 2026</p>
        <img src={logoBotbi} alt="Botbi" className="h-8 w-auto mx-auto opacity-50 hover:opacity-100 transition-opacity" />
      </footer>
    </div>
  );
}

export default App;