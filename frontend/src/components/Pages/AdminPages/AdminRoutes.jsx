import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";

const AdminRoutes = ({ children }) => {
    const { user } = useSelector(state => state.auth);
    return user?.role === "recruiter" ? children : <Navigate to="/" replace />;
};

export default AdminRoutes;
