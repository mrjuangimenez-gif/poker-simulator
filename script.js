// Tipos de mesas basados en estrategia (sin contradicciones)
const boardTypes = [
    { type: 'seca', example: 'A-K-8 rainbow', actionFlop: 'bet 127% si proyecto color', details: 'Dos altas + media/baja con proyecto color: Polariza (fuertes/faroles).' },
    { type: 'coordinada', example: '9-8-7', actionFlop: 'check 100%', details: 'Mesas 10xx coordinadas o bajas como A-5-4: Juego empieza en turn.' },
    { type: 'monocolor', example: 'A-6-3 monocolor', actionFlop: 'check 100%', details: 'Cualquier monocolor: Check siempre.' },
    { type: 'seca_sin_10', example: '9-7-4 rainbow', actionFlop: 'bet 52%', details: 'Secas sin 10: Bet neutro.' },
    { type: 'default', example: 'K-7-4', actionFlop: 'bet 26%', details: 'Todo lo demás: Bet pequeño.' }
];

// Cartas para turn/river (seca/dinámica)
const turnCards = [
    { type: 'seca', example: 'A (overcard)', action: 'overbet 127-150% con dobles+, proyectos 4 outs+; check devaluadas.' },
    { type: 'dinamica', example: 'Completa color', action: 'bet 66-67% con colores/faroles blockers; check dobles/sets si colin.' }
];

const riverActions = [
    { type: 'brick', action: 'bet 52-67% value/faroles; bluffcatch top/mid pairs si proyectos fallidos.' },
    { type: 'completa', action: 'No bet fuertes devaluadas; pagar con ellas.' }
];

// Fases de simulación
let currentPhase = 'preFlop';
let currentBoard = {};
let userHand = 'Mano aleatoria (e.g., A-K)';

function startSimulation() {
    currentPhase = 'flop';
    currentBoard = getRandomBoard();
    document.getElementById('scenario').innerHTML = `<p>Pre-flop: Abres raise desde BTN, BB call.</p><p>Flop: ${currentBoard.example}</p><p>Tu mano: ${userHand}</p>`;
    showOptions(currentPhase);
    document.getElementById('feedback').innerHTML = '';
}

function getRandomBoard() {
    return boardTypes[Math.floor(Math.random() * boardTypes.length)];
}

function showOptions(phase) {
    let optionsHtml = `<h3>Elige acción en ${phase}:</h3>`;
    if (phase === 'flop') {
        optionsHtml += `
            <button onclick="decide('check')">Check</button>
            <button onclick="decide('bet 26%')">Bet 26%</button>
            <button onclick="decide('bet 52%')">Bet 52%</button>
            <button onclick="decide('bet 127%')">Overbet 127%</button>
        `;
    } else if (phase === 'turn') {
        let turnCard = getRandomTurn();
        optionsHtml = `<p>Turn: ${turnCard.example} (${turnCard.type})</p>${optionsHtml}`;
        optionsHtml += `
            <button onclick="decide('check')">Check</button>
            <button onclick="decide('bet 66%')">Bet 66-67%</button>
            <button onclick="decide('overbet 127%')">Overbet 127-150%</button>
            <button onclick="decide('raise')">Raise (vs probe)</button>
        `;
    } else if (phase === 'river') {
        let riverCard = getRandomRiver();
        optionsHtml = `<p>River: ${riverCard.example} (${riverCard.type})</p>${optionsHtml}`;
        optionsHtml += `
            <button onclick="decide('check')">Check</button>
            <button onclick="decide('bet 52%')">Bet 52-67%</button>
            <button onclick="decide('pot bet')">Pot bet 117-127%</button>
            <button onclick="decide('call')">Call (bluffcatch)</button>
            <button onclick="decide('fold')">Fold</button>
        `;
    }
    document.getElementById('options').innerHTML = optionsHtml;
}

function getRandomTurn() {
    return turnCards[Math.floor(Math.random() * turnCards.length)];
}

function getRandomRiver() {
    return riverActions[Math.floor(Math.random() * riverActions.length)];
}

function decide(action) {
    let expected = getExpectedAction(currentPhase);
    let feedback = action === expected ? 'Correcto!' : `Incorrecto. Deberías: ${expected}. Razón: ${currentBoard.details || turnCards[0].action || riverActions[0].action}`;
    document.getElementById('feedback').innerHTML = `<p>Feedback: ${feedback}</p>`;
    
    if (currentPhase === 'flop') {
        currentPhase = 'turn';
    } else if (currentPhase === 'turn') {
        currentPhase = 'river';
    } else {
        document.getElementById('options').innerHTML = '<button onclick="startSimulation()">Nueva Simulación</button>';
        return;
    }
    showOptions(currentPhase);
}

function getExpectedAction(phase) {
    if (phase === 'flop') {
        if (currentBoard.type === 'coordinada' || currentBoard.type === 'monocolor') return 'check';
        if (currentBoard.type === 'seca') return 'bet 127%';
        if (currentBoard.type === 'seca_sin_10') return 'bet 52%';
        return 'bet 26%';
    } else if (phase === 'turn') {
        // Simplificado: Si seca, overbet; dinámica, bet neutro o check.
        return Math.random() > 0.5 ? 'overbet 127%' : 'bet 66%';
    } else {
        // River: Value/farol o bluffcatch.
        return Math.random() > 0.5 ? 'bet 52%' : 'call';
    }
}