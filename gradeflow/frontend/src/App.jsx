import { Routes, Route } from "react-router-dom";
import { Layout } from "./components/Layout.jsx";
import Login from "./pages/Login.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import GradeBook from "./pages/GradeBook.jsx";
import Analytics from "./pages/Analytics.jsx";
import Settings from "./pages/Settings.jsx";
import StudentProfilePage from "./pages/StudentProfilePage.jsx";
import ParentPortal from "./pages/ParentPortal.jsx";
import PlaceholderPage from "./pages/PlaceholderPage.jsx";
import AIInsights from "./pages/AIInsights.jsx";
import Library from "./pages/Library.jsx";
import Wellness from "./pages/Wellness.jsx";
import Students from "./pages/Students.jsx";
import Achievements from "./pages/Achievements.jsx";
import Messages from "./pages/Messages.jsx";
import Calendar from "./pages/Calendar.jsx";
import Classes from "./pages/Classes.jsx";
import Reports from "./pages/Reports.jsx";
import Assignments from "./pages/Assignments.jsx";
import StudentPortal from "./pages/StudentPortal.jsx";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<Layout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/classes" element={<Classes />} />
        <Route path="/students" element={<Students />} />
        <Route path="/gradebook" element={<GradeBook />} />
        <Route path="/assignments" element={<Assignments />} />
        <Route path="/ai-insights" element={<AIInsights />} />
        <Route path="/achievements" element={<Achievements />} />
        <Route path="/messages" element={<Messages />} />
        <Route path="/calendar" element={<Calendar />} />
        <Route path="/wellness" element={<Wellness />} />
        <Route path="/library" element={<Library />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/students/:studentId" element={<StudentProfilePage />} />
        <Route path="/parent" element={<ParentPortal />} />
        <Route path="/student-portal" element={<StudentPortal />} />
      </Route>
    </Routes>
  );
}
