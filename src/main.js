import { getImagesByQuery } from './js/pixabay-api';
import {
  createGallery,
  clearGallery,
  showLoader,
  hideLoader,
  showLoadMoreButton,
  hideLoadMoreButton,
  showEndMessage,
  smoothScroll,
} from './js/render-functions.js';

import iziToast from 'izitoast';
import 'izitoast/dist/css/iziToast.min.css';

const form = document.querySelector('.form');
const input = form.querySelector("input[name='search-text']");
const loadMoreBtn = document.querySelector('.load-more');

let currentQuery = '';
let currentPage = 1;
let totalHits = 0;

form.addEventListener('submit', async event => {
  event.preventDefault();

  const query = input.value.trim();

  if (!query) {
    iziToast.warning({
      title: 'Warning',
      message: 'Please enter a search term!',
      position: 'topRight',
    });
    return;
  }

  currentQuery = query;
  currentPage = 1;
  totalHits = 0;

  clearGallery();
  hideLoadMoreButton();
  showLoader();

  try {
    const data = await getImagesByQuery(currentQuery, currentPage);

    if (!data || typeof data !== 'object') {
      throw new Error('Invalid data structure from API');
    }

    totalHits = data.totalHits || 0;

    if (!Array.isArray(data.hits) || data.hits.length === 0) {
      iziToast.error({
        title: 'Error',
        message:
          'Sorry, there are no images matching your search query. Please try again!',
        position: 'topRight',
      });
      return;
    }

    createGallery(data.hits);

    // Додамо логування для дебагу
    console.log('Total hits:', totalHits);
    console.log('Should show load more:', currentPage * 15 < totalHits);

    if (currentPage * 15 >= totalHits) {
      if (currentPage > 1) {
        showEndMessage();
      }
    } else {
      showLoadMoreButton();
    }
  } catch (error) {
    console.error('Error in form submission:', error);
    if (!error.message.includes('no images')) {
      iziToast.error({
        title: 'Error',
        message: 'Something went wrong. Please try again later.',
        position: 'topRight',
      });
    }
  } finally {
    hideLoader();
    input.value = '';
  }
});

// ДОДАЙТЕ ЦЕЙ ОБРОБНИК ДЛЯ КНОПКИ
loadMoreBtn.addEventListener('click', async () => {
  currentPage += 1;
  hideLoadMoreButton();
  showLoader();

  try {
    const data = await getImagesByQuery(currentQuery, currentPage);

    if (!data || typeof data !== 'object') {
      throw new Error('Invalid data structure from API');
    }

    createGallery(data.hits);
    smoothScroll();

    // Перевірка чи досягли кінця колекції
    if (currentPage * 15 >= totalHits) {
      showEndMessage();
    } else {
      showLoadMoreButton();
    }
  } catch (error) {
    console.error('Error loading more images:', error);
    iziToast.error({
      title: 'Error',
      message: 'Failed to load more images. Please try again.',
      position: 'topRight',
    });
    showLoadMoreButton();
  } finally {
    hideLoader();
  }
});
