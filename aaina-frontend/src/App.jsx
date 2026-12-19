// import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
// import { AuthProvider } from "./context/AuthContext";
// import ProtectedRoute from "./components/ProtectedRoute";
// import AuthPage from "./pages/AuthPage";
// import DashboardPage from "./pages/DashboardPage";
// import ScannerPage from "./pages/ScannerPage";
// import MoodJournalPage from "./pages/MoodJournalPage";
// import PermissionsPage from "./pages/PermissionsPage";

// export default function App() {
//   return (
//     <AuthProvider>
//       <BrowserRouter>
//         <Routes>
//           <Route path="/auth" element={<AuthPage />} />
//           <Route
//             path="/"
//             element={
//               <ProtectedRoute>
//                 <DashboardPage />
//               </ProtectedRoute>
//             }
//           />
//           <Route
//             path="/scanner"
//             element={
//               <ProtectedRoute>
//                 <ScannerPage />
//               </ProtectedRoute>
//             }
//           />
//           <Route
//             path="/journal"
//             element={
//               <ProtectedRoute>
//                 <MoodJournalPage />
//               </ProtectedRoute>
//             }
//           />
//           <Route
//             path="/permissions"
//             element={
//               <ProtectedRoute>
//                 <PermissionsPage />
//               </ProtectedRoute>
//             }
//           />
//           <Route path="*" element={<Navigate to="/" replace />} />
//         </Routes>
//       </BrowserRouter>
//     </AuthProvider>
//   );
// }
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
// import ProtectedRoute from "./components/ProtectedRoute"; // Abhi ke liye comment out
import AuthPage from "./pages/AuthPage";
import DashboardPage from "./pages/DashboardPage";
import ScannerPage from "./pages/ScannerPage";
import MoodJournalPage from "./pages/MoodJournalPage";
import PermissionsPage from "./pages/PermissionsPage";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/auth" element={<AuthPage />} />
          
          {/* Abhi bina login/DB ke sab pages direct open honge */}
          <Route path="/" element={<DashboardPage />} />
          <Route path="/scanner" element={<ScannerPage />} />
          <Route path="/journal" element={<MoodJournalPage />} />
          <Route path="/permissions" element={<PermissionsPage />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}