// lead.service.js


import { lead as Lead } from '../models/index.js';

const createLead = async (leadData) => {
    const lead = new Lead(leadData);
    return await lead.save();
};

const getAllLeads = async () => {
    return await Lead.find()
        .populate('brandId')
        .populate('assignedDealer')
        .populate('vehicleId');
};

const getLeadById = async (id) => {
    return await Lead.findById(id)
        .populate('brandId')
        .populate('assignedDealer')
        .populate('vehicleId');
};

const updateLead = async (id, updateData) => {
    return await  Lead.findByIdAndUpdate(id, updateData, { new: true })
        .populate('brandId')
        .populate('assignedDealer')
        .populate('vehicleId');
};

const deleteLead = async (id) => {
    return await Lead.findByIdAndDelete(id);
};

const getLeadsByBrandId = async (brandId) => {
    return await Lead.find({ brandId })
        .populate('assignedDealer')
        .populate('vehicleId');
};

export const leadService = {
    createLead,
    getAllLeads,
    getLeadById,
    updateLead,
    deleteLead,
    getLeadsByBrandId,
};

