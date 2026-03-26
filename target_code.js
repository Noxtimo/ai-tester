export async function processPayment(amount) {

    if (amount <= 0) {
        throw new Error("Amount must be greater than zero");
    }
    
    return new Promise((resolve) => {
        setTimeout(() => {
            
            resolve({ 
                status: "success", 
                amount: amount, 
                transactionId: Math.floor(Math.random() * 10000) 
            });
        }, 500);
    });
}