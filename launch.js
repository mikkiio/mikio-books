// Set a book's approved PDF path and/or verified Gumroad URL for launch.
const editions = {
  days: {pdf: '', support: ''},
  man: {pdf: '', support: ''},
  poet: {pdf: '', support: ''}
};
for (const card of document.querySelectorAll('[data-book]')) {
  const edition = editions[card.dataset.book];
  const actions = card.querySelector('.actions');
  if (!edition?.pdf) continue;
  const download = document.createElement('a');
  download.className = 'dl';
  download.href = edition.pdf;
  download.setAttribute('download', '');
  download.textContent = 'Download free PDF';
  actions.replaceChildren(download);
  if (edition.support) {
    const link = document.createElement('a');
    link.href = edition.support;
    link.textContent = 'Support this book';
    actions.append(link);
  }
}
if (Object.values(editions).some(edition => edition.pdf)) document.querySelector('.section-head span').textContent = 'Free PDF editions';
