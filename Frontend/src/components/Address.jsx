import { useEffect, useState } from "react";
import api from "../services/Api";

export default function Address({
  selectedAddressId,
  setSelectedAddressId,
}) {
  const [addresses, setAddresses] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    houseNumber: "",
    street: "",
    city: "",
    state: "",
    postalCode: "",
    country: "India",
    addressType: "Home",
    isDefault: false,
  });

  // Fetch saved addresses
  const fetchAddresses = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/addresses");

      const fetchedAddresses = response.data.addresses || [];

      setAddresses(fetchedAddresses);

      // Automatically select the default address,
      // or the first address if no default exists.
      if (!selectedAddressId && fetchedAddresses.length > 0) {
        const defaultAddress =
          fetchedAddresses.find((address) => address.isDefault) ||
          fetchedAddresses[0];

        setSelectedAddressId(defaultAddress._id);
      }
    } catch (error) {
      setError(
        error.response?.data?.message || "Unable to fetch addresses."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAddresses();
  }, []);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Add a new address
  const handleAddAddress = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      const response = await api.post("/addresses", formData);

      const newAddress = response.data.address;

      // Add newly created address to the displayed list
      setAddresses((prev) => [newAddress, ...prev]);

      // Automatically select the newly added address
      setSelectedAddressId(newAddress._id);

      // Close form and reset fields
      setShowForm(false);

      setFormData({
        fullName: "",
        phone: "",
        houseNumber: "",
        street: "",
        city: "",
        state: "",
        postalCode: "",
        country: "India",
        addressType: "Home",
        isDefault: false,
      });
    } catch (error) {
      setError(
        error.response?.data?.message || "Unable to add address."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="text-stone-500">Loading addresses...</p>;
  }

  return (
    <div className="space-y-6">

      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">
          Delivery Address
        </h2>

        <button
          type="button"
          onClick={() => setShowForm(!showForm)}
          className="rounded-full bg-stone-900 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700 dark:bg-violet-600"
        >
          {showForm ? "Cancel" : "+ Add Address"}
        </button>
      </div>

      {error && (
        <p className="rounded-lg bg-red-100 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {/* Saved addresses */}
      {addresses.length > 0 ? (
        <div className="space-y-4">

          {addresses.map((address) => (
            <label
              key={address._id}
              className={`block cursor-pointer rounded-xl border p-4 ${
                selectedAddressId === address._id
                  ? "border-violet-600 bg-violet-50 dark:bg-gray-800"
                  : "border-stone-200 dark:border-gray-700"
              }`}
            >
              <div className="flex items-start gap-3">

                <input
                  type="radio"
                  name="selectedAddress"
                  value={address._id}
                  checked={selectedAddressId === address._id}
                  onChange={() =>
                    setSelectedAddressId(address._id)
                  }
                  className="mt-1 accent-violet-600"
                />

                <div className="text-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-bold">
                      {address.fullName}
                    </p>

                    <span className="rounded bg-stone-200 px-2 py-1 text-xs dark:bg-gray-700">
                      {address.addressType}
                    </span>

                    {address.isDefault && (
                      <span className="text-xs font-semibold text-violet-600">
                        Default
                      </span>
                    )}
                  </div>

                  <p className="mt-2 text-stone-600 dark:text-gray-400">
                    {address.houseNumber}, {address.street},
                    {address.city}, {address.state} -{" "}
                    {address.postalCode}
                  </p>

                  <p className="mt-1 text-stone-600 dark:text-gray-400">
                    {address.country}
                  </p>

                  <p className="mt-1">
                    Phone: {address.phone}
                  </p>
                </div>

              </div>
            </label>
          ))}

        </div>
      ) : (
        <p className="rounded-xl bg-stone-100 p-4 text-sm text-stone-600 dark:bg-gray-800 dark:text-gray-400">
          You haven't saved any delivery addresses yet.
        </p>
      )}

      {/* Add address form */}
      {showForm && (
        <form
          onSubmit={handleAddAddress}
          className="space-y-4 rounded-xl border border-stone-200 p-5 dark:border-gray-700"
        >
          <h3 className="text-lg font-bold">
            Add New Address
          </h3>

          <div className="grid gap-4 sm:grid-cols-2">

            {[
              ["fullName", "Full Name"],
              ["phone", "Phone Number"],
              ["houseNumber", "House / Flat Number"],
              ["street", "Street"],
              ["city", "City"],
              ["state", "State"],
              ["postalCode", "Postal Code"],
              ["country", "Country"],
            ].map(([name, label]) => (
              <div key={name}>
                <label className="block text-sm font-medium">
                  {label}
                </label>

                <input
                  type="text"
                  name={name}
                  value={formData[name]}
                  onChange={handleChange}
                  required={name !== "country"}
                  className="mt-2 w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-stone-900 outline-none focus:border-violet-600 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                />
              </div>
            ))}

          </div>

          <div>
            <label className="block text-sm font-medium">
              Address Type
            </label>

            <select
              name="addressType"
              value={formData.addressType}
              onChange={handleChange}
              className="mt-2 w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-stone-900 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            >
              <option value="Home">Home</option>
              <option value="Work">Work</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="isDefault"
              checked={formData.isDefault}
              onChange={handleChange}
            />

            Set as default address
          </label>

          <button
            type="submit"
            disabled={saving}
            className="rounded-full bg-violet-600 px-6 py-3 font-semibold text-white hover:bg-violet-700 disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Address"}
          </button>
        </form>
      )}

    </div>
  );
}