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
  tsinghua.append(universityLogo);
  row.append(tsingtec, tsinghua);
  partners.append(row);
};
