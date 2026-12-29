import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'EIC: photograph credits',
  description: 'The photographers, licences and source pages of the photographs on the EIC website.',
  robots: { index: false, follow: true },
};

// From photos.mjs credits; every photograph is a CC0 stand-in until the client's own arrive.
const credits: [string, string][] = [
  ['Glass_building_(Unsplash).jpg', 'Verne Ho'],
  ['Angular_modern_architecture_(Unsplash).jpg', 'Mihail Ribkin'],
  ['Lone_office_worker_(Unsplash).jpg', 'Jadon Barnes'],
  ['Gray_skyscraper_facade_(Unsplash).jpg', 'Mike Wilson'],
  ['White_work_table_with_notes,_smartphone_and_laptop_(Unsplash).jpg', 'JESHOOTS.COM'],
  ['White_architecture_concept_(Unsplash).jpg', 'Tobias van Schneider'],
];

export default function Credits() {
  return (
    <main id="top">
      <section className="credits-list" id="credits" aria-labelledby="credits-h">
        <div className="wrap">
          <h1 id="credits-h">Photograph credits</h1>
          <ul>
            {credits.map(([file, name]) => (
              <li key={file}>
                <a href={`https://commons.wikimedia.org/wiki/File:${file}`}>{name}</a>,{' '}
                <a href="https://creativecommons.org/publicdomain/zero/1.0/deed.en">CC0</a>
              </li>
            ))}
          </ul>
          <p><a href="./">Back to the EIC homepage</a></p>
        </div>
      </section>
    </main>
  );
}
