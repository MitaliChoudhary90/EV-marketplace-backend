import * as dealerService from '../services/dealer.service.js';

export const createDealer = async (req, res, next) => {
    try {
        const dealer = await dealerService.createDealer(req.body);
        res.status(201).json(dealer);
    } catch (err) {
        next(err);
    }
};

export const getAllDealers = async (req, res, next) => {
    try {
        const dealers = await dealerService.getAllDealers();
        res.json(dealers);
    } catch (err) {
        next(err);
    }
};

export const getDealerById = async (req, res, next) => {
    try {
        const dealer = await dealerService.getDealerById(req.params.id);
        if (!dealer) return res.status(404).json({ message: 'Dealer not found' });
        res.json(dealer);
    } catch (err) {
        next(err);
    }
};

export const updateDealer = async (req, res, next) => {
    try {
        const dealer = await dealerService.updateDealer(req.params.id, req.body);
        if (!dealer) return res.status(404).json({ message: 'Dealer not found' });
        res.json(dealer);
    } catch (err) {
        next(err);
    }
};

export const deleteDealer = async (req, res, next) => {
    try {
        const dealer = await dealerService.deleteDealer(req.params.id);
        if (!dealer) return res.status(404).json({ message: 'Dealer not found' });
        res.json({ message: 'Dealer deleted' });
    } catch (err) {
        next(err);
    }
};

export const getDealersByBrandId = async (req, res, next) => {
    try {
        const dealers = await dealerService.getDealersByBrandId(req.params.brandId);
        res.json(dealers);
    } catch (err) {
        next(err);
    }
};
