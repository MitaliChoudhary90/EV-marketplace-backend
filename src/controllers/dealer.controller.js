import services from '../services/index.js';

const createDealer = async (req, res, next) => {
  try {
    const dealer = await services.dealer.createDealer(req.body);
    res.status(201).json({ message: 'Dealer created', data: dealer });
  } catch (err) {
    next(err);
  }
};

const getAllDealers = async (req, res, next) => {
  try {
    const dealers = await services.dealer.getAllDealers();
    res.json({ data: dealers });
  } catch (err) {
    next(err);
  }
};

const getDealerById = async (req, res, next) => {
  try {
    const dealer = await services.dealer.getDealerById(req.params.id);
    if (!dealer) return res.status(404).json({ message: 'Dealer not found' });
    res.json({ data: dealer });
  } catch (err) {
    next(err);
  }
};

const updateDealer = async (req, res, next) => {
  try {
    const dealer = await services.dealer.updateDealer(req.params.id, req.body);
    if (!dealer) return res.status(404).json({ message: 'Dealer not found' });
    res.json({ message: 'Dealer updated', data: dealer });
  } catch (err) {
    next(err);
  }
};

const deleteDealer = async (req, res, next) => {
  try {
    const dealer = await services.dealer.deleteDealer(req.params.id);
    if (!dealer) return res.status(404).json({ message: 'Dealer not found' });
    res.json({ message: 'Dealer deleted' });
  } catch (err) {
    next(err);
  }
};

const getDealersByBrandId = async (req, res, next) => {
  try {
    const dealers = await services.dealer.getDealersByBrandId(req.params.brandId);
    res.json({ data: dealers });
  } catch (err) {
    next(err);
  }
};

export const dealerController = {
  createDealer,
  getAllDealers,
  getDealerById,
  updateDealer,
  deleteDealer,
  getDealersByBrandId,
};
