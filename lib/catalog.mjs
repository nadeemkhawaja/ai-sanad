// The built-in debate catalogue: category → sub-category → topics. Used by the
// interface (src/main.js) and by the server, which only accepts new topics for
// a sub-category that exists here.
export const CATS = [
  {
    id:'quran', label:'Quran', accent:'#136b4f',
    subs:[
      { id:'quranic_sciences', label:'Quranic Sciences', sources:['Tafsir Ibn Kathir', 'Tafsir al-Jalalayn', 'Al-Qurtubi', 'Al-Tabari', 'Tafsir Al-Sa\'di', 'Baghawi', 'Maariful Quran', 'Tafhim-ul-Quran', 'Al-Kashshaf', 'Fi Zilal al-Quran'],
        topics:[
          {title:'Interpretation of Ayatul Kursi', sub:'Understanding the greatest verse', positions:['Literal Attributes (Bila Kayf)', 'Metaphorical Interpretation (Ta\'wil)']},
          {title:'Abrogation (Naskh) in the Quran', sub:'Do later verses cancel earlier ones?', positions:['Naskh applies to legal rulings', 'Naskh only applies to previous scriptures, not within Quran']},
          {title:'Asbab al-Nuzul (Context of Revelation)', sub:'Is historical context binding?', positions:['Crucial for restricting general rulings', 'Secondary to the universal, general meaning of the text']},
          {title:'The Seven Ahruf', sub:'Modes of Recitation', positions:['Distinct dialects of Arabic tribes', 'Different synonyms and wordings allowed for ease']}
        ]
      },
      { id:'theology_in_quran', label:'Theology in the Quran', sources:['Al-Aqidah al-Tahawiyyah', 'Sharh al-Fiqh al-Akbar', 'Al-Ghazali'],
        topics:[
          {title:'Free Will vs Predestination (Qadar)', sub:'Who creates human actions?', positions:['Everything is preordained (Jabariyyah)', 'Humans have absolute free will (Qadariyyah)', 'Kasb (acquisition) balances both (Ash\'ari)']},
          {title:'The Concept of Tawhid', sub:'Focus of Islamic monotheism', positions:['Focus heavily on Tawhid al-Rububiyyah (Lordship)', 'Focus on Tawhid al-Uluhiyyah (Worship) and Attributes']}
        ]
      },
      { id:'quranic_ethics', label:'Quranic Ethics', sources:['Ihya Ulum al-Din', 'Al-Akhlaq wa\'l-Siyar'],
        topics:[
          {title:'Justice vs Mercy in Punishment', sub:'Applying penal codes', positions:['Strict adherence to prescribed penalties achieves justice', 'Prioritization of rehabilitation and mercy aligns with Quranic ethos']},
          {title:'Wealth and Charity (Zakat)', sub:'The philosophy of wealth', positions:['Wealth is a trial; charity is mandatory purification', 'Wealth is a blessing to be enjoyed and invested responsibly']}
        ]
      }
    ]
  },
  {
    id:'hadith', label:'Hadith', accent:'#075985',
    subs:[
      { id:'hadith_methodology', label:'Hadith Methodology (Mustalah)', sources:['Muqaddimah Ibn al-Salah', 'Nukhbat al-Fikar', 'Al-Risalah', 'Al-Kifayah fi Ilm al-Riwayah', 'Tadrib al-Rawi', 'Fath al-Mughith', 'Qawaid al-Tahdith', 'Manhaj al-Naqd', 'Sunnah.com', 'Dorar.net'],
        topics:[
          {title:'Authenticity of Ahad (Solitary) Hadith', sub:'Are solitary narrations binding?', positions:['Binding in both theology (Aqidah) and law (Fiqh)', 'Binding in law only, not theology', 'Not binding if they contradict established reason or Quran']},
          {title:'Criteria for a Sahih Hadith', sub:'Evaluating narrations', positions:['Strict Isnad (chain) verification is sufficient', 'Matn (text) criticism and logical consistency are equally important']},
          {title:'The Role of Weak (Da\'if) Hadith', sub:'Can weak hadith be used?', positions:['Acceptable for virtuous deeds (Fada\'il al-A\'mal)', 'Completely rejected in all matters of religion']}
        ]
      },
      { id:'sahih_compilations', label:'Major Compilations', sources:['Sahih Bukhari', 'Sahih Muslim', 'Sunan Abu Dawud', 'Muwatta Malik'],
        topics:[
          {title:'Comparing Bukhari and Muslim', sub:'Which is superior?', positions:['Bukhari\'s strict conditions of meeting make it superior', 'Muslim\'s logical arrangement and textual variations make it superior']},
          {title:'Contextualizing Prophetic Actions', sub:'Universal vs Contextual', positions:['All Prophetic actions are universal and timeless laws', 'Many actions must be understood in their 7th-century Arabian cultural context']}
        ]
      },
      { id:'fiqh_al_hadith', label:'Jurisprudence from Hadith', sources:['Bidayat al-Mujtahid', 'Umdat al-Ahkam', 'Subul al-Salam'],
        topics:[
          {title:'Actions Judged by Intentions', sub:'Inner intent vs outer form', positions:['Inner sincere intent validates the action entirely', 'Outer correct form is strictly required alongside inner intent']},
          {title:'Customs (Urf) vs Text (Nass)', sub:'Resolving conflicts', positions:['Text always supersedes local custom', 'Local custom can restrict or modify the application of text']}
        ]
      }
    ]
  },
  {
    id:'islamqa', label:'Islam QA', accent:'#9a3009',
    subs:[
      { id:'fatwa_councils', label:'Fatwa Councils & Q&A', sources:['IslamQA.info', 'SeekersGuidance', 'Dar al-Ifta al-Misriyyah', 'AMJA Online', 'IslamWeb', 'Yaqeen Institute', 'AlMaghrib Institute', 'Assembly of Muslim Jurists', 'European Council for Fatwa', 'E-Fatwa (Malaysia)'],
        topics:[
          {title:'Methodology of Issuing Fatwa', sub:'Adherence to Madhab vs direct evidence', positions:['Must strictly follow one of the four established Madhabs', 'Should extract rulings directly from Quran and Sunnah if capable']}
        ]
      }
    ]
  },
  {
    id:'top_questions', label:'Top 10 Questions', accent:'#6b21a8',
    subs:[
      { id:'modern_challenges', label:'Modern Challenges & Theology', sources:['Yaqeen Institute', 'Al-Ghazali', 'Contemporary Scholars'],
        topics:[
          {title:'The Problem of Evil & Suffering', sub:'If God is Merciful, why is there suffering?', positions:['Suffering is a test and elevates spiritual rank', 'We lack the full perspective of God\'s overarching wisdom']},
          {title:'Women\'s Rights in Islam', sub:'Are men and women equal?', positions:['Equal in spiritual worth, with complementary societal roles', 'Total egalitarianism in all legal and societal matters']},
          {title:'Islam & Modern Science', sub:'Evolution and Cosmology', positions:['The Quran fully aligns with modern scientific discoveries', 'Science changes; the Quran is spiritual, not a science textbook']},
          {title:'Jihad in the Modern World', sub:'Understanding armed struggle', positions:['Strictly defensive and requires legitimate state authority', 'A holistic spiritual struggle (Greater Jihad) with defensive limits']},
          {title:'Islamic Finance & Mortgages', sub:'Navigating the modern economy', positions:['Conventional mortgages are strictly forbidden (Riba)', 'Necessity (Darurah) allows standard mortgages in the West']},
          {title:'Fate vs Free Will', sub:'Do we actually have a choice?', positions:['God\'s knowledge does not negate our free choice', 'Our choices are illusions; all is divinely compelled']},
          {title:'Apostasy (Riddah)', sub:'Freedom of religion', positions:['Traditional view of capital punishment for treason/apostasy', 'No worldly punishment; freedom of belief based on "No compulsion"']},
          {title:'The Reality of the Hijab', sub:'Is it a strict requirement?', positions:['Mandatory obligation for modesty', 'A cultural recommendation rather than a strict legal requirement']},
          {title:'Music and Arts', sub:'Permissibility of instruments', positions:['All musical instruments (except duff) are impermissible', 'Permissible as long as the lyrics and context are wholesome']},
          {title:'Pluralism & Salvation', sub:'Are only Muslims saved?', positions:['Only those who accept Islam after hearing it properly are saved', 'God\'s mercy encompasses all sincere seekers of truth']}
        ]
      }
    ]
  }
];

const line = (value, max) =>
  (typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, max) : '');

/**
 * A clean topic, or null when `raw` isn't one. New topics are written by a
 * model and come back from disk, so neither their shape nor size is certain.
 */
export function parseTopic(raw) {
  const title = line(raw?.title, 300);
  const sides = Array.isArray(raw?.positions) ? raw.positions.map(p => line(p, 500)) : [];
  const positions = [...new Set(sides.filter(Boolean))].slice(0, 4);
  return title && positions.length >= 2 ? { title, sub: line(raw.sub, 500), positions } : null;
}
