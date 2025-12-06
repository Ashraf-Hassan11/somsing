import React from 'react';
import { useParams } from 'react-router-dom';

function slugify(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}
function getImageUrls(name, type) {
  const slug = slugify(name);
  if (type === 'video') {
    return [
      `/resources/images/${slug}_video.jpg`,
      `/resources/images/${slug}_video.png`,
    ];
  } else {
    return [
      `/resources/images/${slug}_hand.jpg`,
      `/resources/images/${slug}_hand.png`,
    ];
  }
}
function useImageWithFallback(name, type) {
  const [imgSrc, setImgSrc] = React.useState(name ? getImageUrls(name, type)[0] : null);
  const [triedPng, setTriedPng] = React.useState(false);
  React.useEffect(() => {
    setImgSrc(name ? getImageUrls(name, type)[0] : null);
    setTriedPng(false);
  }, [name, type]);
  const handleError = () => {
    if (!triedPng && name) {
      setImgSrc(getImageUrls(name, type)[1]);
      setTriedPng(true);
    } else {
      setImgSrc(null);
    }
  };
  return [imgSrc, handleError];
}

const AlphabetPage = () => {
  const { letter } = useParams();
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  const [videoImgSrc, handleVideoImgError] = useImageWithFallback(letter, 'video');
  const [handImgSrc, handleHandImgError] = useImageWithFallback(letter, 'hand');

  return (
    <main className="bg-stone-50 min-h-screen">
      <div className="container mx-auto px-6 py-12">
        <div className="flex flex-col md:flex-row gap-8">
          {/* Left Column: Letter List */}
          <aside className="w-full md:w-48">
            <div className="bg-white p-6 rounded-2xl shadow-lg border border-stone-200 sticky top-28">
              <h2 className="font-bold text-2xl text-stone-800 mb-4">Alphabet</h2>
              <nav className="flex flex-row md:flex-col flex-wrap md:flex-nowrap gap-2 max-h-[60vh] overflow-y-auto pr-1">
                {alphabet.map(l => (
                  <a 
                    href={`/alphabet/${l.toLowerCase()}`}
                    key={l}
                    className={`w-full text-left p-3 rounded-lg font-bold text-lg transition-colors ${letter === l.toLowerCase() ? 'bg-teal-500 text-white' : 'text-stone-600 hover:bg-stone-100'}`}>
                    {l}
                  </a>
                ))}
              </nav>
            </div>
          </aside>

          {/* Right Column: Detail View */}
          <section className="flex-1">
            <div className="bg-white p-8 rounded-2xl shadow-lg border border-stone-200">
              <h1 className="text-8xl font-extrabold text-stone-800 mb-6">{letter.toUpperCase()}</h1>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                {/* Video */}
                <div>
                  <h3 className="font-semibold text-stone-600 mb-2">Video Demonstration</h3>
                  <div className="aspect-video bg-stone-200 rounded-xl overflow-hidden">
                    {videoImgSrc ? (
                      <img src={videoImgSrc} alt={`Video demonstration of letter ${letter.toUpperCase()}`} className="w-full h-full object-cover" onError={handleVideoImgError} />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-stone-200 rounded-xl">
                        <span className="text-stone-600 text-lg font-medium">No image</span>
                      </div>
                    )}
                  </div>
                </div>
                {/* Handshape Image */}
                <div>
                  <h3 className="font-semibold text-stone-600 mb-2">Handshape</h3>
                  <div className="aspect-video bg-stone-100 rounded-xl overflow-hidden">
                    {handImgSrc ? (
                      <img src={handImgSrc} alt={`Handshape image for letter ${letter.toUpperCase()}`} className="w-full h-full object-cover" onError={handleHandImgError} />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-stone-100 rounded-xl">
                        <span className="text-stone-600 text-lg font-medium">No image</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
};

export default AlphabetPage;