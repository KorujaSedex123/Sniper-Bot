// testnetClient.js
import axios from 'axios';
import crypto from 'crypto';
import { config } from 'dotenv';

// Carrega as variáveis do .env.testnet
config({ path: '.env.testnet' });

const API_KEY = process.env.BINANCE_API_KEY;
const SECRET_KEY = process.env.BINANCE_SECRET_KEY;
const BASE_URL = 'https://testnet.binance.vision';

/**
 * Cria uma assinatura HMAC-SHA256
 */
function createSignature(queryString) {
    return crypto
        .createHmac('sha256', SECRET_KEY)
        .update(queryString)
        .digest('hex');
}

/**
 * Envia uma requisição assinada para a API do Testnet
 */
export async function sendSignedRequest(endpoint, method = 'POST', params = {}) {
    const timestamp = Date.now();
    const queryString = new URLSearchParams({ ...params, timestamp }).toString();
    const signature = createSignature(queryString);

    const url = `${BASE_URL}${endpoint}?${queryString}&signature=${signature}`;

    try {
        const response = await axios({
            method: method,
            url: url,
            headers: { 'X-MBX-APIKEY': API_KEY }
        });
        return response.data;
    } catch (error) {
        console.error(`Erro na requisição TESTNET ${method} ${endpoint}:`, 
            error.response ? error.response.data : error.message
        );
        throw error;
    }
}

/**
 * Busca os filtros de negociação (PRICE_FILTER, LOT_SIZE, NOTIONAL) para um símbolo
 */
export async function getSymbolFilters(symbol) {
    console.log(`Buscando filtros para ${symbol} no Testnet...`);
    try {
        const url = `${BASE_URL}/api/v3/exchangeInfo?symbol=${symbol}`;
        const response = await axios.get(url);
        const symbolInfo = response.data.symbols[0];

        if (!symbolInfo) {
            throw new Error(`Símbolo ${symbol} não encontrado no Testnet.`);
        }

        const filters = {
            tickSize: '0.01',   // Valor padrão
            stepSize: '0.01',   // Valor padrão
            minNotional: '0.0'  // Valor padrão
        };

        for (const f of symbolInfo.filters) {
            if (f.filterType === 'PRICE_FILTER') {
                filters.tickSize = f.tickSize;
            }
            if (f.filterType === 'LOT_SIZE') {
                filters.stepSize = f.stepSize;
            }
            if (f.filterType === 'NOTIONAL') {
                filters.minNotional = f.minNotional;
            }
        }
        
        console.log(`Filtros para ${symbol}:`, filters);
        return filters;
    } catch (error) {
        console.error(`Erro ao buscar filtros:`, error.message);
        throw error;
    }
}