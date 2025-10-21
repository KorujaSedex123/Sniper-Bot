// productionClient.js
import axios from 'axios';

const BASE_URL = 'https://api.binance.com';

/**
 * Envia uma requisição PÚBLICA (sem assinatura) para a API de Produção
 */
export async function getPublicRequest(endpoint, params = {}) {
    const url = `${BASE_URL}${endpoint}`;
    
    try {
        const response = await axios.get(url, { params });
        return response.data;
    } catch (error) {
        console.error(`Erro na requisição PÚBLICA ${endpoint}:`, 
            error.response ? error.response.data : error.message
        );
        throw error;
    }
}