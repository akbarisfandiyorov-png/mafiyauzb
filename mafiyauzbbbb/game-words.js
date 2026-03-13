/* O'zbekcha random so'zlar — ichimliklar, mashinalar, mevalar, sabzavotlar, telefonlar, hayvonlar va boshqalar */
window.MAFIYA_WORDS_UZ = {
  ichimliklar: ['choy', 'kofe', 'suv', 'limonad', 'sok', 'ayron', 'qatiq', 'sharbat', 'kompot', 'kola', 'fanta', 'sprite', 'suv', 'mineral', 'qahva', 'issiq shokolad', 'sut', 'yog\'', 'qimiz', 'boza', 'mors', 'smoothie', 'kokteyl', 'pivo', 'vino', 'non alkogol', 'energetik', 'greypfrut', 'apelsin', 'olma sok', 'anor', 'uzum suvi', 'o\'rik kompot', 'gilos sharbat', 'qovun', 'tarvuz', 'qahva latte', 'espresso', 'amerikano', 'kapuchino', 'mocha', 'matcha', 'choy qora', 'choy yashil', 'choy oq', 'issiq suv', 'sovuq suv', 'mors', 'kvas'],
  mashinalar: ['nexia', 'matiz', 'spark', 'cobalt', 'lacetti', 'malibu', 'captiva', 'trailblazer', 'tahoe', 'camaro', 'gentra', 'damas', 'labo', 'ravon', 'tico', 'jiguli', 'volga', 'moskvich', 'zil', 'uaz', 'gazel', 'kamaz', 'man', 'scania', 'mersedes', 'bmw', 'audi', 'toyota', 'honda', 'hyundai', 'kia', 'chevrolet', 'ford', 'nissan', 'mazda', 'lexus', 'porsche', 'jeep', 'range rover', 'land cruiser', 'prado', 'captiva', 'trailblazer', 'sedan', 'hetchbek', 'krossover', 'pikap', 'mikroavtobus', 'avtobus', 'tramvay', 'metro'],
  mevalar: ['olma', 'nok', 'uzum', 'o\'rik', 'gilos', 'olcha', 'shaftoli', 'anor', 'behi', 'xurmo', 'banan', 'apelsin', 'mandarin', 'limon', 'greypfrut', 'ananas', 'qovun', 'tarvuz', 'qulupnay', 'malina', 'qora qora', 'olcha', 'kiwi', 'anjir', 'ananas', 'mango', 'avokado', 'papaya', 'guava', 'litchi', 'dragon', 'kivi', 'kaktus mevasi', 'qarag\'ay', 'yong\'oq', 'bodom', 'pista', 'tanga', 'jonjoli', 'olcha', 'gilos', 'olcha', 'o\'rik', 'shaftoli', 'nok', 'olma', 'uzum', 'qulupnay', 'malina', 'bluberi', 'kranberi', 'bog\'doy'],
  sabzavotlar: ['kartoshka', 'pomidor', 'bodring', 'sabzi', 'piyoz', 'sarimsoq', 'qalampir', 'baqlajon', 'qovoq', 'lavlagi', 'guruch', 'mosh', 'no\'xat', 'loviya', 'makkajo\'xori', 'qovun', 'tarvuz', 'kabachok', 'brokkoli', 'karam', 'sabzi', 'turp', 'shalg\'om', 'rediska', 'salat', 'isiriq', 'shamg\'alat', 'reyhan', 'yashil', 'qizil qalampir', 'sariq qalampir', 'bulg\'or', 'grechka', 'jo\'xori', 'bug\'doy', 'arpa', 'loviya', 'no\'xat', 'mosh', 'maash', 'sambit', 'qovurilgan', 'pishirilgan', 'tuzlangan', 'turli', 'sabzavot', 'salat', 'sho\'rva', 'dimlama'],
  telefonlar: ['iphone', 'samsung', 'xiaomi', 'huawei', 'oppo', 'vivo', 'realme', 'oneplus', 'nokia', 'motorola', 'sony', 'lg', 'google pixel', 'telefon', 'smartfon', 'quloqchin', 'sim karta', 'batareya', 'zaryadnik', 'kabel', 'qop', 'qattiq qop', 'ekran', 'kamera', 'selfi', 'video', 'ovoz', 'xotira', 'protsessor', 'displey', 'sensor', 'tugma', 'parol', 'face id', 'barmoq iz', 'whatsapp', 'telegram', 'instagram', 'tiktok', 'aloqa', 'sms', 'qo\'ng\'iroq', 'mobil', 'android', 'ios', 'wifi', 'bluetooth', 'nfc'],
  hayvonlar: ['mushuk', 'it', 'sichqon', 'suv eshagi', 'ot', 'sigir', 'echki', 'qo\'y', 'cho\'chqa', 'tovuq', 'o\'rdak', 'g\'oz', 'qush', 'baland', 'sariq', 'qora', 'bo\'ri', 'tulki', 'ayiq', 'sher', 'fil', 'zebra', 'kirafa', 'begemot', 'timsoh', 'ilon', 'kaltakesak', 'qurbaqa', 'baliq', 'akula', 'delfin', 'kit', 'aslan', 'yo\'lbars', 'leopard', 'gepard', 'maymun', 'shimpanze', 'gorilla', 'orangutan', 'quyon', 'suv eshagi', 'tuya', 'echki', 'qo\'y', 'mol', 'buqa', 'parranda', 'laylak', 'burgut', 'qarg\'a', 'chumchuq', 'bulturg\'on', 'kaptar', 'tovus', 'papagay', 'yengil', 'qora', 'oq', 'sariq']
};

(function () {
  var all = [];
  var cats = window.MAFIYA_WORDS_UZ;
  if (cats) {
    Object.keys(cats).forEach(function (k) {
      if (Array.isArray(cats[k])) all = all.concat(cats[k]);
    });
  }
  window.MAFIYA_ALL_WORDS_UZ = all.length ? all : ['so\'z', 'rol', 'o\'yin'];
})();
