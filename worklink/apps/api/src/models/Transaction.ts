import mongoose, { Schema, Document, Types } from 'mongoose';

export type PaymentProvider = 'stripe' | 'paypal';
export type TransactionStatus = 'authorized' | 'captured' | 'refunded' | 'failed';

export interface ITransaction extends Document {
  jobId: Types.ObjectId;
  userId: Types.ObjectId;
  providerId: Types.ObjectId;
  amount: number; // cents
  fee: number; // cents
  provider: PaymentProvider;
  providerRef: string; // paymentIntentId or orderId
  status: TransactionStatus;
}

const TransactionSchema = new Schema<ITransaction>(
  {
    jobId: { type: Schema.Types.ObjectId, ref: 'Job', required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    providerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    amount: { type: Number, required: true },
    fee: { type: Number, required: true },
    provider: { type: String, enum: ['stripe', 'paypal'], required: true },
    providerRef: { type: String, required: true },
    status: { type: String, enum: ['authorized', 'captured', 'refunded', 'failed'], required: true }
  },
  { timestamps: true }
);

export const Transaction = mongoose.model<ITransaction>('Transaction', TransactionSchema);
