// Elementos do DOM
const counterDisplay = document.getElementById('counterDisplay');
const statusIndicator = document.getElementById('statusIndicator');
const btnSensor = document.getElementById('btnSensor');
const btnCaixa = document.getElementById('btnCaixa');
const btnReset = document.getElementById('btnReset');

// Estado da aplicação
let totalFrascos = 0;
const LIMITE_BANDEJA = 100;

// Função para emitir o "Bipe" de aviso farmacêutico (suave) via Web Audio API
function emitirBipe() {
    try {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();

        oscillator.type = 'sine'; // Som senoidal puro e suave
        oscillator.frequency.setValueAtTime(880, audioCtx.currentTime); // Nota Lá (A5)
        
        // Volume suave com decaimento rápido para não ser agressivo
        gainNode.gain.setValueAtTime(0.15, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.4);

        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);

        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.4);
    } catch (e) {
        console.log("AudioContext não é suportado ou foi bloqueado pelo navegador.");
    }
}

// Atualiza a interface e faz a gestão dos bloqueios
function atualizarInterface() {
    counterDisplay.textContent = totalFrascos;

    if (totalFrascos >= LIMITE_BANDEJA) {
        totalFrascos = LIMITE_BANDEJA;
        counterDisplay.textContent = totalFrascos;
        counterDisplay.style.color = "var(--status-blocked)";

        // Modifica indicador de status para bloqueado
        statusIndicator.textContent = "BANDEJA CHEIA - ESTEIRA BLOQUEADA";
        statusIndicator.className = "status-indicator status-blocked";

        // Aplica o efeito visual que oculta e desativa os botões de entrada
        btnSensor.classList.add('hidden');
        btnCaixa.classList.add('hidden');
        
        // Emite o som do bipe
        emitirBipe();
    } else {
        // Estado normal de produção
        counterDisplay.style.color = "var(--text-main)";
        statusIndicator.textContent = "PRODUZINDO";
        statusIndicator.className = "status-indicator status-producing";
        
        // Exibe os botões novamente
        btnSensor.classList.remove('hidden');
        btnCaixa.classList.remove('hidden');
    }
}

// Eventos dos botões de entrada e controlo
btnSensor.addEventListener('click', () => {
    if (totalFrascos < LIMITE_BANDEJA) {
        totalFrascos += 1;
        atualizarInterface();
    }
});

btnCaixa.addEventListener('click', () => {
    if (totalFrascos < LIMITE_BANDEJA) {
        totalFrascos += 10;
        atualizarInterface();
    }
});

btnReset.addEventListener('click', () => {
    totalFrascos = 0;
    atualizarInterface();
});