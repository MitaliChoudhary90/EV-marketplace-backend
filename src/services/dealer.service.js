// dealer.service.js
import Dealer from '../models/dealer.model.js';

export const createDealer = async (dealerData) => {
    return await Dealer.create(dealerData);
};

export const getAllDealers = async () => {
    return await Dealer.find().populate('brandId', 'name');
};

export const getDealerById = async (id) => {
    return await Dealer.findById(id).populate('brandId', 'name');
};

export const updateDealer = async (id, updateData) => {
    return await Dealer.findByIdAndUpdate(id, updateData, { new: true });
};

export const deleteDealer = async (id) => {
    return await Dealer.findByIdAndDelete(id);
};

export const getDealersByBrandId = async (brandId) => {
    return await Dealer.find({ brandId }).populate('brandId', 'name');
};
