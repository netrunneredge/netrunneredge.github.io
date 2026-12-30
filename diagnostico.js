// Diagnóstico: todo ocurre en el navegador. No se guarda ni se envía nada.
const preguntas = [
  ['negocio', '¿Qué tipo de negocio tienes?', { comida: 'Restaurante o comida', tienda: 'Tienda o venta de productos', citas: 'Servicios con cita', otro: 'Otro' }],
  ['meta', '¿Qué quieres resolver primero?', { publicar: 'Publicar más seguido', mensajes: 'Contestar los mensajes', anuncios: 'Conseguir clientes con anuncios', web: 'Tener página web' }],
  ['quien', '¿Quién haría las publicaciones?', { yo: 'Yo o alguien de mi equipo', ustedes: 'Nadie tiene tiempo. Prefiero que las hagan ustedes' }],
  ['volumen', '¿Cómo vas con los mensajes de clientes?', { pocos: 'Recibo pocos', bien: 'Recibo varios y los contesto a tiempo', pierdo: 'Se me quedan mensajes sin contestar' }],
  ['equipo', '¿Tienes una computadora para trabajar?', { si: 'Sí, Windows o Mac', no: 'No, trabajo desde el celular' }],
];

const corto = { negocio: 'Negocio', meta: 'Quiero', quien: 'Publica', volumen: 'Mensajes', equipo: 'Computadora' };

function recomendar(r) {
  const puedeKit = r.quien === 'yo' && r.equipo === 'si';
  if (r.meta === 'anuncios') return ['completo', 'Quieres clientes con anuncios. El Completo conecta tus anuncios de Meta con un WhatsApp que contesta solo.'];
  if (r.meta === 'web') return ['completo', 'Quieres una página web. El Completo la incluye, junto con WhatsApp y tus redes configuradas.'];
  if (r.volumen === 'pierdo') return ['completo', 'Se te quedan mensajes sin contestar. El Completo deja tu WhatsApp respondiendo en automático.'];
  if (r.meta === 'mensajes') {
    if (r.volumen === 'pocos' && puedeKit) return ['kit', 'Recibes pocos mensajes, así que todavía no necesitas automatizarlos. El Kit te prepara las respuestas y tú las envías. Si creces, después pasas al Completo.'];
    return ['completo', 'Quieres quitarte los mensajes de encima. El Completo deja tu WhatsApp respondiendo en automático.'];
  }
  if (puedeKit) return ['kit', 'Quieres publicar más, tienes quien lo haga y tienes computadora. Con el Kit preparas tu contenido sin pagar una instalación completa.'];
  if (r.quien === 'ustedes') return ['medida', 'Quieres publicar más y no tienes quien lo haga. Eso es producción de contenido cada mes, y ninguno de los dos paquetes la incluye.'];
  return ['medida', 'El Kit no funciona desde el celular. Cuéntanos qué publicas hoy y te decimos qué opción te sirve.'];
}

if (typeof document !== 'undefined') {
  const $ = s => document.querySelector(s), r = {}, quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const pregunta = $('#pregunta'), resultado = $('#resultado');
  const entrar = e => { if (!quieto) e.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 280, easing: 'ease-out' }); };

  function ver(i, enfocar = true) {
    if (i === preguntas.length) return final();
    const [id, texto, ops] = preguntas[i];
    pregunta.hidden = false; resultado.hidden = true;
    $('#paso').textContent = `Pregunta ${i + 1} de ${preguntas.length}`;
    document.querySelectorAll('#avance i').forEach((e, k) => e.classList.toggle('va', k <= i));
    const h = $('#texto'); h.textContent = texto;
    $('#opciones').replaceChildren(...Object.entries(ops).map(([v, t]) => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = t; b.setAttribute('aria-pressed', r[id] === v);
      b.onclick = () => { r[id] = v; ver(i + 1); };
      return b;
    }));
    const atras = $('#atras'); atras.style.visibility = i ? '' : 'hidden'; atras.onclick = () => ver(i - 1);
    entrar($('#opciones')); if (enfocar) h.focus({ preventScroll: true });
  }

  function final() {
    const [plan, motivo] = recomendar(r);
    pregunta.hidden = true; resultado.hidden = false;
    document.querySelectorAll('[data-plan]').forEach(e => { e.hidden = e.dataset.plan !== plan; });
    $('#motivo').textContent = motivo;
    $('#mensual').hidden = !(plan === 'completo' && r.quien === 'ustedes');
    const nombre = { kit: 'Kit netrunner', completo: 'Completo', medida: 'Plan a tu medida' }[plan];
    $('#titulo').textContent = { kit: 'Te conviene el Kit', completo: 'Te conviene el Completo', medida: 'Te conviene un plan a tu medida' }[plan];
    $('#mensaje').value = ['NETRUNNER', `Hice el diagnóstico y me salió: ${nombre}.`, ...preguntas.map(([id, , o]) => `- ${corto[id]}: ${o[r[id]]}`), 'Mi negocio se llama: '].join('\n');
    $('#copiado').textContent = '';
    entrar(resultado); $('#titulo').focus({ preventScroll: true });
    resultado.scrollIntoView({ block: 'start', behavior: quieto ? 'auto' : 'smooth' });
  }

  async function copiar() {
    const m = $('#mensaje');
    try { await navigator.clipboard.writeText(m.value); }
    catch { m.select(); if (!document.execCommand('copy')) { $('#copiado').textContent = 'No se pudo copiar. Selecciona el texto y cópialo.'; return; } }
    $('#copiado').textContent = 'Copiado. Ahora pégalo en el chat de Instagram.';
  }
  $('#copiar').onclick = copiar;
  $('#otra').onclick = () => { for (const k in r) delete r[k]; ver(0); scrollTo({ top: 0 }); };
  ver(0, false);
}
if (typeof module !== 'undefined') module.exports = { preguntas, recomendar };
