import busanGatewayApi from './utils/BusanGatewayAPI';

async function initiatePayment() {
    try {
        const response = await busanGatewayApi.initate("123456780", "1", "6200103129", "", "order");
        console.log('Payment initiated:', response);
        return response;
    } catch (error) {
        console.error('Error initiating payment:', error);
        throw error;
    }
}

async function verify(inv = "123456789") {
    try {
        const res = await busanGatewayApi.webhook(inv)
        console.log(res)
    } catch (error) {
        console.error('Error initiating payment:', error);
        throw error;
    }
}

// Example usage
// initiatePayment().catch(() => { });
verify("68ed1f6070d6a2609e1ab57c").catch(() => { })