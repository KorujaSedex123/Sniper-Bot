// config.js
export const CONFIG = {
    // Par que queremos "snipar". Ex: 'BUSD' ou 'USDT'
    QUOTE_ASSET: 'USDT',

    // Quantidade da QUOTE_ASSET para gastar
    QUOTE_ORDER_QTY: 15, // $15 (em valor de teste)

    // Configuração de Gerenciamento de Risco (OCO)
    TAKE_PROFIT_PERCENTAGE: 50, // Vender com 50% de lucro
    STOP_LOSS_PERCENTAGE: 15,   // Vender com 15% de prejuízo

    // --- Configurações do Testnet Executor ---
    TESTNET_SYMBOL: 'BTCUSDT' // Par para usar no Teste de Execução
};