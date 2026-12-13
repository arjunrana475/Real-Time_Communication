import { create } from "zustand";

export const useAuthStore = create((set) => ({

    // State
    user: null,
    accessToken: null,
    isAuthenticated: false,
    isInitializing: true,

    // Actions
    setAuth: (user, accessToken) => set({//Successful OTP verification or session restoration
        user,
        accessToken,
        isAuthenticated: true
    }),

    setAccessToken: (accessToken) => set({//Automatic token refresh
        accessToken
    }),

    setUser: (user) => set({ // Profile update or onboarding
        user
    }),

    setInitializing: (isInitializing) => set({//Session initialization
        isInitializing
    }),

    clearAuth: () => set({//Logout or invalid refresh session
        user: null,
        accessToken: null,
        isAuthenticated: false,
        isInitializing: false
    })

}));