import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'EIC: photograph credits',
  description: 'The photographers, licences and source pages of the photographs on the EIC website.',
  robots: { index: false, follow: true },
};

// From photos.mjs credits; every photograph is a CC0 stand-in until the client's own arrive.
const credits: [string, string][] = [
  ['Glass_building_(Unsplash).jpg', 'Verne Ho'],
  ['Taking_notes_with_a_pencil_(Unsplash).jpg', 'Thought Catalog'],
  ['White_work_table_with_notes,_smartphone_and_laptop_(Unsplash).jpg', 'JESHOOTS.COM'],
  ['Businessman_working_and_writing_notes_in_office_(Unsplash).jpg', 'JESHOOTS.COM'],
  ['Ruler_and_laptop_on_a_desk_(Unsplash).jpg', 'Oli Dale'],
  ['Typing_on_a_laptop_(Unsplash).jpg', 'Simon Hattinga Verschure'],
  ['Desktop_with_laptop_and_calculator_(Unsplash).jpg', 'Unknown author'],
  ['Gray_skyscraper_facade_(Unsplash).jpg', 'Mike Wilson'],
  ['Angular_modern_architecture_(Unsplash).jpg', 'Mihail Ribkin'],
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
