// Frontend API client helper module for Swift Shoppy

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

async function handleResponse(response) {
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Something went wrong. Please try again.');
  }
  return data;
}

export const api = {
  // Fetch entire catalog products from API
  async getProducts() {
    try {
      const response = await fetch(`${API_BASE_URL}/api/products`);
      return await handleResponse(response);
    } catch (error) {
      console.error('API Error (getProducts):', error);
      throw error;
    }
  },

  // Authenticate user login credentials
  async login(email, password) {
    const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email, password })
    });
    return await handleResponse(response);
  },

  // Register a new user profile
  async register(name, email, password) {
    const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ name, email, password })
    });
    return await handleResponse(response);
  },

  // Submit completed transaction orders
  async createOrder(orderData) {
    const response = await fetch(`${API_BASE_URL}/api/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(orderData)
    });
    return await handleResponse(response);
  },

  // Fetch orders history matching user email
  async getOrders(email) {
    const response = await fetch(`${API_BASE_URL}/api/orders/${encodeURIComponent(email)}`);
    return await handleResponse(response);
  }
};
