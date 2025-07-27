import DealerAdmin from '../models/dealer-admin.model.js';

const createDealerAdmin = async (data) => {
  if (!data.name || !data.email || !data.phone || !data.gstNumber) {
    throw new Error('Missing required fields: name, email, phone, gstNumber');
  }

  const exists = await DealerAdmin.findOne({
    $or: [{ email: data.email }, { phone: data.phone }],
  });

  if (exists) {
    throw new Error('Dealer Admin with this email or phone already exists.');
  }

  const dealer = new DealerAdmin(data);
  return await dealer.save();
};


const getAllDealerAdmins = async () => {
  return await DealerAdmin.find().select('-password');
};


const getDealerAdminById = async (id) => {
  const dealer = await DealerAdmin.findById(id).select('-password');
  if (!dealer) {
    throw new Error('Dealer Admin not found.');
  }
  return dealer;
};


const updateDealerAdmin = async (id, updateData) => {
  if (updateData.email || updateData.phone) {
    const exists = await DealerAdmin.findOne({
      _id: { $ne: id },
      $or: [{ email: updateData.email }, { phone: updateData.phone }],
    });

    if (exists) {
      throw new Error('Email or phone already in use by another Dealer Admin.');
    }
  }

  updateData.update_date = Date.now();

  const dealer = await DealerAdmin.findByIdAndUpdate(id, updateData, {
    new: true,
    runValidators: true,
  }).select('-password');

  if (!dealer) {
    throw new Error('Dealer Admin not found.');
  }

  return dealer;
};

const deleteDealerAdmin = async (id) => {
  const dealer = await DealerAdmin.findByIdAndDelete(id);
  if (!dealer) {
    throw new Error('Dealer Admin not found.');
  }
  return dealer;
};

export const dealerAdminService = {
  createDealerAdmin,
  getAllDealerAdmins,
  getDealerAdminById,
  updateDealerAdmin,
  deleteDealerAdmin,
};
