import { Navigate, Outlet } from "react-router-dom";
import { useAuthStore } from "../stores/auth.store";

const PublicRoute = () => {
    const isAuthenticated = useAuthStore(state => state.isAuthenticated);
    const user = useAuthStore(state => state.user);

    if (isAuthenticated) {
        if (user.isProfileComplete) return <Navigate to="/home" replace />
        return <Navigate to="/onboarding" replace />
    }
    return <Outlet />
}

export default PublicRoute
