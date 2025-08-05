// src/controllers/cityPrice.controller.js

import { services } from '../services/index.js';
import Variant from '../models/variant.model.js';
import CityPrice from '../models/cityPrice.model.js';

const { cityPrice: cityPriceService } = services;

// ✅ Create a new CityPrice
const createCityPrice = async (req, res) => {
  try {
    const {
      city,
      variantId,
      exShowroomPrice,
      rtoCharges,
      insuranceCharges,
    } = req.body;

    const newCityPrice = new CityPrice({
      city,
      variantId,
      exShowroomPrice: Number(exShowroomPrice),
      rtoCharges: Number(rtoCharges),
      insuranceCharges: Number(insuranceCharges),
    });

    await newCityPrice.save();

    // Push cityPrice ID to Variant
    await Variant.findByIdAndUpdate(variantId, {
      $push: { cityPrices: newCityPrice._id },
    });

    res.status(201).json({
      success: true,
      data: newCityPrice,
    });
  } catch (err) {
    console.error('CityPrice Create Error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// ✅ Get all CityPrices with filters, pagination, sorting
const getAllCityPrices = async (req, res) => {
  try {
    const filters = {
      page: req.query.page,
      limit: req.query.limit,
      sortBy: req.query.sortBy,
      order: req.query.order,
      city: req.query.city,
      variantId: req.query.variantId
    };

    const response = await cityPriceService.getCityPrices(filters);
    res.status(200).json({ success: true, ...response });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ✅ Get CityPrice by ID
const getCityPriceById = async (req, res) => {
  try {
    const cityPrice = await cityPriceService.getCityPriceById(req.params.id);
    if (!cityPrice) {
      return res.status(404).json({ success: false, message: 'City price not found' });
    }
    res.status(200).json({ success: true, data: cityPrice });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ✅ Update CityPrice

const updateCityPrice = async (req, res) => {
  try {
    const cityPriceId = req.params.id;

    const updatePayload = {
      city: req.body.city,
      exShowroomPrice: parseFloat(req.body.exShowroomPrice),
      rtoCharges: parseFloat(req.body.rtoCharges),
      insuranceCharges: parseFloat(req.body.insuranceCharges),
    };

    const updatedCityPrice = await cityPriceService.updateCityPrice(cityPriceId, updatePayload);

    if (!updatedCityPrice) {
      return res.status(404).json({ success: false, message: "City price not found" });
    }

    return res.status(200).json({ success: true, data: updatedCityPrice });
  } catch (error) {
    console.error("Update Error:", error.message);
    return res.status(500).json({ success: false, message: error.message });
  }
};


// ✅ Delete CityPrice
const deleteCityPrice = async (req, res) => {
  try {
    const deleted = await cityPriceService.deleteCityPrice(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'City price not found' });
    }
    res.status(200).json({ success: true, message: 'City price deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ✅ Exporting all functions under a controller object
export const cityPriceController = {
  createCityPrice,
  getAllCityPrices,
  getCityPriceById,
  updateCityPrice,
  deleteCityPrice
};
