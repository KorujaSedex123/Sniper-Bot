// sniper-dry-run.js
import WebSocket from 'ws';
import { getPublicRequest } from './productionClient.js';
import { CONFIG } from './config.js';
import logger from './logger.js';

// Usamos um Set para performance máxima na verificação de existência
const knownSymbols = new Set();
let isSniping = false; // Trava para evitar processamento duplicado

/**
 * Passo 1: Pré-carregar todos os símbolos existentes da Produção
 */
async function populateInitialSymbols() {
    logger.info('[DRY RUN] Pré-carregando símbolos de produção...');
    try {
        const data = await getPublicRequest('/api/v3/exchangeInfo');
        data.symbols.forEach(symbol => {
            knownSymbols.add(symbol.symbol);
        });
        logger.info(`[DRY RUN] ${knownSymbols.size} símbolos carregados. Monitorando novas listagens...`);
    } catch (error) {
       logger.error('[DRY RUN] Erro ao carregar símbolos iniciais:', error.message);
        process.exit(1); // Não podemos continuar sem isso
    }
}

/**
 * Passo 2: Conectar ao WebSocket de Mini-Ticker de Produção
 */
function connectToWebSocket() {
    // Escuta o stream de 'All Market Mini Tickers'
    const ws = new WebSocket('wss://stream.binance.com:9443/ws/!miniTicker@arr');

    ws.on('open', () => {
        logger.info('[DRY RUN] Conectado ao WebSocket de Produção.');
    });

    ws.on('message', (data) => {
        const tickers = JSON.parse(data.toString());
        
        for (const ticker of tickers) {
            const symbol = ticker.s; // 's' é a chave para 'symbol'

            // O SÍMBOLO É NOVO?
            if (!knownSymbols.has(symbol)) {
                // SINAL!
                handleNewListing(symbol);
            }
        }
    });

    ws.on('error', (err) => {
        logger.error('[DRY RUN] Erro no WebSocket:', err.message);
    });

    ws.on('close', () => {
        logger.info('[DRY RUN] WebSocket desconectado. Tentando reconectar em 5 segundos...');
        setTimeout(connectToWebSocket, 5000); // Reconexão automática
    });
}

/**
 * Passo 3: Lidar com a nova listagem (O SINAL - MODO DRY RUN)
 * @param {string} symbol - O novo símbolo detectado (ex: 'NEWCOINBUSD')
 */
async function handleNewListing(symbol) {
    // Adiciona imediatamente ao Set para não processar de novo
    knownSymbols.add(symbol);

    // Filtra para garantir que é o par que queremos (ex: termina com 'USDT')
    // E verifica se já não estamos processando um "snipe"
    if (symbol.endsWith(CONFIG.QUOTE_ASSET) && !isSniping) {
        isSniping = true; // Trava
        
        logger.info('=================================================================');
        logger.info(`🚨🚨🚨 [DRY RUN] NOVA LISTAGEM DETECTADA: ${symbol} 🚨🚨🚨`);
        logger.info(`[DRY RUN] SIMULANDO compra de $${CONFIG.QUOTE_ORDER_QTY} de ${symbol}`);
        logger.info('[DRY RUN] Em um bot real, a ordem MARKET seria enviada AGORA.');
        logger.info('[DRY RUN] Em seguida, buscaria filtros e enviaria a ordem OCO.');
        logger.info('=================================================================');

        // Em vez de executar, apenas liberamos a trava após um tempo
        setTimeout(() => {
            logger.info(`[DRY RUN] Simulação para ${symbol} concluída. Voltando a monitorar.`);
            isSniping = false; // Libera a trava
        }, 1000); 
    }
}


/**
 * Inicialização do Bot (Dry Run)
 */
async function main() {
    await populateInitialSymbols();
    connectToWebSocket();
}

main();