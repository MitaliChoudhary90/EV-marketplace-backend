// brand.service.js

import { brand as Brand, dealer as Dealer, vehicle as Vehicle, lead as Lead,analytics as Analytics, report as Report } from '../models/index.js';
const create = async (data) => await Brand.create(data);
const findAll = async () => await Brand.find();
const findById = async (id) => await Brand.findById(id);

const update = async (id, data) => await Brand.findByIdAndUpdate(id, data, { new: true });

const remove = async (id) => {
    await Dealer.deleteMany({ brandId: id });
    await Vehicle.deleteMany({ brandId: id });
    await Analytics.deleteMany({ brandId: id });
    await Report.deleteMany({ brandId: id });
    return await Brand.findByIdAndDelete(id);
};

const getDealers = async (brandId) => await Dealer.find({ brandId });
const getVehicles = async (brandId) => await Vehicle.find({ brandId });
const getLeads = async (brandId) => {
    const dealersList = await Dealer.find({ brandId }, '_id');
    const dealerIds = dealersList.map(d => d._id);
    return await Lead.find({ assignedDealer: { $in: dealerIds } });
};
const getAnalytics = async (brandId) => await Analytics.find({ brandId });
const getReports = async (brandId) => await Report.find({ brandId });

export const brandService = {
  create,
  findAll,
  findById,
  update,
  remove,
  getDealers,
  getVehicles,
  getLeads,
  getAnalytics,
  getReports,
};