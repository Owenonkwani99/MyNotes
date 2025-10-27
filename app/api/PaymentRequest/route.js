import prisma from '../../../lib/prisma';
class PaymentRequest {
  static async create(userId, amount, phoneNumber) {
    return prisma.paymentRequest.create({
      data: { 
        userId,
        amount,
        phoneNumber,
        status: 'PENDING'
      }
    });
  }
  
  static async findPendingByUserId(userId) {
    return prisma.paymentRequest.findFirst({
      where: {
        userId,
        status: 'PENDING'
      }
    });
  }
  
  static async updateStatus(id, status) {
    return prisma.paymentRequest.update({
      where: { id },
      data: { status }
    });
  }
  
  static async getUserPaymentHistory(userId) {
    return prisma.paymentRequest.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    });
  }
}

module.exports = PaymentRequest; 