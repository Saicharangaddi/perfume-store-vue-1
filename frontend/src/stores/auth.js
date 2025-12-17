import { defineStore } from "pinia";
import { ref, computed } from "vue";
import axios from "axios";
import { useCartStore } from "./useCartStores";

export const useAuthStore = defineStore(
  "auth",
  () => {
    // =====================
    // STATE
    // =====================
    const user = ref(null);
    const admin = ref(null);

    const userAccessToken = ref(null);
    const userRefreshToken = ref(null);

    const adminAccessToken = ref(null);
    const adminRefreshToken = ref(null);

    const cart = useCartStore();

    // =====================
    // GETTERS
    // =====================
    const isUserAuthenticated = computed(
      () => !!user.value && !!userAccessToken.value
    );
    const isAdminAuthenticated = computed(
      () => !!admin.value && !!adminAccessToken.value
    );

    // =====================
    // USER LOGIN
    // =====================
    async function loginUser(username, password) {
      try {
        const response = await axios.post(
          `${import.meta.env.VITE_API_URL}/api/accounts/login/`,
          { username, password }
        );

        if (response.data.success) {
          user.value = response.data.username;
          userAccessToken.value = response.data.access;
          userRefreshToken.value = response.data.refresh;

          axios.defaults.headers.common[
            "Authorization"
          ] = `Bearer ${response.data.access}`;

          startUserTokenTimer(response.data.access);

          return { success: true };
        }

        return { success: false };
      } catch (error) {
        console.error("User login failed:", error);
        return { success: false };
      }
    }

    // =====================
    // ADMIN LOGIN
    // =====================
    async function loginAdmin(username, password) {
      try {
        const response = await axios.post(
          `${import.meta.env.VITE_API_URL}/api/accounts/admin/login/`,
          { username, password }
        );

        if (response.data.success) {
          admin.value = username;
          adminAccessToken.value = response.data.access;
          adminRefreshToken.value = response.data.refresh;

          axios.defaults.headers.common[
            "Authorization"
          ] = `Bearer ${response.data.access}`;

          startAdminTokenTimer(response.data.access);

          return { success: true };
        }

        return { success: false };
      } catch (error) {
        console.error("Admin login failed:", error);
        return { success: false };
      }
    }

    // =====================
    // AUTO LOGOUT (TOKEN EXPIRY)
    // =====================
    function startUserTokenTimer(token) {
      const payload = JSON.parse(atob(token.split(".")[1]));
      const expiresAt = payload.exp * 1000;
      const timeout = expiresAt - Date.now();

      if (timeout > 0) {
        setTimeout(() => {
          logoutUser();
        }, timeout);
      }
    }

    function startAdminTokenTimer(token) {
      const payload = JSON.parse(atob(token.split(".")[1]));
      const expiresAt = payload.exp * 1000;
      const timeout = expiresAt - Date.now();

      if (timeout > 0) {
        setTimeout(() => {
          logoutAdmin();
        }, timeout);
      }
    }

    // =====================
    // LOGOUT
    // =====================
    function logoutUser() {
      user.value = null;
      userAccessToken.value = null;
      userRefreshToken.value = null;

      delete axios.defaults.headers.common["Authorization"];
      cart.clearCart();
    }

    function logoutAdmin() {
      admin.value = null;
      adminAccessToken.value = null;
      adminRefreshToken.value = null;

      delete axios.defaults.headers.common["Authorization"];
    }

    return {
      // state
      user,
      admin,
      userAccessToken,
      adminAccessToken,

      // getters
      isUserAuthenticated,
      isAdminAuthenticated,

      // actions
      loginUser,
      loginAdmin,
      logoutUser,
      logoutAdmin,
    };
  },
  {
    persist: {
      strategies: [
        {
          key: "auth",
          storage: localStorage,
        },
      ],
    },
  }
);
