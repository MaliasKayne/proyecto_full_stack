import apiClient from "../api/apiClient";

//Login
export const login = async(credentials) => {
    const formData = new URLSearchParams();
    formData.append("username", credentials.username);
    formData.append("password", credentials.password);

    const response = await apiClient.post("/auth/login", formData, {
        headers: {"Content-Type": "application/x-www-urlencoded"},
    });

    const { access_token, refresh_token, token_type } = response.data
    localStorage.setItem("token", access_token);
    localStorage.setItem("refresh_token", refresh_token);
    localStorage.setItem("token_type", token_type);

    return response.data
}