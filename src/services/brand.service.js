import {
    brand as Brand,
    dealer as Dealer,
    vehicle as Vehicle,
    variant as Variant,
    offer as Offer,
    inventory as Inventory,
    lead as Lead,
    analytics as Analytics,
    report as Report,
    cityPrice as CityPrice
} from '../models/index.js';

import mongoose from 'mongoose';

// ======= Basic CRUD =======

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

// ======= Dealer Management =======

const createDealerForBrand = async (brandId, dealerData) => {
    dealerData.brandId = brandId;
    return await Dealer.create(dealerData);
};

const getDealers = async (brandId) => await Dealer.find({ brandId });

const getDealersByLocation = async (brandId, location) => {
    const matchStage = { brandId: new mongoose.Types.ObjectId(brandId) };
    if (location.city) matchStage['contactInfo.city'] = location.city;
    if (location.pincode) matchStage['contactInfo.pincode'] = location.pincode;

    return await Dealer.aggregate([
        { $match: matchStage },
        { $project: { dealerName: 1, contactInfo: 1, status: 1 } }
    ]);
};

//----------------------***-----------
const getDealerById = async (brandId, dealerId) => {
    return await Dealer.findOne({ _id: dealerId, brandId });
};

const updateDealer = async (brandId, dealerId, data) => {
    return await Dealer.findOneAndUpdate(
        { _id: dealerId, brandId },
        data,
        { new: true }
    );
};

const deleteDealer = async (brandId, dealerId) => {
    return await Dealer.findOneAndDelete({ _id: dealerId, brandId });
};

// ======= Vehicle & Variant =======

const getVehicles = async (brandId) => await Vehicle.find({ brandId });

const getVariants = async (brandId) => {
    const vehicles = await Vehicle.find({ brandId }, '_id');
    const vehicleIds = vehicles.map(v => v._id);
    return await Variant.find({ vehicle: { $in: vehicleIds } });
};

/**
 * Filter vehicles by brandId and other filters
 * Supports: fuel_type, body_type, transmission, price range
 * Adds pagination with skip/limit
 */
const filterVehicles = async (brandId, filters, page = 1, limit = 10) => {
    const matchStage = { brandId: new mongoose.Types.ObjectId(brandId) };

    if (filters.fuel_type) matchStage.fuel_type = filters.fuel_type;
    if (filters.body_type) matchStage.body_type = filters.body_type;
    if (filters.transmission) matchStage.transmission = filters.transmission;
    if (filters.min_price || filters.max_price) {
        matchStage.price = {};
        if (filters.min_price) matchStage.price.$gte = parseFloat(filters.min_price);
        if (filters.max_price) matchStage.price.$lte = parseFloat(filters.max_price);
    }

    const total = await Vehicle.countDocuments(matchStage);

    const vehicles = await Vehicle.aggregate([
        { $match: matchStage },
        { $sort: { name: 1 } },
        { $skip: (page - 1) * limit },
        { $limit: limit }
    ]);

    return {
        total,
        page,
        limit,
        vehicles
    };
};

// ======= Offers =======

const getBrandOffers = async (brandId) => await Offer.find({ brand: brandId });

const getOffersOnVehicle = async (vehicleId) => {
    return await Offer.aggregate([
        { $match: { applicable_vehicles: new mongoose.Types.ObjectId(vehicleId) } }
    ]);
};

const getOffersOnVariant = async (variantId) => {
    return await Offer.aggregate([
        { $match: { applicable_variants: new mongoose.Types.ObjectId(variantId) } }
    ]);
};

// ======= Leads, Analytics, Reports =======

const getLeads = async (brandId) => {
    const dealersList = await Dealer.find({ brandId }, '_id');
    const dealerIds = dealersList.map(d => d._id);
    return await Lead.find({ assignedDealer: { $in: dealerIds } });
};

const getLeadsWithDealerVehicle = async (brandId) => {
    return await Lead.aggregate([
        { $match: { brand: new mongoose.Types.ObjectId(brandId) } },
        {
            $lookup: {
                from: 'dealers',
                localField: 'assignedDealer',
                foreignField: '_id',
                as: 'dealerInfo'
            }
        },
        {
            $lookup: {
                from: 'vehicles',
                localField: 'vehicle',
                foreignField: '_id',
                as: 'vehicleInfo'
            }
        }
    ]);
};

const getAnalytics = async (brandId) => {
    const dealerCount = await Dealer.countDocuments({ brandId });
    const vehicleCount = await Vehicle.countDocuments({ brandId });

    const leadCountAgg = await Lead.aggregate([
        { $match: { brand: new mongoose.Types.ObjectId(brandId) } },
        { $count: 'totalLeads' }
    ]);

    const leadCount = leadCountAgg.length ? leadCountAgg[0].totalLeads : 0;

    return { dealerCount, vehicleCount, leadCount };
};

const getReports = async (brandId) => await Report.find({ brandId });

// ======= Search & Compare =======

const searchBrandByName = async (keyword) => {
    const safeKeyword = keyword?.trim();
    return await Brand.find({
        name: { $regex: safeKeyword, $options: 'i' }
    });
};

const searchVehicleByKeyword = async (brandId, keyword) => {
    return await Vehicle.find({
        brandId,
        name: new RegExp(keyword, 'i')
    });
};

const compareVehicles = async (vehicleIds) => {
    return await Vehicle.aggregate([
        { $match: { _id: { $in: vehicleIds.map(id => new mongoose.Types.ObjectId(id)) } } },
        {
            $lookup: {
                from: 'variants',
                localField: '_id',
                foreignField: 'vehicle',
                as: 'variants'
            }
        }
    ]);
};

// ======= Pricing =======

const getCityPrice = async (variantId, city) => {
    return await CityPrice.findOne({ variant: variantId, city });
};

// ======= Inventory =======

const getDealerInventoryForVehicle = async (vehicleId) => {
    return await Inventory.aggregate([
        { $match: { vehicle: new mongoose.Types.ObjectId(vehicleId) } },
        {
            $lookup: {
                from: 'dealers',
                localField: 'dealer',
                foreignField: '_id',
                as: 'dealerInfo'
            }
        }
    ]);
};

// ======= Export =======

export const brandService = {
    create,
    findAll,
    findById,
    update,
    remove,
    createDealerForBrand,
    getDealers,
    getDealersByLocation,
    getVehicles,
    getVariants,
    filterVehicles,
    getBrandOffers,
    getOffersOnVehicle,
    getOffersOnVariant,
    getLeads,
    getLeadsWithDealerVehicle,
    getAnalytics,
    getReports,
    searchBrandByName,
    searchVehicleByKeyword,
    compareVehicles,
    getCityPrice,
    getDealerInventoryForVehicle,
    getDealerById,
    updateDealer,
    deleteDealer
};
