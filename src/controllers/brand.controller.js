import brandService from '../services/brand.service.js';

export const createBrand = async (req, res) => {
    try {
        const data = await brandService.create(req.body);
        res.status(201).json({ message: 'Brand created', data });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};

export const getAllBrands = async (req, res) => {
    try {
        const data = await brandService.findAll();
        res.json({ data });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const getBrandById = async (req, res) => {
    try {
        const data = await brandService.findById(req.params.id);
        res.json({ data });
    } catch (err) {
        res.status(404).json({ error: err.message });
    }
};

export const updateBrand = async (req, res) => {
    try {
        const data = await brandService.update(req.params.id, req.body);
        res.json({ message: 'Brand updated', data });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};

export const deleteBrand = async (req, res) => {
    try {
        await brandService.remove(req.params.id);
        res.json({ message: 'Brand deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Relations

export const getBrandDealers = async (req, res) => {
    const data = await brandService.getDealers(req.params.id);
    res.json({ data });
};

export const getBrandVehicles = async (req, res) => {
    const data = await brandService.getVehicles(req.params.id);
    res.json({ data });
};

export const getBrandLeads = async (req, res) => {
    const data = await brandService.getLeads(req.params.id);
    res.json({ data });
};

export const getBrandAnalytics = async (req, res) => {
    const data = await brandService.getAnalytics(req.params.id);
    res.json({ data });
};

export const getBrandReports = async (req, res) => {
    const data = await brandService.getReports(req.params.id);
    res.json({ data });
};
