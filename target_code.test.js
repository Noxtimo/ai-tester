import { processPayment } from './target_code.js';

describe('processPayment', () => {
    test('should resolve with success status for valid amount', async () => {
        const result = await processPayment(100);
        expect(result).toHaveProperty('status', 'success');
        expect(result.amount).toBe(100);
        expect(result).toHaveProperty('transactionId');
    });

    test('should throw error for non-positive amount', async () => {
        await expect(processPayment(0)).rejects.toThrow("Amount must be greater than zero");
        await expect(processPayment(-10)).rejects.toThrow("Amount must be greater than zero");
    });
});