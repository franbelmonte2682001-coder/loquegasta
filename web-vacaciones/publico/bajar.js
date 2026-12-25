// Cambia el PDF que se descarga según la comunidad elegida.
const lugar = document.getElementById('lugar'), pdf = document.getElementById('pdf-baja');
const pon = () => { pdf.href = '/' + lugar.value; };
lugar.addEventListener('change', pon); pon();
