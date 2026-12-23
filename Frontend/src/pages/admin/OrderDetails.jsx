import { useParams, useNavigate } from "react-router-dom";

const OrderDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  // Temporary order data
  const order = {
    id: id,
    date: "10 December 2026",
    status: "Processing",
    paymentStatus: "Paid",
    paymentMethod: "UPI",

    customer: {
      name: "Rahul Sharma",
      email: "rahul@gmail.com",
      phone: "+91 9876543210",
    },

    address: {
      street: "123 Main Street",
      city: "Amritsar",
      state: "Punjab",
      pincode: "143001",
      country: "India",
    },

    products: [
      {
        id: 1,
        name: "Classic T-Shirt",
        price: 999,
        quantity: 2,
      },
      {
        id: 2,
        name: "Casual Shoes",
        price: 1999,
        quantity: 1,
      },
    ],

    shipping: 100,
  };

  const subtotal = order.products.reduce(
    (total, product) =>
      total + product.price * product.quantity,
    0
  );

  const total = subtotal + order.shipping;

  const handleStatusChange = (e) => {
    console.log("New Order Status:", e.target.value);

    alert(
      "Order status update will be connected to the backend later."
    );
  };

  const getStatusStyle = (status) => {
    const styles = {
      Processing:
        "border-orange-200 bg-orange-50 text-orange-700 dark:border-orange-900/50 dark:bg-orange-950/30 dark:text-orange-400",
      Shipped:
        "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-400",
      Delivered:
        "border-green-200 bg-green-50 text-green-700 dark:border-green-900/50 dark:bg-green-950/30 dark:text-green-400",
      Cancelled:
        "border-red-200 bg-red-50 text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-400",
    };

    return (
      styles[status] ||
      "border-gray-200 bg-gray-50 text-gray-600 dark:border-slate-700 dark:bg-slate-800 dark:text-gray-300"
    );
  };

  return (
    <main className="min-h-screen w-full bg-[#f6f3ee] px-4 py-8 sm:px-7 lg:px-10 xl:px-14 dark:bg-[#101522]">
      <div className="mx-auto w-full max-w-[1800px]">

        {/* Header */}
        <div className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.25em] text-violet-600">
              Store Management
            </p>

            <h1 className="text-3xl font-bold tracking-tight text-[#25232b] sm:text-4xl dark:text-white">
              Order Details
            </h1>

            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              Review order information, customer details, and payment summary.
            </p>

            <p className="mt-3 text-sm font-semibold text-violet-700 dark:text-violet-400">
              Order ID: #{order.id}
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/admin/orders")}
            className="w-fit rounded-xl border border-[#e5ded3] bg-white/80 px-5 py-3 text-sm font-bold text-gray-600 transition hover:border-violet-300 hover:text-violet-600 dark:border-slate-700 dark:bg-slate-900/70 dark:text-gray-300"
          >
            ← Back to Orders
          </button>
        </div>

        {/* Order Overview */}
        <section className="mb-8 rounded-[1.75rem] border border-white/80 bg-white/85 p-6 shadow-[0_15px_45px_rgba(70,55,35,0.06)] backdrop-blur-xl sm:p-8 dark:border-slate-800 dark:bg-slate-900/80">

          <div className="mb-7 flex flex-col justify-between gap-4 border-b border-[#eee9e1] pb-5 sm:flex-row sm:items-center dark:border-slate-800">
            <div>
              <h2 className="text-xl font-bold text-gray-800 dark:text-white">
                Order Overview
              </h2>

              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Order placement and current payment information.
              </p>
            </div>

            <span className="w-fit rounded-full border border-green-200 bg-green-50 px-4 py-2 text-xs font-bold text-green-700 dark:border-green-900/50 dark:bg-green-950/30 dark:text-green-400">
              ● Payment {order.paymentStatus}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">

            <div className="rounded-2xl border border-[#eee9e1] bg-[#faf8f4] p-5 dark:border-slate-700 dark:bg-slate-800/60">
              <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
                Order Date
              </p>

              <p className="mt-3 text-lg font-bold text-gray-800 dark:text-white">
                {order.date}
              </p>
            </div>

            <div className="rounded-2xl border border-[#eee9e1] bg-[#faf8f4] p-5 dark:border-slate-700 dark:bg-slate-800/60">
              <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
                Order Status
              </p>

              <span
                className={`mt-3 inline-block rounded-full border px-3 py-1.5 text-sm font-bold ${getStatusStyle(
                  order.status
                )}`}
              >
                {order.status}
              </span>
            </div>

            <div className="rounded-2xl border border-[#eee9e1] bg-[#faf8f4] p-5 dark:border-slate-700 dark:bg-slate-800/60">
              <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
                Payment Status
              </p>

              <p className="mt-3 text-lg font-bold text-green-600">
                {order.paymentStatus}
              </p>
            </div>

            <div className="rounded-2xl border border-[#eee9e1] bg-[#faf8f4] p-5 dark:border-slate-700 dark:bg-slate-800/60">
              <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
                Payment Method
              </p>

              <p className="mt-3 text-lg font-bold text-gray-800 dark:text-white">
                {order.paymentMethod}
              </p>
            </div>
          </div>

          {/* Update Status */}
          <div className="mt-7 rounded-2xl border border-violet-100 bg-violet-50/60 p-5 dark:border-violet-900/40 dark:bg-violet-950/20">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
              <div>
                <h3 className="font-bold text-gray-800 dark:text-white">
                  Update Order Status
                </h3>

                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  Change the current order progress.
                </p>
              </div>

              <select
                onChange={handleStatusChange}
                defaultValue={order.status}
                className="w-full rounded-xl border border-[#e5ded3] bg-white px-4 py-3 text-sm font-semibold text-gray-700 outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-100 md:w-64 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:ring-violet-900/30"
              >
                <option value="Processing">Processing</option>
                <option value="Shipped">Shipped</option>
                <option value="Delivered">Delivered</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
          </div>
        </section>

        {/* Main Content */}
        <div className="grid grid-cols-1 gap-7 xl:grid-cols-[minmax(0,1.7fr)_minmax(350px,0.8fr)]">

          {/* Left Column */}
          <div className="space-y-7">

            {/* Ordered Products */}
            <section className="rounded-[1.75rem] border border-white/80 bg-white/85 p-6 shadow-[0_15px_45px_rgba(70,55,35,0.06)] backdrop-blur-xl sm:p-8 dark:border-slate-800 dark:bg-slate-900/80">

              <div className="mb-7 flex flex-col justify-between gap-3 border-b border-[#eee9e1] pb-5 sm:flex-row sm:items-center dark:border-slate-800">
                <div>
                  <h2 className="text-xl font-bold text-gray-800 dark:text-white">
                    Ordered Products
                  </h2>

                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    Items included in this order.
                  </p>
                </div>

                <span className="w-fit rounded-xl bg-violet-50 px-4 py-2 text-sm font-bold text-violet-700 dark:bg-violet-950/40 dark:text-violet-300">
                  {order.products.length} Items
                </span>
              </div>

              <div className="overflow-x-auto rounded-xl border border-[#eee9e1] dark:border-slate-700">
                <table className="w-full min-w-[650px] text-left">

                  <thead className="bg-[#f7f4ef] dark:bg-slate-800/80">
                    <tr>
                      {[
                        "Product",
                        "Unit Price",
                        "Quantity",
                        "Total",
                      ].map((heading) => (
                        <th
                          key={heading}
                          className="whitespace-nowrap px-5 py-4 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400"
                        >
                          {heading}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-[#eee9e1] dark:divide-slate-800">
                    {order.products.map((product) => (
                      <tr
                        key={product.id}
                        className="transition hover:bg-violet-50/40 dark:hover:bg-slate-800/40"
                      >
                        <td className="px-5 py-5">
                          <div className="flex items-center gap-3">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#f4f1eb] text-xl dark:bg-slate-800">
                              📦
                            </div>

                            <span className="font-bold text-gray-800 dark:text-white">
                              {product.name}
                            </span>
                          </div>
                        </td>

                        <td className="whitespace-nowrap px-5 py-5 text-sm text-gray-600 dark:text-gray-300">
                          ₹{product.price.toLocaleString("en-IN")}
                        </td>

                        <td className="px-5 py-5">
                          <span className="rounded-lg bg-violet-50 px-3 py-1.5 text-sm font-bold text-violet-700 dark:bg-violet-950/40 dark:text-violet-300">
                            {product.quantity}
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-5 py-5 font-bold text-gray-800 dark:text-white">
                          ₹
                          {(
                            product.price * product.quantity
                          ).toLocaleString("en-IN")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Price Summary */}
              <div className="mt-8 flex justify-end">
                <div className="w-full max-w-sm rounded-2xl border border-[#eee9e1] bg-[#faf8f4] p-6 dark:border-slate-700 dark:bg-slate-800/50">

                  <h3 className="mb-5 font-bold text-gray-800 dark:text-white">
                    Price Summary
                  </h3>

                  <div className="space-y-4 text-sm">
                    <div className="flex justify-between text-gray-500 dark:text-gray-400">
                      <span>Subtotal</span>

                      <span className="font-semibold text-gray-800 dark:text-gray-200">
                        ₹{subtotal.toLocaleString("en-IN")}
                      </span>
                    </div>

                    <div className="flex justify-between text-gray-500 dark:text-gray-400">
                      <span>Shipping</span>

                      <span className="font-semibold text-gray-800 dark:text-gray-200">
                        ₹{order.shipping.toLocaleString("en-IN")}
                      </span>
                    </div>

                    <div className="border-t border-[#e5ded3] pt-4 dark:border-slate-700">
                      <div className="flex justify-between text-lg font-bold text-gray-800 dark:text-white">
                        <span>Grand Total</span>

                        <span className="text-violet-700 dark:text-violet-400">
                          ₹{total.toLocaleString("en-IN")}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* Right Column */}
          <div className="space-y-7">

            {/* Customer Information */}
            <section className="rounded-[1.75rem] border border-white/80 bg-white/85 p-6 shadow-[0_15px_45px_rgba(70,55,35,0.06)] backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/80">

              <div className="mb-6 border-b border-[#eee9e1] pb-5 dark:border-slate-800">
                <h2 className="text-lg font-bold text-gray-800 dark:text-white">
                  Customer Information
                </h2>

                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  Customer contact details.
                </p>
              </div>

              <div className="mb-6 flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-violet-100 to-purple-200 text-xl font-bold uppercase text-violet-700 dark:from-violet-950 dark:to-slate-800 dark:text-violet-300">
                  {order.customer.name.charAt(0)}
                </div>

                <div>
                  <h3 className="font-bold text-gray-800 dark:text-white">
                    {order.customer.name}
                  </h3>

                  <p className="mt-1 text-xs text-gray-400">
                    Customer
                  </p>
                </div>
              </div>

              <div className="space-y-5">
                <div>
                  <p className="mb-1 text-xs font-bold uppercase tracking-wider text-gray-400">
                    Email Address
                  </p>

                  <p className="break-all text-sm font-medium text-gray-700 dark:text-gray-200">
                    {order.customer.email}
                  </p>
                </div>

                <div>
                  <p className="mb-1 text-xs font-bold uppercase tracking-wider text-gray-400">
                    Phone Number
                  </p>

                  <p className="text-sm font-medium text-gray-700 dark:text-gray-200">
                    {order.customer.phone}
                  </p>
                </div>
              </div>
            </section>

            {/* Shipping Address */}
            <section className="rounded-[1.75rem] border border-white/80 bg-white/85 p-6 shadow-[0_15px_45px_rgba(70,55,35,0.06)] backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/80">

              <div className="mb-6 flex items-center gap-3 border-b border-[#eee9e1] pb-5 dark:border-slate-800">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-xl dark:bg-violet-950/40">
                  📍
                </span>

                <div>
                  <h2 className="font-bold text-gray-800 dark:text-white">
                    Shipping Address
                  </h2>

                  <p className="mt-1 text-xs text-gray-400">
                    Delivery destination
                  </p>
                </div>
              </div>

              <div className="space-y-2 text-sm text-gray-600 dark:text-gray-300">
                <p className="font-bold text-gray-800 dark:text-white">
                  {order.customer.name}
                </p>

                <p>{order.address.street}</p>

                <p>
                  {order.address.city}, {order.address.state}
                </p>

                <p>
                  {order.address.pincode}
                </p>

                <p>{order.address.country}</p>
              </div>
            </section>

            {/* Payment Information */}
            <section className="rounded-[1.75rem] border border-white/80 bg-white/85 p-6 shadow-[0_15px_45px_rgba(70,55,35,0.06)] backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/80">

              <div className="mb-6 flex items-center gap-3 border-b border-[#eee9e1] pb-5 dark:border-slate-800">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-xl dark:bg-green-950/40">
                  💳
                </span>

                <div>
                  <h2 className="font-bold text-gray-800 dark:text-white">
                    Payment Information
                  </h2>

                  <p className="mt-1 text-xs text-gray-400">
                    Transaction details
                  </p>
                </div>
              </div>

              <div className="space-y-5">
                <div>
                  <p className="mb-1 text-xs font-bold uppercase tracking-wider text-gray-400">
                    Payment Method
                  </p>

                  <p className="text-sm font-bold text-gray-800 dark:text-white">
                    {order.paymentMethod}
                  </p>
                </div>

                <div>
                  <p className="mb-1 text-xs font-bold uppercase tracking-wider text-gray-400">
                    Payment Status
                  </p>

                  <span className="inline-block rounded-full border border-green-200 bg-green-50 px-3 py-1.5 text-xs font-bold text-green-700 dark:border-green-900/50 dark:bg-green-950/30 dark:text-green-400">
                    ● {order.paymentStatus}
                  </span>
                </div>

                <div>
                  <p className="mb-1 text-xs font-bold uppercase tracking-wider text-gray-400">
                    Amount Paid
                  </p>

                  <p className="text-xl font-bold text-violet-700 dark:text-violet-400">
                    ₹{total.toLocaleString("en-IN")}
                  </p>
                </div>
              </div>
            </section>
          </div>
        </div>

        {/* Bottom Navigation */}
        <div className="mt-8 flex justify-start">
          <button
            type="button"
            onClick={() => navigate("/admin/orders")}
            className="rounded-xl bg-violet-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-violet-200/60 transition hover:-translate-y-0.5 hover:bg-violet-700 dark:shadow-none"
          >
            ← Back to All Orders
          </button>
        </div>

      </div>
    </main>
  );
};

export default OrderDetails;