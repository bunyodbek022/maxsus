// Barcha ismlar, variantlar va rasmlar shu faylda saqlanadi.
// O'zingizga moslab bemalol tahrirlashingiz mumkin.

window.INVITE_CONFIG = {
  // Taklif qilinayotgan qizning ismi va sizning ismingiz
  recipientName: "Shoxsanam",
  senderName: "Bunyodbek",

  // Konvert va sarlavha matnlari
  envelopeHint: "Konvertni bosib oching ✨",
  questionText: "Men bilan uchrashuvga chiqasanmi?",
  declineMessage: "Mayli, rostini aytganing uchun rahmat 🌸",
  successTitle: "Intiqlik bilan kutaman 💌",
  successSubtitle: "Uchrashuvimiz unutilmas bo'lishiga va'da beraman!",

  // Ixtiyoriy fon musiqasi (bo'sh qoldirilsa, yumshoq Web Audio musiqa chalinadi)
  // Masalan: "assets/romantic.mp3"
  musicUrl: "",

  // "Yo'q" tugmasi 6 marta qochganda chiqadigan matnlar
  noButtonTexts: [
    "Rostdanmi?",
    "Yana o'ylab ko'r",
    "Shoshilma...",
    "Aniqmi? 🥺",
    "Balki baribir Ha?",
    "Oxirgi imkoniyat 😉"
  ],

  // 4-qadam: Ovqat variantlari (bittasi tanlanadi)
  foodOptions: [
    {
      id: "osh",
      label: "Osh",
      subtitle: "An'anaviy va mazali",
      image: "images/osh.jpg",
      emoji: "🍛"
    },
    {
      id: "pitsa",
      label: "Pitsa",
      subtitle: "Issiqqina va pishloqli",
      image: "images/pitsa.jpg",
      emoji: "🍕"
    },
    {
      id: "sushi",
      label: "Sushi",
      subtitle: "Nafis va yengil",
      image: "images/sushi.jpg",
      emoji: "🍣"
    },
    {
      id: "burger",
      label: "Burger",
      subtitle: "Sersuv va to'yimli",
      image: "images/burger.jpg",
      emoji: "🍔"
    },
    {
      id: "lagmon",
      label: "Lag'mon",
      subtitle: "Uyg'urcha qaynoq ta'm",
      image: "images/lagmon.jpg",
      emoji: "🍜"
    }
  ],

  // 5-qadam: Shirinlik variantlari (bittasi tanlanadi)
  dessertOptions: [
    {
      id: "tort",
      label: "Tort",
      subtitle: "Shirin lahzalar uchun",
      image: "images/tort.jpg",
      emoji: "🍰"
    },
    {
      id: "muzqaymoq",
      label: "Muzqaymoq",
      subtitle: "Salqin va yoqimli",
      image: "images/muzqaymoq.jpg",
      emoji: "🍨"
    },
    {
      id: "chizkeyk",
      label: "Chizkeyk",
      subtitle: "Mayin va kremli",
      image: "images/chizkeyk.jpg",
      emoji: "🧁"
    },
    {
      id: "vafli",
      label: "Vafli",
      subtitle: "Qarsildoq va shokoladli",
      image: "images/vafli.jpg",
      emoji: "🧇"
    },
    {
      id: "paxlava",
      label: "Paxlava",
      subtitle: "Asalli va yong'oqli",
      image: "images/paxlava.jpg",
      emoji: "🍯"
    }
  ],

  // 6-qadam: Qo'shimcha xursandchiliklar (xohlagancha tanlash mumkin)
  extraOptions: [
    {
      id: "qogirchoq",
      label: "Qo'g'irchoq",
      subtitle: "Yoqimli sovg'a",
      image: "images/qogirchoq.jpg",
      emoji: "🪆"
    },
    {
      id: "shokolad",
      label: "Shokolad",
      subtitle: "Kayfiyat ko'taruvchi",
      image: "images/shokolad.jpg",
      emoji: "🍫"
    },
    {
      id: "gullar",
      label: "Gullar",
      subtitle: "Eng chiroyli guldasta",
      image: "images/gullar.jpg",
      emoji: "💐"
    },
    {
      id: "pul",
      label: "100 ming so'm 😄",
      subtitle: "Kichkina syurpriz",
      image: "images/pul.jpg",
      emoji: "💵"
    },
    {
      id: "ayiqcha",
      label: "Ayiqcha",
      subtitle: "Yumshoqqina do'st",
      image: "images/ayiqcha.jpg",
      emoji: "🧸"
    }
  ]
};
