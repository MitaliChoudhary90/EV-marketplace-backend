import { services } from '../services/index.js';

const { vehicle: vehicleService } = services;

// ✅ Create a new Vehicle
const createVehicle = async (req, res) => {
  try {
    const { price, cityPrices, ...vehicleData } = req.body;

    // Handle uploaded images from req.files
    const images = req.files?.map((file, index) => ({
      url: `/uploads/vehicles/${file.filename}`,
      isPrimary: index === 0, // Mark the first image as primary
      label: file.originalname,
    })) || [];

    const vehicle = await vehicleService.createVehicle(vehicleData, images);
    res.status(201).json({ success: true, data: vehicle });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


// ✅ Get all Vehicles with filters, search, pagination
const getAllVehicles = async (req, res) => {
  try {
    const queryOptions = {
      page: req.query.page,
      limit: req.query.limit,
      sortBy: req.query.sortBy,
      sortOrder: req.query.sortOrder,
      search: req.query.search,
      brandId: req.query.brandId,
      bodyType: req.query.bodyType,
      fuelType: req.query.fuelType,
      transmission: req.query.transmission,
      seatingCapacity: req.query.seatingCapacity,
      minPrice: req.query.minPrice,
      maxPrice: req.query.maxPrice
    };

    const response = await vehicleService.getAllVehicles(queryOptions);
    res.status(200).json({ success: true, ...response });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ✅ Get Vehicle by ID
const getVehicleById = async (req, res) => {
  try {
    const vehicle = await vehicleService.getVehicleById(req.params.id);
    if (!vehicle) {
      return res.status(404).json({ success: false, message: 'Vehicle not found' });
    }
    res.status(200).json({ success: true, data: vehicle });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ✅ Update Vehicle by ID
const updateVehicle = async (req, res) => {
  try {
    const { price, cityPrices, ...vehicleData } = req.body;

    const images = (req.files || []).map((file) => ({
      url: `/uploads/vehicles/${file.filename}`,
      isPrimary: false,
      label: '',
    }));

    const vehicle = await vehicleService.updateVehicle(req.params.id, vehicleData, images);

    res.status(200).json({ success: true, data: vehicle });
  } catch (error) {
    console.error('Update Vehicle Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};




// ✅ Delete Vehicle (soft delete)
const deleteVehicle = async (req, res) => {
  try {
    const deleted = await vehicleService.deleteVehicle(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Vehicle not found' });
    }
    res.status(200).json({ success: true, message: 'Vehicle deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


// ✅ Exporting all functions under a controller object
export const vehicleController = {
  createVehicle,
  getAllVehicles,
  getVehicleById,
  updateVehicle,
  deleteVehicle,
};
