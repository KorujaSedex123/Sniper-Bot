// utils.js

/**
 * Formata um número de quantidade de acordo com o stepSize (filtro LOT_SIZE)
 * @param {number|string} value - A quantidade a ser formatada
 * @param {number|string} stepSize - O 'stepSize' do filtro LOT_SIZE
 * @returns {string} - A quantidade formatada
 */
export function formatByStepSize(value, stepSize) {
    const val = parseFloat(value);
    const step = parseFloat(stepSize);
    
    // Calcula a precisão com base no stepSize
    // Ex: stepSize 0.01 -> precision 2
    // Ex: stepSize 0.00001 -> precision 5
    const precision = Math.max(0, -Math.floor(Math.log10(step)));
    
    // Arredonda para baixo para o múltiplo mais próximo do stepSize
    const formattedValue = (Math.floor(val / step) * step).toFixed(precision);
    return formattedValue;
}

/**
 * Formata um preço de acordo com o tickSize (filtro PRICE_FILTER)
 * @param {number|string} value - O preço a ser formatado
 * @param {number|string} tickSize - O 'tickSize' do filtro PRICE_FILTER
 * @returns {string} - O preço formatado
 */
export function formatByTickSize(value, tickSize) {
    const val = parseFloat(value);
    const tick = parseFloat(tickSize);

    // Calcula a precisão com base no tickSize
    const precision = Math.max(0, -Math.floor(Math.log10(tick)));
    
    // Arredonda para o múltiplo mais próximo do tickSize (geralmente para baixo)
    const formattedValue = (Math.floor(val / tick) * tick).toFixed(precision);
    return formattedValue;
}