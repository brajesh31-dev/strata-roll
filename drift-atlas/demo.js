import './index.js';
document.documentElement.classList.toggle('embed',new URLSearchParams(location.search).has('embed'));
