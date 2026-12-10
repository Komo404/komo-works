export const IMAGES_BASE_URL = "https://images.migueloliv-dev.workers.dev/komo-works/";

document.querySelectorAll("img[data-image]").forEach(img => {
    img.src = IMAGES_BASE_URL + img.dataset.image;
});