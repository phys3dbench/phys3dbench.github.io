// Shared public author record. Keep the static citation metadata in all three
// HTML entry points and publication.bib synchronized when authorship changes.
window.PHYS3DBENCH_PUBLICATION = {
  "title": "Phys3DBench: Benchmarking and Generating Physically Interactive 3D Worlds for Embodied AI at Home",
  "url": "https://phys3dbench.github.io/",
  "institutions": [
    "City University of Hong Kong",
    "PhysVerse.ai",
    "Shandong University",
    "tsingtec",
    "Tsinghua University"
  ],
  "authors": [
    {
      "name": "Wenpeng Xing",
      "institutions": [
        1
      ]
    },
    {
      "name": "Tong Ge",
      "institutions": [
        2
      ]
    },
    {
      "name": "Junlin Wang",
      "institutions": [
        2
      ]
    },
    {
      "name": "Wenyu Chen",
      "institutions": [
        1
      ]
    },
    {
      "name": "Manyi Li",
      "institutions": [
        3
      ]
    },
    {
      "name": "Yugeng Zhang",
      "institutions": [
        4,
        5
      ]
    },
    {
      "name": "Zhen Yu",
      "institutions": [
        4
      ]
    },
    {
      "name": "Yuhong Zhang",
      "institutions": [
        4,
        5
      ]
    },
    {
      "name": "Chao Wang",
      "institutions": [
        2
      ]
    },
    {
      "name": "Changhe Tu",
      "institutions": [
        3
      ]
    },
    {
      "name": "Siyang Gao",
      "institutions": [
        1
      ]
    }
  ]
};

window.mountPaperAuthors = function (text) {
  const partners = document.getElementById('partners');
  if (!partners) return;
  document.getElementById('paper-authors')?.remove();
  const record = window.PHYS3DBENCH_PUBLICATION;
  const section = document.createElement('section');
  section.id = 'paper-authors';
  section.className = 'paper-authors wrap';
  section.setAttribute('aria-labelledby', 'paper-authors-title');
  const header = document.createElement('div');
  header.className = 'paper-authors-heading';
  const heading = document.createElement('h2');
  heading.id = 'paper-authors-title';
  heading.textContent = text('作者与单位', 'Authors and affiliations');
  const citation = document.createElement('a');
  citation.href = 'publication.bib';
  citation.download = 'Phys3DBench.bib';
  citation.textContent = 'BibTeX';
  citation.setAttribute('aria-label', text('下载论文 BibTeX 引用', 'Download paper BibTeX citation'));
  header.append(heading, citation);
  const names = document.createElement('ol');
  names.className = 'paper-author-list';
  names.lang = 'en';
  for (const author of record.authors) {
    const item = document.createElement('li');
    const name = document.createElement('span');
    name.textContent = author.name;
    const numbers = document.createElement('sup');
    numbers.textContent = author.institutions.join(',');
    item.append(name, numbers);
    names.append(item);
  }
  const institutions = document.createElement('ol');
  institutions.className = 'paper-affiliations';
  institutions.lang = 'en';
  record.institutions.forEach((institution, index) => {
    const item = document.createElement('li');
    const number = document.createElement('sup');
    number.textContent = String(index + 1);
    item.append(number, document.createTextNode(institution));
    institutions.append(item);
  });
  section.append(header, names, institutions);
  partners.before(section);
};

// Original institution marks; the existing first row stays unchanged.
window.mountPaperInstitutionMarks = function (text) {
  const partners = document.getElementById('partners');
  if (!partners) return;
  partners.querySelector('.institution-additions')?.remove();
  const row = document.createElement('div');
  row.className = 'institution-additions';
  const tsingtec = document.createElement('div');
  tsingtec.className = 'institution-mark institution-tsingtec';
  const companyLogo = document.createElement('img');
  Object.assign(companyLogo, {
    src: 'assets/logos/tsingtec.svg', width: 192, height: 40,
    loading: 'lazy', alt: 'tsingtec'
  });
  tsingtec.append(companyLogo);
  const tsinghua = document.createElement('div');
  tsinghua.className = 'institution-mark institution-tsinghua';
  const universityLogo = document.createElement('img');
  Object.assign(universityLogo, {
    src: 'assets/logos/tsinghua.svg', width: 284, height: 284,
    loading: 'lazy', alt: text('清华大学校徽', 'Tsinghua University seal')
  });
  const name = document.createElement('span');
  name.lang = 'en';
  name.textContent = 'Tsinghua University';
  tsinghua.append(universityLogo, name);
  row.append(tsingtec, tsinghua);
  partners.append(row);
};
