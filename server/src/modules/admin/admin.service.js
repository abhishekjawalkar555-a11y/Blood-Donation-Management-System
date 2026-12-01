const bcrypt = require("bcryptjs");
const Admin = require("./admin.model");


const createAdmin = async (adminData) => {
  const normalizedAdminData = {
    ...adminData,
    email: adminData.email.trim().toLowerCase(),
    name: adminData.name.trim(),
  };

  const hashedPassword = await bcrypt.hash(normalizedAdminData.password, 10);

  const admin = await Admin.create({
    ...normalizedAdminData,
    password: hashedPassword,
  });

  return admin;
};


const getAllAdmins = async () => {
  const admins = await Admin.find().select("-password");
  return admins;
};


const getAdminById = async (adminId) => {
  const admin = await Admin.findById(adminId).select("-password");
  return admin;
};


const updateAdmin = async (adminId, updateData) => {
  
  if (updateData.password) {
    updateData.password = await bcrypt.hash(updateData.password, 10);
  }

  const admin = await Admin.findByIdAndUpdate(adminId, updateData, {
    new: true,
    runValidators: true,
  }).select("-password");

  return admin;
};


const deleteAdmin = async (adminId) => {
  const admin = await Admin.findByIdAndDelete(adminId);
  return admin;
};


const getAdminByEmail = async (email) => {
  const admin = await Admin.findOne({
    email: email.toLowerCase(),
  });

  return admin;
};

module.exports = {
  createAdmin,
  getAllAdmins,
  getAdminById,
  updateAdmin,
  deleteAdmin,
  getAdminByEmail,
};
