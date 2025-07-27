import services from '../services/index.js';
const {dealer: dealerService, brand: brandService } = services;

// ========== Brand CRUD ==========

const createBrand = async (req, res) => {
    try {
        const data = await brandService.create(req.body);
        res.status(201).json({ message: 'Brand created', data });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};

const getAllBrands = async (req, res) => {
    try {
        const data = await brandService.findAll();
        res.json({ data });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const getBrandById = async (req, res) => {
    try {
        const data = await brandService.findById(req.params.id);
        res.json({ data });
    } catch (err) {
        res.status(404).json({ error: err.message });
    }
};

const updateBrand = async (req, res) => {
    try {
        const data = await brandService.update(req.params.id, req.body);
        res.json({ message: 'Brand updated', data });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};

const deleteBrand = async (req, res) => {
    try {
        await brandService.remove(req.params.id);
        res.json({ message: 'Brand deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// ========== Dealer Related ==========

const createDealerForBrand = async (req, res) => {
    try {
        const brandId = req.params.brandId;
        const dealerData = req.body;
        const data = await brandService.createDealerForBrand(brandId, dealerData);
        res.status(201).json({ message: 'Dealer created for brand', data });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};

const getBrandDealers = async (req, res) => {
    try {
        const data = await brandService.getDealers(req.params.brandId);
        res.json({ data });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const getBrandDealersByLocation = async (req, res) => {
    try {
        const { city, pincode } = req.query;
        const data = await brandService.getDealersByLocation(req.params.brandId, { city, pincode });
        res.json({ data });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const getNearbyDealers = async (req, res) => {
  try {
    const { brandId } = req.params;
    const { lat, lng, radius = 5 } = req.query;

    if (!lat || !lng) {
      return res.status(400).json({ error: 'lat and lng are required query params' });
    }

    const data = await dealerService.findNearbyDealersByBrand(
      brandId,
      Number(lng),
      Number(lat),
      Number(radius)
    );

    res.json({ data });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
//----------------***---------------------------

const getDealerById = async (req, res) => {
    try {
        const { brandId, dealerId } = req.params;
        const data = await brandService.getDealerById(brandId, dealerId);
        res.json({ data });
    } catch (err) {
        res.status(404).json({ error: err.message });
    }
};

const updateDealerForBrand = async (req, res) => {
    try {
        const { brandId, dealerId } = req.params;
        const data = await brandService.updateDealer(brandId, dealerId, req.body);
        res.json({ message: 'Dealer updated', data });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};

const deleteDealerForBrand = async (req, res) => {
    try {
        const { brandId, dealerId } = req.params;
        await brandService.deleteDealer(brandId, dealerId);
        res.json({ message: 'Dealer deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

//----------------***---------------------------

// ========== Vehicle & Variant Related ==========

const getBrandVehicles = async (req, res) => {
    try {
        const data = await brandService.getVehicles(req.params.id);
        res.json({ data });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const getBrandVariants = async (req, res) => {
    try {
        const data = await brandService.getVariants(req.params.id);
        res.json({ data });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

/**
 * Filter vehicles with pagination and filters
 * Query Params: fuel_type, body_type, transmission, min_price, max_price, page, limit
 */
const filterBrandVehicles = async (req, res) => {
    try {
        const filters = req.query;
        const page = parseInt(filters.page) || 1;
        const limit = parseInt(filters.limit) || 10;

        const data = await brandService.filterVehicles(req.params.id, filters, page, limit);
        res.json({ message: 'Filtered vehicles', ...data });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// ========== Offers ==========

const getBrandOffers = async (req, res) => {
    try {
        const data = await brandService.getBrandOffers(req.params.id);
        res.json({ data });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const getOffersOnVehicle = async (req, res) => {
    try {
        const { vehicleId } = req.params;
        const data = await brandService.getOffersOnVehicle(vehicleId);
        res.json({ data });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const getOffersOnVariant = async (req, res) => {
    try {
        const { variantId } = req.params;
        const data = await brandService.getOffersOnVariant(variantId);
        res.json({ data });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// ========== Leads, Analytics, Reports ==========

const getBrandLeads = async (req, res) => {
    try {
        const data = await brandService.getLeads(req.params.id);
        res.json({ data });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const getBrandAnalytics = async (req, res) => {
    try {
        const data = await brandService.getAnalytics(req.params.id);
        res.json({ data });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const getBrandReports = async (req, res) => {
    try {
        const data = await brandService.getReports(req.params.id);
        res.json({ data });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// ========== Search / Compare / Price ==========

const searchBrandByName = async (req, res) => {
    try {
        const { keyword } = req.query;
        const data = await brandService.searchBrandByName(keyword);
        res.json({ data });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};

const searchVehicleByKeyword = async (req, res) => {
    try {
        const { keyword } = req.query;
        const brandId = req.params.id;
        const data = await brandService.searchVehicleByKeyword(brandId, keyword);
        res.json({ data });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};

const compareVehicles = async (req, res) => {
    try {
        const { vehicleIds } = req.body; // expects array of vehicle IDs
        const data = await brandService.compareVehicles(vehicleIds);
        res.json({ data });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};

const getCityPrice = async (req, res) => {
    try {
        const { variantId, city } = req.query;
        const data = await brandService.getCityPrice(variantId, city);
        res.json({ data });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};

const getDealerInventoryForVehicle = async (req, res) => {
    try {
        const { vehicleId } = req.params;
        const { city } = req.query;
        const data = await brandService.getDealerInventoryForVehicle(vehicleId, city);
        res.json({ data });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};

// ========== Export Controller ==========

export const brandController = {
    createBrand,
    getAllBrands,
    getBrandById,
    updateBrand,
    deleteBrand,

    // Dealer
    createDealerForBrand,
    getBrandDealers,
    getBrandDealersByLocation,
    getNearbyDealers,
    getDealerById,
    updateDealerForBrand,
    deleteDealerForBrand,

    // Vehicles
    getBrandVehicles,
    getBrandVariants,
    filterBrandVehicles,

    // Offers
    getBrandOffers,
    getOffersOnVehicle,
    getOffersOnVariant,

    // Leads / Analytics / Reports
    getBrandLeads,
    getBrandAnalytics,
    getBrandReports,

    // Search / Compare / Price
    searchBrandByName,
    searchVehicleByKeyword,
    compareVehicles,
    getCityPrice,
    getDealerInventoryForVehicle
};
