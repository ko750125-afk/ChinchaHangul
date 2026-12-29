// Decimal bytes. Keep the first offline install small even as lessons are added.
const movie=/\.(mp4|m4v|mov|avi|mkv|webm|gif|ogv|m3u8|ts)$/i
const guides=/^\/guides\//
const wordArt=/^\/art\/words\/.*\.webp$/
const typefaces=/\/noto-sans-(jp|kr)-.*\.woff2$/i

// Let the browser handle range requests for streamed drama episodes.
export function streamedEpisode(path){
  return /^\/(?:ani-drama\/(?:episode-0[12]|hana-ep\d{2}\/video)|kdrama\/ep\d{2}\/video)\.mp4$/.test(path)
}

export function installAsset(path,demos){
  if (/^\/(?:ani-drama|kdrama|audio|nb|art\/pronunciation)\//.test(path) || path==='/concept-preview.html') return false
  if (guides.test(path) || wordArt.test(path) || typefaces.test(path))return false
  return !path.startsWith('/voice/') || demos.includes(path)
}

export function checkAsset(path,bytes){
  if(movie.test(path))throw Error('Keep preview videos in output/, outside the app: '+path)
  if(guides.test(path) && (!path.endsWith('.mp3') || bytes>800_000)){
    throw Error('Use a mono MP3 under 800 KB per lesson clip. Split longer lessons by chapter: '+path)
  }
}

export function checkInstall(bytes){
  if(bytes>3_500_000)throw Error('Initial offline files exceed 3.5 MB. Load optional content on demand.')
}
