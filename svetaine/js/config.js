/* Dažniausiai keičiama informacija. Pakeitus išsaugokite failą ir įkelkite į serverį. */
window.VIGO = {
  /* El. paštas atsarginei nuorodai, kai forma nepavyksta (telefonas įrašytas index.html faile). */
  elPastas: 'angelasvienisas@gmail.com',

  /* Formos siuntimo adresas. send.php veikia hostinge su PHP. */
  formosAdresas: 'send.php',

  /* Kapo dengimo granito plokštėmis pradinė kaina už 1 m² (naudojama skaičiuoklėje). */
  dengimoKainaM2: 150,

  /* Akcijos juosta puslapio viršuje. Įjungti: rodyti: true ir įrašyti tekstą. */
  akcija: { rodyti: false, tekstas: 'Žiemos pasiūlymas: nuolaida paminklams iki vasario 28 d.' },

  /* Sugeneruotos nuotraukos. Įkėlę failą į img/gen/, įrašykite čia jo vardą (be plėtinio),
     pvz.: ['dirbtuves', 'restauravimas']. Žr. NUOTRAUKU-PROMPTAI.md */
  sugeneruotos: [],

  /* Darbo laikas pagal savaitės dieną (0 = sekmadienis). null = nedirbame. */
  darboLaikas: { 0: null, 1: [9, 18], 2: [9, 18], 3: [9, 18], 4: [9, 18], 5: [9, 17], 6: [9, 13] }
};
