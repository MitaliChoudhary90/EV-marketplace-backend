import services from '../services/index.js';

/* ------------------------------- CRUD ------------------------------------ */

import qs from 'qs';

const createVehicle = async (req, res, next) => {
    try {
      // Parse form fields into nested object (handles bracket notation)
      const vehicleData = qs.parse(req.body);
  
      // Attach uploaded images if any
      if (req.files && req.files.length > 0) {
        vehicleData.images = req.files.map((file, index) => ({
          url: `/uploads/vehicles/${file.filename}`, // Adjust this if you serve uploads differently
          isPrimary: index === 0,
          label: file.originalname,
        }));
      }
  
      const createdVehicle = await services.vehicle.createVehicle(vehicleData);
  
      res.status(201).json({ success: true, data: createdVehicle });
    } catch (error) {
      next(error);
    }
  };


  
  

const getAllVehicles = async (req, res, next) => {
    try {
        const { page = 1, limit = 10, search = '' } = req.query;
        const vehicles = await services.vehicle.getAllVehicles({
            page: +page,
            limit: +limit,
            search,
        });
        res.status(200).json({ success: true, ...vehicles });
    } catch (err) {
        next(err);
    }
};

const getVehicleById = async (req, res, next) => {
    try {
        const vehicle = await services.vehicle.getVehicleById(req.params.id);
        if (!vehicle) {
            return res.status(404).json({ success: false, message: 'Vehicle not found' });
        }
        res.status(200).json({ success: true, data: vehicle });
    } catch (err) {
        next(err);
    }
};

const updateVehicle = async (req, res, next) => {
    try {
        const vehicle = await services.vehicle.updateVehicle(req.params.id, req.body);
        if (!vehicle) {
            return res.status(404).json({ success: false, message: 'Vehicle not found' });
        }
        res.status(200).json({ success: true, message: 'Vehicle updated', data: vehicle });
    } catch (err) {
        next(err);
    }
};

const deleteVehicle = async (req, res, next) => {
    try {
        const vehicle = await services.vehicle.deleteVehicle(req.params.id);
        if (!vehicle) {
            return res.status(404).json({ success: false, message: 'Vehicle not found' });
        }
        res.status(200).json({ success: true, message: 'Vehicle deleted' });
    } catch (err) {
        next(err);
    }
};

const getVehiclesByBrandId = async (req, res, next) => {
    try {
        const { page = 1, limit = 10 } = req.query;
        const vehicles = await services.vehicle.getVehiclesByBrandId(req.params.brandId, {
            page: +page,
            limit: +limit,
        });
        res.status(200).json({ success: true, ...vehicles });
    } catch (err) {
        next(err);
    }
};

/* ----------------------- Price Range Recalc ------------------------------- */

const recalcVehiclePriceRange = async (req, res, next) => {
    try {
        const data = await services.vehicle.recalcVehiclePriceRange(req.params.id);
        res.status(200).json({ success: true, message: 'Price range recalculated', data });
    } catch (err) {
        next(err);
    }
};

/* ----------------------------- Variants ----------------------------------- */

const getVariantsByVehicle = async (req, res, next) => {
    try {
        const variants = await services.vehicle.getVariantsByVehicle(req.params.id);
        res.status(200).json({ success: true, data: variants });
    } catch (err) {
        next(err);
    }
};

/* ---------------------------- City Prices --------------------------------- */

const getCityPricesForVehicle = async (req, res, next) => {
    try {
        const { city } = req.query;
        const prices = await services.vehicle.getCityPricesForVehicle(req.params.id, city);
        res.status(200).json({ success: true, data: prices });
    } catch (err) {
        next(err);
    }
};

const getCheapestCityPriceForVehicle = async (req, res, next) => {
    try {
        const { city } = req.query;
        const cheapest = await services.vehicle.getCheapestCityPriceForVehicle(req.params.id, city);
        res.status(200).json({ success: true, data: cheapest });
    } catch (err) {
        next(err);
    }
};

/* ------------------------------- Offers ----------------------------------- */

const getOffersForVehicle = async (req, res, next) => {
    try {
        const offers = await services.vehicle.getOffersForVehicle(req.params.id);
        res.status(200).json({ success: true, data: offers });
    } catch (err) {
        next(err);
    }
};

/* ------------------------ Dealers / Inventory ----------------------------- */

const getDealersWithStockForVehicle = async (req, res, next) => {
    try {
        const { city } = req.query;
        const dealers = await services.vehicle.getDealersWithStockForVehicle(req.params.id, city);
        res.status(200).json({ success: true, data: dealers });
    } catch (err) {
        next(err);
    }
};

/* -------------------------------- Leads ----------------------------------- */

const getLeadsForVehicle = async (req, res, next) => {
    try {
        const leads = await services.vehicle.getLeadsForVehicle(req.params.id);
        res.status(200).json({ success: true, data: leads });
    } catch (err) {
        next(err);
    }
};

/* ------------------------------- Analytics -------------------------------- */

const getVehicleAnalytics = async (req, res, next) => {
    try {
        const analytics = await services.vehicle.getVehicleAnalytics(req.params.id);
        res.status(200).json({ success: true, data: analytics });
    } catch (err) {
        next(err);
    }
};

const incrementVehiclePopularity = async (req, res, next) => {
    try {
        const { field = 'views', inc = 1 } = req.body;
        const vehicle = await services.vehicle.incrementVehiclePopularity(req.params.id, field, inc);
        res.status(200).json({ success: true, message: 'Popularity incremented', data: vehicle });
    } catch (err) {
        next(err);
    }
};

/* -------------------------------- Reviews --------------------------------- */

const getVehicleReviews = async (req, res, next) => {
    try {
        const reviews = await services.vehicle.getVehicleReviews(req.params.id);
        res.status(200).json({ success: true, data: reviews });
    } catch (err) {
        next(err);
    }
};

const getVehicleRatingAggregate = async (req, res, next) => {
    try {
        const data = await services.vehicle.getVehicleRatingAggregate(req.params.id);
        res.status(200).json({ success: true, data });
    } catch (err) {
        next(err);
    }
};

const updateVehicleRatingAggregate = async (req, res, next) => {
    try {
        const data = await services.vehicle.updateVehicleRatingAggregate(req.params.id);
        res.status(200).json({ success: true, message: 'Rating aggregate recalculated', data });
    } catch (err) {
        next(err);
    }
};

/* ---------------------------- Search / Filter / Compare ------------------- */

const searchVehicles = async (req, res, next) => {
    try {
        const { keyword = '', page = 1, limit = 10 } = req.query;
        const data = await services.vehicle.searchVehicles(keyword, {
            page: +page,
            limit: +limit,
        });
        res.status(200).json({ success: true, ...data });
    } catch (err) {
        next(err);
    }
};

const filterVehicles = async (req, res, next) => {
    try {
        const { page = 1, limit = 10, ...filters } = req.query;
        const data = await services.vehicle.filterVehicles(filters, {
            page: +page,
            limit: +limit,
        });
        res.status(200).json({ success: true, ...data });
    } catch (err) {
        next(err);
    }
};

const compareVehicles = async (req, res, next) => {
    try {
        const { vehicleIds } = req.body;
        const data = await services.vehicle.compareVehicles(vehicleIds || []);
        res.status(200).json({ success: true, data });
    } catch (err) {
        next(err);
    }
};

/* ----------------------------- Export ------------------------------------ */

export const vehicleController = {
    // CRUD
    createVehicle,
    getAllVehicles,
    getVehicleById,
    updateVehicle,
    deleteVehicle,
    getVehiclesByBrandId,

    // Variants / City Prices / Offers
    getVariantsByVehicle,
    getCityPricesForVehicle,
    getCheapestCityPriceForVehicle,
    getOffersForVehicle,

    // Price Range
    recalcVehiclePriceRange,

    // Dealers / Leads / Analytics
    getDealersWithStockForVehicle,
    getLeadsForVehicle,
    getVehicleAnalytics,
    incrementVehiclePopularity,

    // Reviews
    getVehicleReviews,
    getVehicleRatingAggregate,
    updateVehicleRatingAggregate,

    // Search / Filter / Compare
    searchVehicles,
    filterVehicles,
    compareVehicles,
};
