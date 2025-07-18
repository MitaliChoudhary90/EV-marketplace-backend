// dealer.service.js
import {dealer as Dealer} from '../models/index.js';

const createDealer = async (dealerData) => {
    return await Dealer.create(dealerData);
};

const getAllDealers = async () => {
    return await Dealer.find().populate('brandId', 'name');
};

const getDealerById = async (id) => {
    return await Dealer.findById(id).populate('brandId', 'name');
};

const updateDealer = async (id, updateData) => {
    return await Dealer.findByIdAndUpdate(id, updateData, { new: true });
};

const deleteDealer = async (id) => {
    return await Dealer.findByIdAndDelete(id);
};

const getDealersByBrandId = async (brandId) => {
    return await Dealer.find({ brandId }).populate('brandId', 'name');
};

export const dealerService={
    createDealer,
    getAllDealers,
    getDealerById,
    updateDealer,
    deleteDealer,
    getDealersByBrandId,
}