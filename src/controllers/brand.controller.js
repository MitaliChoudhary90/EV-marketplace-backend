import brandService from '../services/index.js';
const createBrand = async (req, res) => {
    try {
        const data = await brandService.brand.create(req.body);
        res.status(201).json({ message: 'Brand created', data });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};

const getAllBrands = async (req, res) => {
    try {
        const data = await brandService.brand.findAll();
        res.json({ data });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const getBrandById = async (req, res) => {
    try {
        const data = await brandService.brand.findById(req.params.id);
        res.json({ data });
    } catch (err) {
        res.status(404).json({ error: err.message });
    }
};

const updateBrand = async (req, res) => {
    try {
        const data = await brandService.brand.update(req.params.id, req.body);
        res.json({ message: 'Brand updated', data });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};

const deleteBrand = async (req, res) => {
    try {
        await brandService.brand.remove(req.params.id);
        res.json({ message: 'Brand deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Relations

const getBrandDealers = async (req, res) => {
    try {
        const data = await brandService.brand.getDealers(req.params.id);
        res.json({ data });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const getBrandVehicles = async (req, res) => {
    try {
        const data = await brandService.brand.getVehicles(req.params.id);
        res.json({ data });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const getBrandLeads = async (req, res) => {
    try {
        const data = await brandService.brand.getLeads(req.params.id);
        res.json({ data });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const getBrandAnalytics = async (req, res) => {
    try {
        const data = await brandService.brand.getAnalytics(req.params.id);
        res.json({ data });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const getBrandReports = async (req, res) => {
    try {
        const data = await brandService.brand.getReports(req.params.id);
        res.json({ data });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const brandController = {
    createBrand,
    getAllBrands,
    getBrandById,
    updateBrand,
    deleteBrand,
    getBrandDealers,
    getBrandVehicles,
    getBrandLeads,
    getBrandAnalytics,
    getBrandReports,
};