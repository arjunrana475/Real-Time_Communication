import { useAuthStore } from "../stores/auth.store";

function Home() {

    const user = useAuthStore(state => state.user);

    return (
        <div className="min-h-screen bg-[#0b141a] text-white flex items-center justify-center">
            <h1 className="text-3xl">
                Welcome, {user?.name}
            </h1>
        </div>
    );
}

export default Home;