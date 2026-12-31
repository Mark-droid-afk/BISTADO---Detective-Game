// The opening screen (its markup is in index.html) stays until the pictures are ready.
// Only what the first screen shows; the other scenes load when they are needed.
const PICTURES = ['icon.svg', 'logo.svg', 'assets/silhouette.jpg'];
const wait = ms => new Promise(done => setTimeout(done, ms));
const fetchPicture = src => new Promise(done => {
  const image = new Image();
  image.onload = image.onerror = done;
  image.src = src;
});

export async function finishLoading() {
  const loader = document.getElementById('loader');
  if (!loader) return;
  // At least 1.8s so the quote can be read; never more than 6s on a slow connection.
  await Promise.all([wait(1800), Promise.race([Promise.all(PICTURES.map(fetchPicture)), wait(6000)])]);
  loader.classList.add('done');
  setTimeout(() => loader.remove(), 400);
}
