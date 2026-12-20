import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./routes/ProtectedRoute";
import GuestRoute from "./routes/GuestRoute";
import AppLayout from "./components/AppLayout";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import DashboardPage from "./pages/DashboardPage";
import CreateClassPage from "./pages/CreateClassPage";
import JoinClassPage from "./pages/JoinClassPage";
import ClassDetailPage from "./pages/ClassDetailPage";
import EditClassPage from "./pages/EditClassPage";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
        
          <Route element={<GuestRoute />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>

        
          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route index element={<DashboardPage />} />
              <Route path="classes/new" element={<CreateClassPage />} />
              <Route path="classes/join" element={<JoinClassPage />} />
              <Route path="classes/:id" element={<ClassDetailPage />} />
              <Route path="classes/:id/edit" element={<EditClassPage />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
