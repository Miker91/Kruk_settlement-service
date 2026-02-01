/**
 * Settlement model for debt restructuring and payment plans
 *
 * A settlement represents an agreement between Kruk and a debtor
 * to pay off debt in installments over time.
 */

export enum SettlementStatus {
  /**
   * Proposal sent, awaiting debtor acceptance
   */
  PROPOSED = 'PROPOSED',

  /**
   * Accepted by debtor, active payment plan
   */
  ACTIVE = 'ACTIVE',

  /**
   * Debtor missed payments, settlement at risk
   */
  DELINQUENT = 'DELINQUENT',

  /**
   * Settlement broken due to non-payment
   */
  DEFAULTED = 'DEFAULTED',

  /**
   * All installments paid, settlement complete
   */
  COMPLETED = 'COMPLETED',

  /**
   * Settlement cancelled before completion
   */
  CANCELLED = 'CANCELLED',
}

export enum InstallmentStatus {
  SCHEDULED = 'SCHEDULED',
  PENDING = 'PENDING',  // Due date approaching
  PAID = 'PAID',
  OVERDUE = 'OVERDUE',
  WAIVED = 'WAIVED',  // Forgiven
}

export interface Settlement {
  id: string;
  caseId: string;
  debtorId: string;

  // Settlement terms
  originalDebt: number;
  settlementAmount: number;  // May be less than original (discount)
  discountPercent: number;
  currency: string;

  // Status
  status: SettlementStatus;

  // Schedule
  numberOfInstallments: number;
  installmentAmount: number;
  firstDueDate: Date;
  lastDueDate: Date;

  // Progress
  paidInstallments: number;
  paidAmount: number;
  remainingAmount: number;
  overdueAmount: number;

  // Dates
  createdAt: Date;
  updatedAt: Date;
  acceptedAt?: Date;
  completedAt?: Date;
  defaultedAt?: Date;

  // Metadata
  proposedBy: string;
  acceptedBy?: string;
  notes?: string;
}

export interface Installment {
  id: string;
  settlementId: string;
  number: number;
  amount: number;
  dueDate: Date;
  status: InstallmentStatus;
  paidAt?: Date;
  paymentId?: string;  // Link to payment in payment-service
}

export interface CreateSettlementDto {
  caseId: string;
  debtorId: string;
  originalDebt: number;
  settlementAmount: number;
  numberOfInstallments: number;
  firstDueDate: Date;
  proposedBy: string;
  notes?: string;
}

export interface SettlementFilter {
  caseId?: string;
  debtorId?: string;
  status?: SettlementStatus;
}

export interface SettlementProposal {
  caseId: string;
  originalDebt: number;
  proposedAmount: number;
  discountPercent: number;
  numberOfInstallments: number;
  monthlyPayment: number;
  firstDueDate: Date;
  lastDueDate: Date;
}
