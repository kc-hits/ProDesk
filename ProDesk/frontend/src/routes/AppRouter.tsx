import { createBrowserRouter, Navigate } from "react-router-dom";

// Auth Guard
import ProtectedRoute from "../components/auth/ProtectedRoute";

// Layouts
import MainLayout from "../layouts/MainLayout";
import ArtistLayout from "../layouts/artist/ArtistLayout";
import ProducerLayout from "../layouts/producer/ProducerLayout";
import AdminLayout from "../layouts/admin/AdminLayout";

// Public Pages
import HomePage from "../pages/home/HomePage";
import Beats from "../pages/Beats/Beats";
import BeatDetails from "../pages/Beats/BeatDetails";
import ProducersPage from "../pages/Producers/ProducersPage";

// Auth Pages
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";

// Shared Pages
import ProfilePage from "../pages/profile/ProfilePage";

// Artist Pages
import ArtistDashboard from "../pages/artist/Dashboard";
import ArtistBeatsPage from "../pages/artist/BeatsPage";
import ArtistBeatDetailsPage from "../pages/artist/BeatDetailsPage";
import FavoritesPage from "../pages/artist/FavoritesPage";
import CartPage from "../pages/artist/CartPage";
import PaymentPage from "../pages/artist/PaymentPage";
import PurchasedBeatsPage from "../pages/artist/PurchasedBeatsPage";
import ArtistCustomOrdersPage from "../pages/artist/CustomOrdersPage";
import CreateCustomOrderPage from "../pages/artist/CreateCustomOrderPage";
import ArtistReviewsPage from "../pages/artist/ReviewsPage";

// Producer Pages
import ProducerDashboard from "../pages/Producers/Dashboard";
import ProducerBeatsPage from "../pages/Producers/BeatsPage";
import CreateBeatPage from "../pages/Producers/CreateBeatPage";
import EditBeatPage from "../pages/Producers/EditBeatPage";
import ProducerBeatDetailsPage from "../pages/Producers/BeatDetailsPage";
import ProducerCustomOrdersPage from "../pages/Producers/CustomOrdersPage";
import ProducerReviewsPage from "../pages/Producers/ReviewsPage";

// Admin Pages
import AdminDashboard from "../pages/admin/Dashboard";
import AdminUsers from "../pages/admin/Users";
import AdminBeats from "../pages/admin/Beats";
import AdminReports from "../pages/admin/Reports";

const router = createBrowserRouter([
  // Public Routes
  {
    path: "/",
    element: <MainLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "beats", element: <Beats /> },
      { path: "beats/:beatId", element: <BeatDetails /> },
      { path: "producers", element: <ProducersPage /> },
    ],
  },

  // Auth Routes
  { path: "/login", element: <Login /> },
  { path: "/register", element: <Register /> },

  // Artist Routes
  {
    element: <ProtectedRoute allowedRoles={["artist"]} />,
    children: [
      {
        path: "/artist",
        element: <ArtistLayout />,
        children: [
          { index: true, element: <Navigate to="dashboard" replace /> },
          { path: "dashboard", element: <ArtistDashboard /> },
          { path: "beats", element: <ArtistBeatsPage /> },
          { path: "beats/:beatId", element: <ArtistBeatDetailsPage /> },
          { path: "favorites", element: <FavoritesPage /> },
          { path: "cart", element: <CartPage /> },
          { path: "payment", element: <PaymentPage /> },
          { path: "purchases", element: <PurchasedBeatsPage /> },
          { path: "custom-orders", element: <ArtistCustomOrdersPage /> },
          { path: "custom-orders/create", element: <CreateCustomOrderPage /> },
          { path: "reviews", element: <ArtistReviewsPage /> },
          { path: "profile", element: <ProfilePage /> },
        ],
      },
    ],
  },

  // Producer Routes
  {
    element: <ProtectedRoute allowedRoles={["producer"]} />,
    children: [
      {
        path: "/producer",
        element: <ProducerLayout />,
        children: [
          { index: true, element: <Navigate to="dashboard" replace /> },
          { path: "dashboard", element: <ProducerDashboard /> },
          { path: "beats", element: <ProducerBeatsPage /> },
          { path: "beats/create", element: <CreateBeatPage /> },
          { path: "beats/:beatId/edit", element: <EditBeatPage /> },
          { path: "beats/:beatId", element: <ProducerBeatDetailsPage /> },
          { path: "custom-orders", element: <ProducerCustomOrdersPage /> },
          { path: "reviews", element: <ProducerReviewsPage /> },
          { path: "profile", element: <ProfilePage /> },
        ],
      },
    ],
  },

  // Admin Routes
  {
    element: <ProtectedRoute allowedRoles={["admin"]} />,
    children: [
      {
        path: "/admin",
        element: <AdminLayout />,
        children: [
          { index: true, element: <Navigate to="dashboard" replace /> },
          { path: "dashboard", element: <AdminDashboard /> },
          { path: "users", element: <AdminUsers /> },
          { path: "beats", element: <AdminBeats /> },
          { path: "reports", element: <AdminReports /> },
          { path: "profile", element: <ProfilePage /> },
        ],
      },
    ],
  },
]);

export default router;