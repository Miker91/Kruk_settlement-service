import { Router } from 'express';
import { settlementController } from '../controllers/SettlementController';

const router = Router();

// GET /api/settlements - List settlements with optional filters
router.get('/settlements', (req, res) => settlementController.getSettlements(req, res));

// POST /api/settlements/generate-proposal - Generate settlement proposal
router.post('/settlements/generate-proposal', (req, res) => settlementController.generateProposal(req, res));

// GET /api/settlements/:id - Get settlement by ID
router.get('/settlements/:id', (req, res) => settlementController.getSettlementById(req, res));

// GET /api/settlements/:id/installments - Get installments for settlement
router.get('/settlements/:id/installments', (req, res) => settlementController.getInstallments(req, res));

// POST /api/settlements - Create new settlement
router.post('/settlements', (req, res) => settlementController.createSettlement(req, res));

// POST /api/settlements/:id/accept - Accept settlement proposal
router.post('/settlements/:id/accept', (req, res) => settlementController.acceptSettlement(req, res));

// POST /api/settlements/:id/installments/:number/pay - Record installment payment
router.post('/settlements/:id/installments/:number/pay', (req, res) => settlementController.recordPayment(req, res));

// DELETE /api/settlements/:id - Cancel settlement
router.delete('/settlements/:id', (req, res) => settlementController.cancelSettlement(req, res));

export default router;
