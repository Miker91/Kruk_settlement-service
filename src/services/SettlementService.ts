/**
 * Settlement Service
 *
 * Business logic for settlement and installment plan management.
 */

import { v4 as uuidv4 } from 'uuid';
import {
  Settlement,
  SettlementStatus,
  Installment,
  InstallmentStatus,
  CreateSettlementDto,
  SettlementFilter,
  SettlementProposal,
} from '../models/Settlement';

// In-memory storage for demo
const settlements: Map<string, Settlement> = new Map();
const installments: Map<string, Installment[]> = new Map();

// Initialize sample data
function initializeSampleData(): void {
  const settlement1: Settlement = {
    id: 'SETT-001',
    caseId: 'CASE-2024-001',
    debtorId: 'DBT-12345',
    originalDebt: 18000,
    settlementAmount: 15000,
    discountPercent: 16.67,
    currency: 'PLN',
    status: SettlementStatus.ACTIVE,
    numberOfInstallments: 12,
    installmentAmount: 1250,
    firstDueDate: new Date('2023-07-01'),
    lastDueDate: new Date('2024-06-01'),
    paidInstallments: 7,
    paidAmount: 8750,
    remainingAmount: 6250,
    overdueAmount: 0,
    createdAt: new Date('2023-06-15'),
    updatedAt: new Date('2024-01-15'),
    acceptedAt: new Date('2023-06-20'),
    proposedBy: 'agent-anna-k',
    acceptedBy: 'debtor-online',
    notes: 'Debtor requested 12-month plan. Approved with 16.67% discount.',
  };

  settlements.set(settlement1.id, settlement1);

  // Create installments for settlement 1
  const sett1Installments: Installment[] = [];
  for (let i = 1; i <= 12; i++) {
    const dueDate = new Date('2023-07-01');
    dueDate.setMonth(dueDate.getMonth() + i - 1);

    sett1Installments.push({
      id: `INST-001-${i.toString().padStart(2, '0')}`,
      settlementId: 'SETT-001',
      number: i,
      amount: 1250,
      dueDate,
      status: i <= 7 ? InstallmentStatus.PAID : InstallmentStatus.SCHEDULED,
      paidAt: i <= 7 ? new Date(dueDate.getTime() - 86400000 * 2) : undefined,
      paymentId: i <= 7 ? `PAY-SETT-00${i}` : undefined,
    });
  }
  installments.set('SETT-001', sett1Installments);

  // Second settlement - proposed, not yet accepted
  const settlement2: Settlement = {
    id: 'SETT-002',
    caseId: 'CASE-2024-002',
    debtorId: 'DBT-67890',
    originalDebt: 5200.50,
    settlementAmount: 4680.45,
    discountPercent: 10,
    currency: 'PLN',
    status: SettlementStatus.PROPOSED,
    numberOfInstallments: 6,
    installmentAmount: 780.08,
    firstDueDate: new Date('2024-03-01'),
    lastDueDate: new Date('2024-08-01'),
    paidInstallments: 0,
    paidAmount: 0,
    remainingAmount: 4680.45,
    overdueAmount: 0,
    createdAt: new Date('2024-01-20'),
    updatedAt: new Date('2024-01-20'),
    proposedBy: 'agent-jan-m',
    notes: 'Initial settlement proposal - 6 months with 10% discount.',
  };
  settlements.set(settlement2.id, settlement2);

  // Create installments for settlement 2
  const sett2Installments: Installment[] = [];
  for (let i = 1; i <= 6; i++) {
    const dueDate = new Date('2024-03-01');
    dueDate.setMonth(dueDate.getMonth() + i - 1);

    sett2Installments.push({
      id: `INST-002-${i.toString().padStart(2, '0')}`,
      settlementId: 'SETT-002',
      number: i,
      amount: 780.08,
      dueDate,
      status: InstallmentStatus.SCHEDULED,
    });
  }
  installments.set('SETT-002', sett2Installments);
}

initializeSampleData();

export class SettlementService {
  /**
   * Get all settlements with optional filtering
   */
  async getAllSettlements(filter?: SettlementFilter): Promise<Settlement[]> {
    let result = Array.from(settlements.values());

    if (filter) {
      if (filter.caseId) {
        result = result.filter((s) => s.caseId === filter.caseId);
      }
      if (filter.debtorId) {
        result = result.filter((s) => s.debtorId === filter.debtorId);
      }
      if (filter.status) {
        result = result.filter((s) => s.status === filter.status);
      }
    }

    return result.sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
  }

  /**
   * Get settlement by ID
   */
  async getSettlementById(id: string): Promise<Settlement | null> {
    return settlements.get(id) || null;
  }

  /**
   * Get settlements for a case
   */
  async getSettlementsByCase(caseId: string): Promise<Settlement[]> {
    return this.getAllSettlements({ caseId });
  }

  /**
   * Create new settlement proposal
   */
  async createSettlement(dto: CreateSettlementDto): Promise<Settlement> {
    const id = `SETT-${uuidv4().substring(0, 6).toUpperCase()}`;
    const now = new Date();

    const discountPercent = ((dto.originalDebt - dto.settlementAmount) / dto.originalDebt) * 100;
    const installmentAmount = dto.settlementAmount / dto.numberOfInstallments;

    const lastDueDate = new Date(dto.firstDueDate);
    lastDueDate.setMonth(lastDueDate.getMonth() + dto.numberOfInstallments - 1);

    const settlement: Settlement = {
      id,
      caseId: dto.caseId,
      debtorId: dto.debtorId,
      originalDebt: dto.originalDebt,
      settlementAmount: dto.settlementAmount,
      discountPercent: Math.round(discountPercent * 100) / 100,
      currency: 'PLN',
      status: SettlementStatus.PROPOSED,
      numberOfInstallments: dto.numberOfInstallments,
      installmentAmount: Math.round(installmentAmount * 100) / 100,
      firstDueDate: dto.firstDueDate,
      lastDueDate,
      paidInstallments: 0,
      paidAmount: 0,
      remainingAmount: dto.settlementAmount,
      overdueAmount: 0,
      createdAt: now,
      updatedAt: now,
      proposedBy: dto.proposedBy,
      notes: dto.notes,
    };

    settlements.set(id, settlement);

    // Generate installment schedule
    const scheduleInstallments: Installment[] = [];
    for (let i = 1; i <= dto.numberOfInstallments; i++) {
      const dueDate = new Date(dto.firstDueDate);
      dueDate.setMonth(dueDate.getMonth() + i - 1);

      scheduleInstallments.push({
        id: `INST-${id.substring(5)}-${i.toString().padStart(2, '0')}`,
        settlementId: id,
        number: i,
        amount: settlement.installmentAmount,
        dueDate,
        status: InstallmentStatus.SCHEDULED,
      });
    }
    installments.set(id, scheduleInstallments);

    return settlement;
  }

  /**
   * Accept settlement proposal
   */
  async acceptSettlement(id: string, acceptedBy: string): Promise<Settlement | null> {
    const settlement = settlements.get(id);
    if (!settlement || settlement.status !== SettlementStatus.PROPOSED) {
      return null;
    }

    settlement.status = SettlementStatus.ACTIVE;
    settlement.acceptedAt = new Date();
    settlement.acceptedBy = acceptedBy;
    settlement.updatedAt = new Date();

    settlements.set(id, settlement);
    return settlement;
  }

  /**
   * Record installment payment
   */
  async recordInstallmentPayment(
    settlementId: string,
    installmentNumber: number,
    paymentId: string
  ): Promise<Settlement | null> {
    const settlement = settlements.get(settlementId);
    if (!settlement) {
      return null;
    }

    const settInstallments = installments.get(settlementId) || [];
    const installment = settInstallments.find((i) => i.number === installmentNumber);

    if (!installment) {
      return null;
    }

    installment.status = InstallmentStatus.PAID;
    installment.paidAt = new Date();
    installment.paymentId = paymentId;

    // Update settlement totals
    settlement.paidInstallments = settInstallments.filter(
      (i) => i.status === InstallmentStatus.PAID
    ).length;
    settlement.paidAmount = settlement.paidInstallments * settlement.installmentAmount;
    settlement.remainingAmount = settlement.settlementAmount - settlement.paidAmount;
    settlement.updatedAt = new Date();

    // Check if completed
    if (settlement.paidInstallments >= settlement.numberOfInstallments) {
      settlement.status = SettlementStatus.COMPLETED;
      settlement.completedAt = new Date();
    }

    settlements.set(settlementId, settlement);
    return settlement;
  }

  /**
   * Get installments for settlement
   */
  async getInstallments(settlementId: string): Promise<Installment[]> {
    return installments.get(settlementId) || [];
  }

  /**
   * Generate settlement proposal for a case
   */
  async generateProposal(
    caseId: string,
    debtorId: string,
    originalDebt: number,
    discountPercent: number = 15,
    months: number = 12
  ): Promise<SettlementProposal> {
    const proposedAmount = originalDebt * (1 - discountPercent / 100);
    const monthlyPayment = proposedAmount / months;

    const firstDueDate = new Date();
    firstDueDate.setMonth(firstDueDate.getMonth() + 1);
    firstDueDate.setDate(1);

    const lastDueDate = new Date(firstDueDate);
    lastDueDate.setMonth(lastDueDate.getMonth() + months - 1);

    return {
      caseId,
      originalDebt,
      proposedAmount: Math.round(proposedAmount * 100) / 100,
      discountPercent,
      numberOfInstallments: months,
      monthlyPayment: Math.round(monthlyPayment * 100) / 100,
      firstDueDate,
      lastDueDate,
    };
  }

  /**
   * Check for overdue installments and update status
   */
  async checkOverdueInstallments(): Promise<number> {
    const now = new Date();
    let overdueCount = 0;

    for (const [settlementId, settInstallments] of installments.entries()) {
      const settlement = settlements.get(settlementId);
      if (!settlement || settlement.status !== SettlementStatus.ACTIVE) {
        continue;
      }

      let overdueAmount = 0;
      for (const installment of settInstallments) {
        if (
          installment.status === InstallmentStatus.SCHEDULED &&
          installment.dueDate < now
        ) {
          installment.status = InstallmentStatus.OVERDUE;
          overdueAmount += installment.amount;
          overdueCount++;
        }
      }

      if (overdueAmount > 0) {
        settlement.overdueAmount = overdueAmount;
        settlement.status = SettlementStatus.DELINQUENT;
        settlement.updatedAt = new Date();
        settlements.set(settlementId, settlement);
      }
    }

    return overdueCount;
  }

  /**
   * Cancel settlement
   */
  async cancelSettlement(id: string, reason: string): Promise<Settlement | null> {
    const settlement = settlements.get(id);
    if (!settlement) {
      return null;
    }

    settlement.status = SettlementStatus.CANCELLED;
    settlement.updatedAt = new Date();
    settlement.notes = `${settlement.notes || ''}\n[CANCELLED] ${reason}`;

    settlements.set(id, settlement);
    return settlement;
  }

  /**
   * Mark settlement as defaulted
   */
  async defaultSettlement(id: string): Promise<Settlement | null> {
    const settlement = settlements.get(id);
    if (!settlement) {
      return null;
    }

    settlement.status = SettlementStatus.DEFAULTED;
    settlement.defaultedAt = new Date();
    settlement.updatedAt = new Date();

    settlements.set(id, settlement);
    return settlement;
  }
}

export const settlementService = new SettlementService();
