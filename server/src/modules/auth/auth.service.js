const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Admin = require("../admin/admin.model");
const Donor = require("../donor/donor.model");
const Recipient = require("../recipient/recipient.model");


const loginAdmin = async (email, password) => {
  
  const admin = await Admin.findOne({
    email: email.trim().toLowerCase(),
  });

  if (!admin) {
    throw Object.assign(new Error("Invalid email or password"), {
      statusCode: 401,
    });
  }

  
  const isMatch = await bcrypt.compare(password, admin.password);

  if (!isMatch) {
    throw Object.assign(new Error("Invalid email or password"), {
      statusCode: 401,
    });
  }

  
  const token = jwt.sign(
    {
      id: admin._id,
      role: "admin",
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || "1d",
    },
  );

  return {
    admin: {
      id: admin._id,
      name: admin.name,
      email: admin.email,
    },
    token,
  };
};

const loginDonor = async (email, password) => {
  const donor = await Donor.findOne({
    email: email.trim().toLowerCase(),
  }).select("+password");

  if (!donor || !donor.password) {
    throw Object.assign(new Error("Invalid email or password"), {
      statusCode: 401,
    });
  }

  const isMatch = await bcrypt.compare(password, donor.password);

  if (!isMatch) {
    throw Object.assign(new Error("Invalid email or password"), {
      statusCode: 401,
    });
  }

  const token = jwt.sign(
    {
      id: donor._id,
      role: "donor",
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || "1d",
    },
  );

  return {
    donor: {
      id: donor._id,
      name: donor.name,
      email: donor.email,
    },
    token,
  };
};

const loginRecipient = async (email, password) => {
  const recipient = await Recipient.findOne({
    email: email.trim().toLowerCase(),
  }).select("+password");

  if (!recipient || !recipient.password) {
    throw Object.assign(new Error("Invalid email or password"), {
      statusCode: 401,
    });
  }

  const isMatch = await bcrypt.compare(password, recipient.password);

  if (!isMatch) {
    throw Object.assign(new Error("Invalid email or password"), {
      statusCode: 401,
    });
  }

  const token = jwt.sign(
    {
      id: recipient._id,
      role: "recipient",
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || "1d",
    },
  );

  return {
    recipient: {
      id: recipient._id,
      name: recipient.name,
      email: recipient.email,
    },
    token,
  };
};

module.exports = {
  loginAdmin,
  loginDonor,
  loginRecipient,
};
