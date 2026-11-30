import { lazy } from "react";
import { Route, Routes } from "react-router";
import RootLayout from "./components/layout/RootLayout.jsx";
import { GuestOnlyRoute, ProtectedRoute } from "./components/layout/ProtectedRoute.jsx";
import Home from "./pages/Home.jsx";
import CampaignsList from "./pages/CampaignsList.jsx";
import NotFound from "./pages/NotFound.jsx";

// code splitting: every other page is a separate chunk loaded on first visit
const About = lazy(() => import("./pages/About.jsx"));
const Login = lazy(() => import("./pages/Login.jsx"));
const Signup = lazy(() => import("./pages/Signup.jsx"));
const CampaignDetails = lazy(() => import("./pages/CampaignDetails.jsx"));
const Dashboard = lazy(() => import("./pages/Dashboard.jsx"));
const Applications = lazy(() => import("./pages/Applications.jsx"));
const Contracts = lazy(() => import("./pages/Contracts.jsx"));
const ContractDetails = lazy(() => import("./pages/ContractDetails.jsx"));
const MyCampaigns = lazy(() => import("./pages/MyCampaigns.jsx"));
const CampaignEditor = lazy(() => import("./pages/CampaignEditor.jsx"));
const Profile = lazy(() => import("./pages/Profile.jsx"));
const Saved = lazy(() => import("./pages/Saved.jsx"));
const Offline = lazy(() => import("./pages/Offline.jsx"));

export default function App() {
  return (
    <Routes>
      <Route element={<RootLayout />}>
        <Route index element={<Home />} />
        <Route path="about" element={<About />} />
        <Route path="offline" element={<Offline />} />
        <Route path="saved" element={<Saved />} />

        <Route path="campaigns">
          <Route index element={<CampaignsList />} />
          <Route path=":id" element={<CampaignDetails />} />
        </Route>

        <Route element={<GuestOnlyRoute />}>
          <Route path="login" element={<Login />} />
          <Route path="signup" element={<Signup />} />
        </Route>

        {/* logged-in users */}
        <Route element={<ProtectedRoute />}>
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="profile" element={<Profile />} />
          <Route path="applications" element={<Applications />} />
          <Route path="contracts">
            <Route index element={<Contracts />} />
            <Route path=":id" element={<ContractDetails />} />
          </Route>
        </Route>

        {/* business only */}
        <Route path="my-campaigns" element={<ProtectedRoute role="business" />}>
          <Route index element={<MyCampaigns />} />
          <Route path="new" element={<CampaignEditor />} />
          <Route path=":id/edit" element={<CampaignEditor />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
