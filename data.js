const regions = {
  ru: { name: 'Россия', flag: '🇷🇺', langs: ['Русский'], base: 240000, source: 'https://studyinrussia.ru/ru/university' },
  kz: { name: 'Казахстан', flag: '🇰🇿', langs: ['Русский', 'Английский', 'Казахский'], base: 190000, source: 'https://studyinkz.kz/' },
  de: { name: 'Германия', flag: '🇩🇪', langs: ['Немецкий', 'Английский'], base: 180000, source: 'https://www.hochschulkompass.de/hochschulen.html' },
  it: { name: 'Италия', flag: '🇮🇹', langs: ['Итальянский', 'Английский'], base: 220000, source: 'https://www.universitaly.it/it/cerca-istituzioni' },
  nl: { name: 'Нидерланды', flag: '🇳🇱', langs: ['Английский', 'Нидерландский'], base: 880000, source: 'https://www.studynl.nl/universities' },
  fi: { name: 'Финляндия', flag: '🇫🇮', langs: ['Английский', 'Финский'], base: 600000, source: 'https://www.studyinfinland.fi/universities' },
  kr: { name: 'Южная Корея', flag: '🇰🇷', langs: ['Корейский', 'Английский'], base: 340000, source: 'https://studykorea.go.kr/en/plan/certifiedUniversity.do' },
  jp: { name: 'Япония', flag: '🇯🇵', langs: ['Японский', 'Английский'], base: 360000, source: 'https://www.studyinjapan.go.jp/en/search-for-schools/school_search.php?lang=en' },
};

const tracks = {
  I: { name: 'ИТ и анализ данных', icon: '⌘', tone: 'lavender' },
  E: { name: 'Инженерия', icon: '⚙', tone: 'mint' },
  B: { name: 'Экономика и бизнес', icon: '↗', tone: 'peach' },
  D: { name: 'Дизайн и архитектура', icon: '◇', tone: 'pink' },
  S: { name: 'Естественные науки', icon: '✳', tone: 'mint' },
  H: { name: 'Гуманитарные науки', icon: '✎', tone: 'peach' },
};

const universityRows = {
  ru: [
    ['МГУ им. М. В. Ломоносова', 'Москва', 'msu.ru', 'ISHB'],
    ['Университет ИТМО', 'Санкт-Петербург', 'itmo.ru', 'IES'],
    ['НИУ ВШЭ', 'Москва', 'hse.ru', 'IBDH'],
    ['Санкт-Петербургский государственный университет', 'Санкт-Петербург', 'spbu.ru', 'ISHB'],
    ['МГТУ им. Н. Э. Баумана', 'Москва', 'bmstu.ru', 'EID'],
    ['Московский физико-технический институт', 'Долгопрудный', 'mipt.ru', 'SIE'],
    ['НИЯУ МИФИ', 'Москва', 'mephi.ru', 'ESI'],
    ['РУДН им. Патриса Лумумбы', 'Москва', 'rudn.ru', 'HBS'],
    ['Казанский федеральный университет', 'Казань', 'kpfu.ru', 'ISBH'],
    ['Уральский федеральный университет', 'Екатеринбург', 'urfu.ru', 'EIB'],
    ['Новосибирский государственный университет', 'Новосибирск', 'nsu.ru', 'SIB'],
    ['Томский государственный университет', 'Томск', 'tsu.ru', 'SHI'],
    ['Томский политехнический университет', 'Томск', 'tpu.ru', 'EIS'],
    ['Дальневосточный федеральный университет', 'Владивосток', 'dvfu.ru', 'EHB'],
    ['СПбПУ Петра Великого', 'Санкт-Петербург', 'spbstu.ru', 'EIB'],
    ['РЭУ им. Г. В. Плеханова', 'Москва', 'rea.ru', 'BI'],
  ],
  kz: [
    ['Nazarbayev University', 'Астана', 'nu.edu.kz', 'EIS'],
    ['КазНУ им. аль-Фараби', 'Алматы', 'kaznu.kz', 'SIH'],
    ['Satbayev University', 'Алматы', 'satbayev.university', 'EID'],
    ['Казахстанско-Британский технический университет', 'Алматы', 'kbtu.edu.kz', 'IEB'],
    ['ЕНУ им. Л. Н. Гумилёва', 'Астана', 'enu.kz', 'HID'],
    ['KIMEP University', 'Алматы', 'kimep.kz', 'BHI'],
    ['SDU University', 'Каскелен', 'sdu.edu.kz', 'IBH'],
    ['Университет Нархоз', 'Алматы', 'narxoz.edu.kz', 'BHI'],
  ],
  de: [
    ['Technical University of Munich', 'Мюнхен', 'tum.de', 'EIB'],
    ['RWTH Aachen University', 'Ахен', 'rwth-aachen.de', 'EIS'],
    ['Karlsruhe Institute of Technology', 'Карлсруэ', 'kit.edu', 'EIS'],
    ['Technische Universität Berlin', 'Берлин', 'tu.berlin', 'EID'],
    ['Heidelberg University', 'Гейдельберг', 'uni-heidelberg.de', 'SHI'],
    ['University of Hamburg', 'Гамбург', 'uni-hamburg.de', 'SHB'],
    ['LMU Munich', 'Мюнхен', 'lmu.de', 'HSB'],
    ['University of Stuttgart', 'Штутгарт', 'uni-stuttgart.de', 'EDI'],
  ],
  it: [
    ['University of Bologna', 'Болонья', 'unibo.it', 'BHSI'],
    ['Politecnico di Milano', 'Милан', 'polimi.it', 'EDI'],
    ['Sapienza University of Rome', 'Рим', 'uniroma1.it', 'HSID'],
    ['University of Padua', 'Падуя', 'unipd.it', 'SIB'],
    ['University of Turin', 'Турин', 'unito.it', 'BHS'],
    ['University of Pisa', 'Пиза', 'unipi.it', 'SIE'],
    ['University of Trento', 'Тренто', 'unitn.it', 'IHBE'],
    ['Bocconi University', 'Милан', 'unibocconi.it', 'BI'],
  ],
  nl: [
    ['TU Delft', 'Делфт', 'tudelft.nl', 'EDI'],
    ['University of Amsterdam', 'Амстердам', 'uva.nl', 'HIB'],
    ['Eindhoven University of Technology', 'Эйндховен', 'tue.nl', 'EID'],
    ['University of Groningen', 'Гронинген', 'rug.nl', 'SBH'],
    ['Utrecht University', 'Утрехт', 'uu.nl', 'HSI'],
    ['Leiden University', 'Лейден', 'universiteitleiden.nl', 'HSI'],
    ['University of Twente', 'Энсхеде', 'utwente.nl', 'EID'],
    ['Wageningen University & Research', 'Вагенинген', 'wur.nl', 'SEB'],
  ],
  fi: [
    ['Aalto University', 'Эспоо', 'aalto.fi', 'DEIB'],
    ['University of Helsinki', 'Хельсинки', 'helsinki.fi', 'SHI'],
    ['Tampere University', 'Тампере', 'tuni.fi', 'EIH'],
    ['University of Oulu', 'Оулу', 'oulu.fi', 'IES'],
    ['University of Turku', 'Турку', 'utu.fi', 'HSB'],
    ['LUT University', 'Лаппеэнранта', 'lut.fi', 'EBI'],
    ['University of Eastern Finland', 'Йоэнсуу / Куопио', 'uef.fi', 'SHI'],
    ['University of Jyväskylä', 'Ювяскюля', 'jyu.fi', 'HSI'],
  ],
  kr: [
    ['Seoul National University', 'Сеул', 'snu.ac.kr', 'EISH'],
    ['KAIST', 'Тэджон', 'kaist.ac.kr', 'ESI'],
    ['Yonsei University', 'Сеул', 'yonsei.ac.kr', 'BHIE'],
    ['Korea University', 'Сеул', 'korea.ac.kr', 'BHE'],
    ['POSTECH', 'Пхохан', 'postech.ac.kr', 'ESI'],
    ['Sungkyunkwan University', 'Сеул / Сувон', 'skku.edu', 'EBI'],
    ['Hanyang University', 'Сеул', 'hanyang.ac.kr', 'EDI'],
    ['Kyung Hee University', 'Сеул / Йонъин', 'khu.ac.kr', 'HBS'],
  ],
  jp: [
    ['The University of Tokyo', 'Токио', 'u-tokyo.ac.jp', 'ESHI'],
    ['Kyoto University', 'Киото', 'kyoto-u.ac.jp', 'SEH'],
    ['The University of Osaka', 'Осака', 'osaka-u.ac.jp', 'ESI'],
    ['Tohoku University', 'Сэндай', 'tohoku.ac.jp', 'ESI'],
    ['Nagoya University', 'Нагоя', 'nagoya-u.ac.jp', 'ESB'],
    ['Waseda University', 'Токио', 'waseda.jp', 'HBE'],
    ['Keio University', 'Токио / Йокогама', 'keio.ac.jp', 'BIH'],
    ['University of Tsukuba', 'Цукуба', 'tsukuba.ac.jp', 'SID'],
  ],
};

const universities = Object.entries(universityRows).flatMap(([region, rows]) =>
  rows.map(([name, city, domain, subjects], index) => ({
    id: region + '-' + index, name, city, region, url: 'https://' + domain, subjects,
  }))
);

// These fictional intake scenarios illustrate how the filters work during the demo.
const programs = universities.flatMap((university, universityIndex) => {
  const region = regions[university.region];
  return [...university.subjects].map((track, index) => {
    const variation = (universityIndex * 3 + index * 2) % 8;
    return {
      id: university.id + '-' + track,
      university,
      track,
      language: region.langs[(universityIndex + index * 2 + Number(index > 0)) % region.langs.length],
      cost: region.base + variation * 45000,
      grade: [3.7, 4, 4.2, 4.5][(universityIndex + index) % 4],
      deadline: ['2027-02-20', '2027-03-15', '2027-04-30', '2027-05-15', '2027-06-15', '2027-07-20'][variation % 6],
    };
  });
});
