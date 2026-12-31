# Archive categories. OLD moves the first 51 books into them.
TEMA=dict(diri="Mengenal diri",pikir="Psikologi",kerja="Motivasi dan kerja",pimpin="Kepemimpinan dan tim",sdm="Mengelola SDM",modal="Modal manusia",manajemen="Dasar manajemen",strategi="Strategi bisnis",org="Organisasi",bumn="BUMN")
OLD={}
for t,ids in dict(
 diri="insight surrounded-by-idiots range serendipity-mindset grit situated happiness hbr-leading-with-purpose what-do-you-really-stand-for flourish",
 pikir="emotions-of-normal-people personality-brokers influence",
 kerja="handbook-io-psychology human-side-of-enterprise motivation-and-personality achieving-society motivation-to-work work-and-motivation driven hbr-employee-engagement",
 pimpin="fearless-organization cultures-of-growth magic-words games-people-play hbr-collaborative-teams superteams scaling-people hbr-leadership ceo-excellence 48-laws-of-power give-and-take how-leaders-build-value",
 sdm="hr-from-the-outside-in war-for-talent delivering-results hrm-dessler hrm-torrington hrm-bratton-gold competence-at-work people-resourcing managing-performance-reward",
 manajemen="measure-what-matters", strategi="competitive-advantage hbr-strategy",
 org="designing-organizations what-you-do leading-change hbr-change-management man-who-broke-capitalism humanocracy").items():
    for i in ids.split(): OLD[i]=t
# Cabinets shown on the page: id, name, categories in shelf order
LEMARI=[("manusia","Manusia","diri pikir jiwa"),("kerja","Kerja","kerja pimpin sdm modal manajemen strategi org bumn"),("filsafat","Filsafat dan politik","klasik bebas eksis nietzsche politik"),("nusantara","Indonesia","sejarah iman karya"),("sastra","Sastra","rusia jepang barat pramoedya tohari hamka awal lubis mangun")]
TEMA.update(jiwa="Jiwa dan makna",klasik="Klasik dan pencerahan",bebas="Kebebasan dan moral",eksis="Eksistensialisme dan sesudahnya",nietzsche="Nietzsche",politik="Politik dan negara",rusia="Sastra Rusia",jepang="Sastra Jepang",barat="Sastra Eropa dan Amerika",sejarah="Sejarah dan kenangan",iman="Iman dan budi",karya="Menulis dan merancang",pramoedya="Pramoedya Ananta Toer",tohari="Ahmad Tohari",hamka="Buya Hamka",awal="Perintis sastra Indonesia",lubis="Mochtar Lubis",mangun="Y.B. Mangunwijaya")
EN_LEMARI=dict(manusia="People",kerja="Work",filsafat="Philosophy and politics",nusantara="Indonesia",sastra="Literature")
EN_TEMA=dict(diri="Knowing yourself",pikir="Psychology",jiwa="Soul and meaning",kerja="Motivation and work",pimpin="Leadership and teams",sdm="Managing people",modal="Human capital",manajemen="Management basics",strategi="Business strategy",org="Organisations",bumn="State companies",klasik="Classics and Enlightenment",bebas="Freedom and morals",eksis="Existentialism and after",nietzsche="Nietzsche",politik="Politics and the state",rusia="Russian literature",jepang="Japanese literature",barat="European and American literature",sejarah="Indonesian history and memoir",iman="Faith and character",karya="Writing and design",pramoedya="Pramoedya Ananta Toer",tohari="Ahmad Tohari",hamka="Buya Hamka",awal="Pioneers of the Indonesian novel",lubis="Mochtar Lubis",mangun="Y.B. Mangunwijaya")
