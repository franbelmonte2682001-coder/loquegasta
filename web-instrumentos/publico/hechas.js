// Marca en la lista las canciones que ya has terminado en este navegador.
try {
  JSON.parse(localStorage.canciones || '[]').forEach((u) => document.querySelector(`.lista a[href*="canciones/${CSS.escape(u)}"]`)?.parentElement.classList.add('hecha'));
} catch { /* sin memoria: no se marca nada */ }
