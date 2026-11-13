import axios from 'axios';

const base = import.meta.env.VITE_BACKEND_URL;

const apiClient = axios.create({
    baseURL: base,
    headers:{
        'Content-Type': 'application/json'
    }
})

export default apiClient;