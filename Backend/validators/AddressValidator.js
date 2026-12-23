const validateAddress = (req) => {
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
  } = req.body;

  const errors = [];

  if (!fullName || !fullName.trim()) {
    errors.push("Full name is required");
  }

  if (!phone || !/^[0-9]{10}$/.test(phone)) {
    errors.push("Enter a valid 10-digit phone number");
  }

  if (!houseNumber || !houseNumber.trim()) {
    errors.push("House number is required");
  }

  if (!street || !street.trim()) {
    errors.push("Street is required");
  }

  if (!city || !city.trim()) {
    errors.push("City is required");
  }

  if (!state || !state.trim()) {
    errors.push("State is required");
  }

  if (!postalCode || !/^[0-9]{6}$/.test(postalCode)) {
    errors.push("Enter a valid 6-digit postal code");
  }

  if (country && !country.trim()) {
    errors.push("Country cannot be empty");
  }

  if (
    addressType &&
    !["Home", "Work", "Other"].includes(addressType)
  ) {
    errors.push("Invalid address type");
  }

  return errors;
};

export default validateAddress;