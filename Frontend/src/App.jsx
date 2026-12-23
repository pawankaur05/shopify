import { Routes, Route, Navigate, Outlet } from "react-router-dom";

// Context
import { useAuth } from "./context/AuthContext";

// Layouts
import MainLayout from "./layouts/MainLayout";
import AdminLayout from "./layouts/AdminLayout";

// Route Protection
import AdminRoute from "./components/AdminRoute";

// Customer Pages
import Home from "./pages/Home";
import ThankYou from "./pages/ThankYou";
import About from "./pages/About";
import Payment from "./pages/Payment";
import Contact from "./pages/Contact";
import ManageReviews from "./pages/admin/ManageReviews";
import ManageInventory from "./pages/admin/ManageInventory";
import ManageCoupons from "./pages/admin/ManageCoupons";
import Shop from "./pages/Shop";
import ProductDetails from "./pages/ProductDetails";
import Wishlist from "./pages/Wishlist";
import Cart from "./pages/Cart";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Account from "./pages/Account";
import Orders from "./pages/Orders";
import Checkout from "./pages/Checkout";
import OrderSuccess from "./pages/OrderSuccess";
import Categories from "./pages/Categories";
import CategoryProducts from "./pages/CategoryProducts";
import NotFound from "./pages/NotFound";

// Admin Pages
import AdminLogin from "./pages/admin/AdminLogin";
import AdminDashboard from "./pages/admin/AdminDashboard";
import ManageProducts from "./pages/admin/ManageProducts";
import ManageCategories from "./pages/admin/ManageCategories";
import ManageOrders from "./pages/admin/ManageOrders";
import ManageUsers from "./pages/admin/ManageUsers";
import AddProduct from "./pages/admin/AddProduct";
import EditProduct from "./pages/admin/EditProduct";
import OrderDetails from "./pages/admin/OrderDetails";

// Require Login
function RequireAuth() {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

// Guest Route
function GuestRoute({ children }) {
  const { user } = useAuth();

  if (user) {
    return <Navigate to="/" replace />;
  }

  return children;
}

function App() {
  return (
    <Routes>
      {/* MAIN WEBSITE LAYOUT */}

      <Route element={<MainLayout />}>
        
        {/* GUEST ROUTES */}

        <Route
          path="/login"
          element={
            <GuestRoute>
              <Login />
            </GuestRoute>
          }
        />

        <Route
          path="/register"
          element={
            <GuestRoute>
              <Register />
            </GuestRoute>
          }
        />

        {/* ADMIN LOGIN */}

        <Route path="/admin/login" element={<AdminLogin />} />

        {/* ALL CUSTOMER PAGES REQUIRE LOGIN */}

        <Route element={<RequireAuth />}>
          
          <Route path="/" element={<Home />} />

          <Route path="/shop" element={<Shop />} />

          <Route path="/about" element={<About />} />

          <Route path="/contact" element={<Contact />} />

          <Route path="/categories" element={<Categories />} />

          <Route path="/products/:id" element={<ProductDetails />} />

          <Route
            path="/category/:category"
            element={<CategoryProducts />}
          />

          <Route path="/wishlist" element={<Wishlist />} />

          <Route path="/cart" element={<Cart />} />

          <Route path="/account" element={<Account />} />

          <Route path="/payment" element={<Payment />} />

          <Route path="/orders" element={<Orders />} />

          <Route path="/checkout" element={<Checkout />} />

          <Route path="/order-success" element={<OrderSuccess />} />

          <Route path="/thank-you" element={<ThankYou />} />

          {/* UNKNOWN ROUTES ALSO REQUIRE LOGIN */}

          <Route path="*" element={<NotFound />} />

        </Route>
      </Route>

      {/* ADMIN DASHBOARD - ADMIN ACCESS REQUIRED */}

      <Route element={<AdminRoute />}>




        <Route path="/admin" element={<AdminLayout />}>


          
          <Route index element={<AdminDashboard />} />    //default child page that will render automatically

          <Route path="dashboard" element={<AdminDashboard />} />      //both support the same destination

          <Route path="products" element={<ManageProducts />} />

          <Route path="products/add" element={<AddProduct />} />

          <Route path="coupons" element={<ManageCoupons />} />

          <Route path="inventory" element={<ManageInventory />} />

          <Route path="reviews" element={<ManageReviews />} />

          <Route path="products/edit/:id" element={<EditProduct />} />

          <Route path="categories" element={<ManageCategories />} />

          <Route path="orders" element={<ManageOrders />} />

          <Route path="orders/:id" element={<OrderDetails />} />

          <Route path="users" element={<ManageUsers />} />

        </Route>
      </Route>
    </Routes>
  );
}

export default App;