import { useAuthStore } from '../stores/auth.store'
import { Navigate, Outlet } from "react-router-dom";

const ProfileRoute = () => {
    const user = useAuthStore(state => state.user);
    if (user.isProfileComplete) return <Outlet/>
    return <Navigate to="/onboarding" replace />
}

export default ProfileRoute
