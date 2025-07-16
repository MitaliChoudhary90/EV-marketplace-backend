// brand.service.js
import models from '../models/index.js';

const { brand, dealer, vehicle, lead, analytics, report } = models;

const create = async (data) => await brand.create(data);
const findAll = async () => await brand.find();
const findById = async (id) => await brand.findById(id);

const update = async (id, data) => await brand.findByIdAndUpdate(id, data, { new: true });

const remove = async (id) => {
    await dealer.deleteMany({ brandId: id });
    await vehicle.deleteMany({ brandId: id });
    await analytics.deleteMany({ brandId: id });
    await report.deleteMany({ brandId: id });
    return await brand.findByIdAndDelete(id);
};

const getDealers = async (brandId) => await dealer.find({ brandId });
const getVehicles = async (brandId) => await vehicle.find({ brandId });
const getLeads = async (brandId) => {
    const dealersList = await dealer.find({ brandId }, '_id');
    const dealerIds = dealersList.map(d => d._id);
    return await lead.find({ assignedDealer: { $in: dealerIds } });
};
const getAnalytics = async (brandId) => await analytics.find({ brandId });
const getReports = async (brandId) => await report.find({ brandId });

export default {
    create, findAll, findById, update, remove,
    getDealers, getVehicles, getLeads, getAnalytics, getReports
};
