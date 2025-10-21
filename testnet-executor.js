// testnet-executor.js
import { sendSignedRequest, getSymbolFilters } from './testnetClient.js';
import { formatByStepSize, formatByTickSize } from './utils.js';
import { CONFIG } from './config.js';

/**
 * O fluxo de execução do "Snipe", mas acionado manualmente no Testnet
 */
async function runExecutionTest() {
    const SYMBOL = CONFIG.TESTNET_SYMBOL;
    console.log(`--- Iniciando Teste de Execução no Testnet para ${SYMBOL} ---`);
    console.log(`ATENÇÃO: Certifique-se de ter saldo (ex: ${CONFIG.QUOTE_ASSET}) no Testnet!`);

    let filters;
    try {
        // 1. Buscar Filtros (ESSENCIAL!)
        filters = await getSymbolFilters(SYMBOL);

        // 1a. Verificar 'NOTIONAL'
        if (CONFIG.QUOTE_ORDER_QTY < parseFloat(filters.minNotional)) {
            console.error(`Falha: Quantidade ($${CONFIG.QUOTE_ORDER_QTY}) é menor que o 'minNotional' ($${filters.minNotional})`);
            return;
        }

        // 2. Colocar Ordem de Compra
        console.log(`Enviando ordem MARKET BUY de $${CONFIG.QUOTE_ORDER_QTY} ${CONFIG.QUOTE_ASSET} para ${SYMBOL}...`);
        const buyOrder = await sendSignedRequest('/api/v3/order', 'POST', {
            symbol: SYMBOL,
            side: 'BUY',
            type: 'MARKET',
            quoteOrderQty: CONFIG.QUOTE_ORDER_QTY
        });
        console.log('Ordem de Compra Executada:', buyOrder.status);

        if (buyOrder.status !== 'FILLED') {
            console.error('A ordem de compra não foi totalmente preenchida.');
            return;
        }

        const filledPrice = parseFloat(buyOrder.fills[0].price);
        const filledQty = parseFloat(buyOrder.executedQty);
        console.log(`Compra de ${filledQty} ${SYMBOL} a ${filledPrice} executada.`);

        // 3. Colocar Ordem OCO de Venda (USANDO OS FILTROS!)
        const takeProfitPrice = filledPrice * (1 + CONFIG.TAKE_PROFIT_PERCENTAGE / 100);
        const stopLossPrice = filledPrice * (1 - CONFIG.STOP_LOSS_PERCENTAGE / 100);
        // Colocamos o 'stopLimitPrice' um pouco abaixo do 'stopPrice' para garantir execução
        const stopLossLimitPrice = stopLossPrice * 0.99; 

        // FORMATAÇÃO CORRETA:
        const formattedQty = formatByStepSize(filledQty, filters.stepSize);
        const formattedTP = formatByTickSize(takeProfitPrice, filters.tickSize);
        const formattedSL = formatByTickSize(stopLossPrice, filters.tickSize);
        const formattedSLLimit = formatByTickSize(stopLossLimitPrice, filters.tickSize);
        
        // Verifica se a quantidade formatada não é zero
        if (parseFloat(formattedQty) === 0) {
            console.error(`Falha: A quantidade formatada (${formattedQty}) é zero. A quantidade original (${filledQty}) é muito pequena para o stepSize (${filters.stepSize}).`);
            return;
        }

        console.log(`Enviando ordem OCO:
            Quantidade: ${formattedQty} (Original: ${filledQty})
            Take Profit: ${formattedTP}
            Stop Loss: ${formattedSL}
            Stop Limit: ${formattedSLLimit}
        `);

        const ocoOrder = await sendSignedRequest('/api/v3/order/oco', 'POST', {
            symbol: SYMBOL,
            side: 'SELL',
            quantity: formattedQty,
            price: formattedTP,         // Preço da ordem LIMIT (Take Profit)
            stopPrice: formattedSL,     // Preço que dispara o STOP_LOSS
            stopLimitPrice: formattedSLLimit, // Preço da ordem LIMIT do STOP_LOSS
            stopLimitTimeInForce: 'GTC'
        });

        console.log('--- Teste de Execução CONCLUÍDO COM SUCESSO ---');
        console.log('Ordem OCO enviada:', ocoOrder.listClientOrderId);

    } catch (error) {
        console.error('--- Teste de Execução FALHOU ---');
        // O erro detalhado já foi logado pelo 'sendSignedRequest'
    }
}

// Para rodar o teste
runExecutionTest();