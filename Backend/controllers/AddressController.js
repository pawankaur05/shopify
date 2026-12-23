import Address from "../models/Address.js";

// Get All Addresses
export const getAddresses = async (req, res) => {
  try {
    const addresses = await Address.find({
      user: req.user._id,
    }).sort({ isDefault: -1, createdAt: -1 });

    res.status(200).json({
      count: addresses.length,
      addresses,
    });
  } catch (error) {
    res.status(500).json({
      message: "Unable to fetch addresses.",
      error: error.message,
    });
  }
};

// Add Address
export const addAddress = async (req, res) => {
  try {
    const {
      fullName,
      phone,
      houseNumber,
      street,
      city,
      state,
      postalCode,
      country,
      addressType,
      isDefault,
    } = req.body;

    if (
      !fullName ||
      !phone ||
      !houseNumber ||
      !street ||
      !city ||
      !state ||
      !postalCode
    ) {
      return res.status(400).json({
        message: "Please provide all required address details.",
      });
    }

    const shouldBeDefault =
      isDefault === true || isDefault === "true";

    if (shouldBeDefault) {
      await Address.updateMany(
        { user: req.user._id },
        { isDefault: false }
      );
    }

    const address = await Address.create({
      user: req.user._id,
      fullName,
      phone,
      houseNumber,
      street,
      city,
      state,
      postalCode,
      country,
      addressType,
      isDefault: shouldBeDefault,
    });

    res.status(201).json({
      message: "Address added successfully.",
      address,
    });
  } catch (error) {
    res.status(500).json({
      message: "Unable to add address.",
      error: error.message,
    });
  }
};

// Update Address
export const updateAddress = async (req, res) => {
  try {
    const address = await Address.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!address) {
      return res.status(404).json({
        message: "Address not found.",
      });
    }

    const {
      fullName,
      phone,
      houseNumber,
      street,
      city,
      state,
      postalCode,
      country,
      addressType,
      isDefault,
    } = req.body;

    if (isDefault === true || isDefault === "true") {
      await Address.updateMany(
        { user: req.user._id },
        { isDefault: false }
      );

      address.isDefault = true;
    }

    const fields = {
      fullName,
      phone,
      houseNumber,
      street,
      city,
      state,
      postalCode,
      country,
      addressType,
    };

    Object.entries(fields).forEach(([key, value]) => {
      if (value !== undefined) {
        address[key] = value;
      }
    });

    if (isDefault === false || isDefault === "false") {
      address.isDefault = false;
    }

    await address.save();

    res.status(200).json({
      message: "Address updated successfully.",
      address,
    });
  } catch (error) {
    res.status(500).json({
      message: "Unable to update address.",
      error: error.message,
    });
  }
};

// Delete Address
export const deleteAddress = async (req, res) => {
  try {
    const address = await Address.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!address) {
      return res.status(404).json({
        message: "Address not found.",
      });
    }

    res.status(200).json({
      message: "Address deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({
      message: "Unable to delete address.",
      error: error.message,
    });
  }
};