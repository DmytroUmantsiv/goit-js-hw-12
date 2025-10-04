import axios from 'axios';
const API_KEY = '42527564-74a028b633bc3aa43e87a48a1';
const BASE_URL = 'https://pixabay.com/api/';

export async function getImagesByQuery(query, page = 1) {
  try {
    const params = {
      key: API_KEY,
      q: query,
      image_type: 'photo',
      orientation: 'horizontal',
      safesearch: true,
      page: page,
      per_page: 15,
    };

    const response = await axios.get(BASE_URL, { params });

    return response.data;
  } catch (error) {
    console.error('Error fetching images:', error);

    if (error.response) {
      throw new Error(`HTTP error! status: ${error.response.status}`);
    } else if (error.request) {
      throw new Error('Network error: No response received from server');
    } else {
      throw new Error('Error: ' + error.message);
    }
  }
}
