import axios from 'axios';

const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

/**
 * Send an image file to the backend for waste classification.
 * @param {File} file - The image file to classify
 * @returns {Promise<Object>} - { waste_type, confidence, recyclers }
 */
export async function classifyWaste(file) {
  const formData = new FormData();
  formData.append('file', file);

  const response = await axios.post(`${BASE_URL}/classify`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 30000,
  });

  return response.data;
}

/**
 * Health check to verify backend is running.
 */
export async function healthCheck() {
  const response = await axios.get(`${BASE_URL}/health`);
  return response.data;
}
