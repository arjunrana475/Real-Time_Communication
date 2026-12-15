import { useAuthStore } from "../stores/auth.store";
import { getMe } from "../api/user.api";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";


function Home() {
    const user = useAuthStore(state => state.user);
    const navigate = useNavigate();

    const handleGetProfile = async () => {
        try {
            const response = await getMe();
            console.log(response);
            toast.success("Profile fetched successfully");
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Failed to fetch profile"
            );
        }
    };

    return (
        <div className="min-h-screen bg-[#0b141a] text-white flex flex-col items-center justify-center gap-5">

            <h1 className="text-3xl">
                Welcome, {user?.name}
            </h1>

            <button
                onClick={handleGetProfile}
                className="bg-[#00a884] px-6 py-3 rounded-lg"
            >
                Fetch My Profile
            </button>

            <button onClick={() => navigate("/profile")} className="bg-[#00a884] px-6 py-3 rounded-lg">
                My Profile
            </button>

          
           

        </div>
    );
}

export default Home;