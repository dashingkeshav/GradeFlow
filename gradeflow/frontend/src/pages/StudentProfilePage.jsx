import { useParams, Navigate } from "react-router-dom";
import { StudentProfile } from "../components/StudentProfile.jsx";

export default function StudentProfilePage() {
  const { studentId } = useParams();
  if (!studentId) {
    return <Navigate to="/gradebook" replace />;
  }
  return <StudentProfile studentId={studentId} />;
}
