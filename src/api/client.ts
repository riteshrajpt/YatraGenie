import axios from 'axios';
import { toast } from 'react-toastify';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://yatragenieapi-ritesh.azurewebsites.net';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add a request interceptor to include the JWT token
apiClient.interceptors.request.use(
  (config) => {
    const token = window.yatraToken || localStorage.getItem('yatra_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

apiClient.interceptors.request.use(
  (response)=>{
    return response;
  },
  (error)=>{
    if(error.response.status==401){
     toast.info('Session expired. Please login again.')
    }
    return Promise.reject(error);
  }
);

export default apiClient;
