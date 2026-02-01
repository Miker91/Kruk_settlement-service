/**
 * Settlement Controller
 *
 * REST API endpoints for settlement management.
 */

import { Request, Response } from 'express';
import { settlementService } from '../services/SettlementService';
import { SettlementFilter, CreateSettlementDto, SettlementStatus } from '../models/Settlement';

export class SettlementController {
  /**
   * GET /api/settlements
   */
  async getSettlements(req: Request, res: Response): Promise<void> {
    try {
      const filter: SettlementFilter = {};

      if (req.query.caseId) filter.caseId = req.query.caseId as string;
      if (req.query.debtorId) filter.debtorId = req.query.debtorId as string;
      if (req.query.status) filter.status = req.query.status as SettlementStatus;

      const settlements = await settlementService.getAllSettlements(filter);

      res.json({
        success: true,
        data: settlements,
        meta: {
          total: settlements.length,
          filters: filter,
        },
      });
    } catch (error) {
      console.error('[SettlementController] Error fetching settlements:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
      });
    }
  }

  /**
   * GET /api/settlements/:id
   */
  async getSettlementById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const settlement = await settlementService.getSettlementById(id);

      if (!settlement) {
        res.status(404).json({
          success: false,
          error: 'Settlement not found',
        });
        return;
      }

      res.json({
        success: true,
        data: settlement,
      });
    } catch (error) {
      console.error('[SettlementController] Error fetching settlement:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
      });
    }
  }

  /**
   * GET /api/settlements/:id/installments
   */
  async getInstallments(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const installments = await settlementService.getInstallments(id);

      res.json({
        success: true,
        data: installments,
        meta: {
          settlementId: id,
          total: installments.length,
        },
      });
    } catch (error) {
      console.error('[SettlementController] Error fetching installments:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
      });
    }
  }

  /**
   * POST /api/settlements
   */
  async createSettlement(req: Request, res: Response): Promise<void> {
    try {
      const dto: CreateSettlementDto = {
        ...req.body,
        firstDueDate: new Date(req.body.firstDueDate),
      };

      if (!dto.caseId || !dto.debtorId || !dto.originalDebt || !dto.settlementAmount) {
        res.status(400).json({
          success: false,
          error: 'Missing required fields',
        });
        return;
      }

      if (dto.settlementAmount > dto.originalDebt) {
        res.status(400).json({
          success: false,
          error: 'Settlement amount cannot exceed original debt',
        });
        return;
      }

      if (dto.numberOfInstallments < 1 || dto.numberOfInstallments > 60) {
        res.status(400).json({
          success: false,
          error: 'Number of installments must be between 1 and 60',
        });
        return;
      }

      const settlement = await settlementService.createSettlement(dto);

      res.status(201).json({
        success: true,
        data: settlement,
      });
    } catch (error) {
      console.error('[SettlementController] Error creating settlement:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
      });
    }
  }

  /**
   * POST /api/settlements/:id/accept
   */
  async acceptSettlement(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { acceptedBy } = req.body;

      if (!acceptedBy) {
        res.status(400).json({
          success: false,
          error: 'acceptedBy is required',
        });
        return;
      }

      const settlement = await settlementService.acceptSettlement(id, acceptedBy);

      if (!settlement) {
        res.status(404).json({
          success: false,
          error: 'Settlement not found or not in PROPOSED status',
        });
        return;
      }

      res.json({
        success: true,
        data: settlement,
      });
    } catch (error) {
      console.error('[SettlementController] Error accepting settlement:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
      });
    }
  }

  /**
   * POST /api/settlements/:id/installments/:number/pay
   */
  async recordPayment(req: Request, res: Response): Promise<void> {
    try {
      const { id, number } = req.params;
      const { paymentId } = req.body;

      if (!paymentId) {
        res.status(400).json({
          success: false,
          error: 'paymentId is required',
        });
        return;
      }

      const settlement = await settlementService.recordInstallmentPayment(
        id,
        parseInt(number, 10),
        paymentId
      );

      if (!settlement) {
        res.status(404).json({
          success: false,
          error: 'Settlement or installment not found',
        });
        return;
      }

      res.json({
        success: true,
        data: {
          settlement,
          message: `Installment ${number} marked as paid`,
        },
      });
    } catch (error) {
      console.error('[SettlementController] Error recording payment:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
      });
    }
  }

  /**
   * POST /api/settlements/generate-proposal
   */
  async generateProposal(req: Request, res: Response): Promise<void> {
    try {
      const { caseId, debtorId, originalDebt, discountPercent, months } = req.body;

      if (!caseId || !debtorId || !originalDebt) {
        res.status(400).json({
          success: false,
          error: 'Missing required fields: caseId, debtorId, originalDebt',
        });
        return;
      }

      const proposal = await settlementService.generateProposal(
        caseId,
        debtorId,
        parseFloat(originalDebt),
        discountPercent ? parseFloat(discountPercent) : undefined,
        months ? parseInt(months, 10) : undefined
      );

      res.json({
        success: true,
        data: proposal,
      });
    } catch (error) {
      console.error('[SettlementController] Error generating proposal:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
      });
    }
  }

  /**
   * DELETE /api/settlements/:id
   */
  async cancelSettlement(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { reason } = req.body;

      const settlement = await settlementService.cancelSettlement(
        id,
        reason || 'Cancelled by user'
      );

      if (!settlement) {
        res.status(404).json({
          success: false,
          error: 'Settlement not found',
        });
        return;
      }

      res.json({
        success: true,
        data: settlement,
      });
    } catch (error) {
      console.error('[SettlementController] Error cancelling settlement:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
      });
    }
  }
}

export const settlementController = new SettlementController();
