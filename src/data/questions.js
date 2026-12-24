/**
 * ULARZZ — Question Bank (Umum Semua Umur + Matematika Penjumlahan & Pengurangan < 100)
 *
 * Weight levels:
 *   - easy   : ±2 langkah
 *   - medium : ±4 langkah
 *   - hard   : ±6 langkah
 */
const ULARZZ_QUESTIONS = (function () {
  const WEIGHTS = {
    easy: { key: 'easy', label: 'Mudah', emoji: '🟢', steps: 2 },
    medium: { key: 'medium', label: 'Sedang', emoji: '🟡', steps: 4 },
    hard: { key: 'hard', label: 'Sulit', emoji: '🔴', steps: 6 },
  };

  // ==================== PERTANYAAN UMUM (240 SOAL TERVERIFIKASI) ====================
  // Format: { topic, q, options: [correct, d1, d2, d3], info }
  // Note: options[0] is always the correct answer before shuffling!
  const GENERAL_BANK = {
    easy: [
      {
        topic: 'Hewan',
        q: 'Hewan apa yang memiliki leher paling panjang di dunia?',
        options: ['Jerapah', 'Gajah', 'Unta', 'Kuda'],
        info: 'Jerapah bisa mencapai tinggi lebih dari 5 meter!',
      },
      {
        topic: 'Warna',
        q: 'Jika warna merah dan kuning dicampur, akan menghasilkan warna apa?',
        options: ['Oranye', 'Hijau', 'Ungu', 'Cokelat'],
        info: 'Merah + Kuning = Oranye (Jingga).',
      },
      {
        topic: 'Indonesia',
        q: 'Apa warna bendera negara Indonesia?',
        options: ['Merah dan Putih', 'Putih dan Biru', 'Merah dan Kuning', 'Hijau dan Putih'],
        info: 'Sang Saka Merah Putih: merah berarti berani, putih berarti suci.',
      },
      {
        topic: 'Buah',
        q: 'Buah apa yang kulitnya berduri tajam, aromanya kuat, dan dijuluki Raja Buah?',
        options: ['Durian', 'Salak', 'Nanas', 'Rambutan'],
        info: 'Durian dijuluki King of Fruits di Asia Tenggara!',
      },
      {
        topic: 'Hewan',
        q: 'Hewan manakah yang bisa hidup di darat dan di air (amfibi)?',
        options: ['Katak', 'Ayam', 'Kambing', 'Burung Elang'],
        info: 'Katak adalah hewan amfibi yang bernapas dengan paru-paru dan kulit.',
      },
      {
        topic: 'Luar Angkasa',
        q: 'Benda langit apa yang menerangi Bumi pada siang hari?',
        options: ['Matahari', 'Bulan', 'Bintang Utara', 'Komet'],
        info: 'Matahari adalah bintang terdekat dari Bumi.',
      },
      {
        topic: 'Makanan',
        q: 'Makanan khas Indonesia yang dibuat dari kedelai yang difermentasi dan sering digoreng adalah?',
        options: ['Tempe', 'Kerupuk', 'Cilok', 'Lemper'],
        info: 'Tempe adalah makanan asli Indonesia yang kaya protein!',
      },
      {
        topic: 'Waktu',
        q: 'Dalam satu minggu, ada berapa hari?',
        options: ['7 hari', '5 hari', '6 hari', '8 hari'],
        info: 'Senin, Selasa, Rabu, Kamis, Jumat, Sabtu, dan Minggu.',
      },
      {
        topic: 'Hewan',
        q: 'Suara "Mooo" berasal dari hewan apa?',
        options: ['Sapi', 'Kucing', 'Bebek', 'Harimau'],
        info: 'Sapi menghasilkan susu yang bergizi untuk kita minum.',
      },
      {
        topic: 'Tubuh',
        q: 'Bagian tubuh manusia yang digunakan untuk mendengar suara adalah?',
        options: ['Telinga', 'Hidung', 'Lidah', 'Siku'],
        info: 'Telinga menangkap gelombang suara agar bisa kita dengar.',
      },
      {
        topic: 'Warna',
        q: 'Jika warna biru dan kuning dicampur, akan menghasilkan warna apa?',
        options: ['Hijau', 'Ungu', 'Merah Muda', 'Abu-abu'],
        info: 'Biru + Kuning = Hijau!',
      },
      {
        topic: 'Hewan',
        q: 'Hewan apa yang terkenal suka makan bambu dan berwarna hitam putih?',
        options: ['Panda', 'Zebra', 'Penguin', 'Beruang Kutub'],
        info: 'Panda raksasa berasal dari Tiongkok dan makan bambu setiap hari.',
      },
      {
        topic: 'Transportasi',
        q: 'Kendaraan apa yang berjalan di atas rel besi yang panjang?',
        options: ['Kereta Api', 'Kapal Laut', 'Pesawat Terbang', 'Becak'],
        info: 'Kereta api melaju di atas rel besi dan bisa membawa banyak penumpang.',
      },
      {
        topic: 'Alam',
        q: 'Berapa jumlah warna pelangi (Me-Ji-Ku-Hi-Bi-Ni-U)?',
        options: ['7 warna', '5 warna', '6 warna', '9 warna'],
        info: 'Merah, Jingga, Kuning, Hijau, Biru, Nila, Ungu!',
      },
      {
        topic: 'Indonesia',
        q: 'Apa lagu kebangsaan negara Indonesia?',
        options: ['Indonesia Raya', 'Garuda Pancasila', 'Halo-Halo Bandung', 'Ibu Kita Kartini'],
        info: 'Indonesia Raya diciptakan oleh Wage Rudolf Supratman.',
      },
      {
        topic: 'Olahraga',
        q: 'Dalam olahraga sepak bola, bagian tubuh mana yang TIDAK boleh menyentuh bola bagi pemain biasa (bukan kiper)?',
        options: ['Tangan', 'Kaki', 'Kepala', 'Dada'],
        info: 'Hanya penjaga gawang (kiper) yang boleh menangkap bola dengan tangan di kotak penalti.',
      },
      {
        topic: 'Hewan',
        q: 'Hewan apa yang memiliki belalai panjang dan telinga lebar?',
        options: ['Gajah', 'Badak', 'Kuda Nil', 'Tapir'],
        info: 'Gajah menggunakan belalainya untuk minum, mengambil makanan, dan mandi!',
      },
      {
        topic: 'Sayuran',
        q: 'Sayuran berwarna oranye yang terkenal baik untuk kesehatan mata adalah?',
        options: ['Wortel', 'Bayam', 'Kangkung', 'Kubis'],
        info: 'Wortel kaya akan vitamin A dan beta-karoten.',
      },
      {
        topic: 'Waktu',
        q: 'Dalam satu tahun, ada berapa bulan?',
        options: ['12 bulan', '10 bulan', '14 bulan', '6 bulan'],
        info: 'Dari Januari sampai Desember totalnya 12 bulan.',
      },
      {
        topic: 'Hewan',
        q: 'Hewan apa yang menghasilkan madu manis?',
        options: ['Lebah', 'Semut', 'Kupu-kupu', 'Belalang'],
        info: 'Lebah mengumpulkan nektar bunga dan mengolahnya menjadi madu.',
      },
      {
        topic: 'Sehari-hari',
        q: 'Alat apa yang kita gunakan untuk melindungi diri dari hujan saat berjalan?',
        options: ['Payung', 'Kipas Angin', 'Bantal', 'Sapu'],
        info: 'Payung dan jas hujan menjaga tubuh kita tetap kering.',
      },
      {
        topic: 'Musik',
        q: 'Alat musik tradisional Indonesia dari Jawa Barat yang terbuat dari bambu dan digoyangkan adalah?',
        options: ['Angklung', 'Gitar', 'Piano', 'Terompet'],
        info: 'Angklung diakui UNESCO sebagai warisan budaya dunia!',
      },
      {
        topic: 'Hewan',
        q: 'Burung apa yang tidak bisa terbang, tetapi jago berenang di daerah dingin?',
        options: ['Penguin', 'Merpati', 'Kakatua', 'Elang'],
        info: 'Sayap penguin berevolusi menjadi sirip untuk berenang cepat.',
      },
      {
        topic: 'Alam',
        q: 'Dari arah mana Matahari terbit setiap pagi?',
        options: ['Timur', 'Barat', 'Utara', 'Selatan'],
        info: 'Matahari terbit di Timur dan terbenam di Barat.',
      },
      {
        topic: 'Tubuh',
        q: 'Berapa jumlah jari tangan pada kedua tangan manusia secara normal?',
        options: ['10 jari', '8 jari', '12 jari', '5 jari'],
        info: '5 jari di tangan kanan + 5 jari di tangan kiri = 10 jari.',
      },
      {
        topic: 'Makanan',
        q: 'Nasi yang kita makan setiap hari berasal dari tanaman apa?',
        options: ['Padi', 'Jagung', 'Singkong', 'Gandum'],
        info: 'Padi digiling menjadi beras, lalu dimasak menjadi nasi.',
      },
      {
        topic: 'Hewan',
        q: 'Ulat akan berubah menjadi hewan cantik apa setelah keluar dari kepompong?',
        options: ['Kupu-kupu', 'Capung', 'Nyamuk', 'Lalat'],
        info: 'Proses perubahan dari telur → ulat → kepompong → kupu-kupu disebut metamorfosis.',
      },
      {
        topic: 'Bentuk',
        q: 'Bangun datar segitiga memiliki berapa sisi?',
        options: ['3 sisi', '4 sisi', '5 sisi', '2 sisi'],
        info: 'Sesuai namanya, segi-tiga punya 3 sisi dan 3 sudut!',
      },
      {
        topic: 'Buah',
        q: 'Buah apa yang biasanya berwarna merah di luar, berbiji kecil di kulitnya, dan rasanya asam manis?',
        options: ['Stroberi', 'Mangga', 'Pisang', 'Melon'],
        info: 'Stroberi adalah salah satu buah unik yang bijinya ada di bagian luar!',
      },
      {
        topic: 'Hewan',
        q: 'Hewan apa yang terkenal membawa rumahnya (cangkang) ke mana-mana dan berjalan sangat lambat?',
        options: ['Siput', 'Kelinci', 'Cheetah', 'Tupai'],
        info: 'Siput dan kura-kura punya cangkang keras untuk melindungi diri.',
      },
      {
        topic: 'Indonesia',
        q: 'Lambang negara Indonesia adalah burung apa?',
        options: ['Garuda', 'Cenderawasih', 'Merak', 'Bangau'],
        info: 'Garuda Pancasila melambangkan kekuatan dan persatuan Indonesia.',
      },
      {
        topic: 'Sehari-hari',
        q: 'Jika lampu lalu lintas menyala warna MERAH, apa yang harus dilakukan pengendara?',
        options: ['Berhenti', 'Jalan terus', 'Ngebut', 'Belok kiri'],
        info: 'Merah berhenti, Kuning hati-hati, Hijau jalan!',
      },
      {
        topic: 'Hewan',
        q: 'Hewan laut apa yang memiliki 8 lengan tentakel dan bisa menyemprotkan tinta hitam?',
        options: ['Gurita', 'Ikan Paus', 'Hiu', 'Bintang Laut'],
        info: 'Gurita sangat pintar dan punya 3 jantung lho!',
      },
      {
        topic: 'Olahraga',
        q: 'Kok (shuttlecock) dan raket digunakan dalam olahraga apa?',
        options: ['Bulu Tangkis', 'Basket', 'Renang', 'Voli'],
        info: 'Indonesia sangat terkenal jago di cabang olahraga bulu tangkis!',
      },
      {
        topic: 'Alam',
        q: 'Air yang membeku di dalam freezer akan berubah menjadi apa?',
        options: ['Es batu', 'Uap air', 'Asap', 'Garam'],
        info: 'Air membeku menjadi es pada suhu 0 derajat Celsius.',
      },
      {
        topic: 'Kartun',
        q: 'Robot kucing berwarna biru dari masa depan yang punya kantong ajaib bernama?',
        options: ['Doraemon', 'Pikachu', 'Mickey Mouse', 'SpongeBob'],
        info: 'Doraemon selalu membantu Nobita dengan alat-alat ajaib dari kantongnya!',
      },
      {
        topic: 'Kartun',
        q: 'Tokoh spons kuning yang tinggal di dalam buah nanas di dasar laut adalah?',
        options: ['SpongeBob SquarePants', 'Patrick Star', 'Nemo', 'Donald Duck'],
        info: 'SpongeBob bekerja sebagai koki Krabby Patty di Krusty Krab!',
      },
      {
        topic: 'Kartun',
        q: 'Dua anak kembar botak asal Malaysia yang terkenal dengan ucapan "Betul, betul, betul!" adalah?',
        options: ['Upin dan Ipin', 'Tom dan Jerry', 'Adit dan Sopo', 'Phineas dan Ferb'],
        info: 'Upin punya sehelai rambut di kepala, sedangkan Ipin botak polos!',
      },
      {
        topic: 'Hewan',
        q: 'Hewan apa yang memiliki punuk di punggungnya dan tahan berjalan jauh di padang pasir?',
        options: ['Unta', 'Kuda', 'Domba', 'Rusa'],
        info: 'Punuk unta menyimpan cadangan lemak untuk energi di gurun pasir!',
      },
      {
        topic: 'Hewan',
        q: 'Hewan apa yang terkenal suka melompat-lompat, bertelinga panjang, dan suka makan wortel?',
        options: ['Kelinci', 'Kucing', 'Tupai', 'Hamster'],
        info: 'Kelinci punya kaki belakang yang kuat untuk melompat cepat!',
      },
      {
        topic: 'Hewan',
        q: 'Hewan apa yang dijuluki "Raja Hutan" karena surainya yang gagah dan aumannya yang keras?',
        options: ['Singa', 'Harimau', 'Serigala', 'Beruang'],
        info: 'Singa jantan memiliki surai lebat di sekitar kepalanya.',
      },
      {
        topic: 'Hewan',
        q: 'Burung apa yang aktif di malam hari dan bisa memutar kepalanya sangat jauh?',
        options: ['Burung Hantu', 'Burung Beo', 'Burung Gereja', 'Burung Flamingo'],
        info: 'Burung hantu bisa memutar kepalanya hingga sekitar 270 derajat!',
      },
      {
        topic: 'Hewan',
        q: 'Hewan apa yang tubuhnya dipenuhi duri tajam untuk melindungi diri dari musuh?',
        options: ['Landak', 'Kucing', 'Kelinci', 'Berang-berang'],
        info: 'Saat terancam, landak menegakkan duri-durinya sebagai tameng.',
      },
      {
        topic: 'Hewan',
        q: 'Hewan kecil apa yang rajin bekerja sama mengangkut makanan secara berbaris rapi?',
        options: ['Semut', 'Nyamuk', 'Lalat', 'Capung'],
        info: 'Semut bisa mengangkat beban berkali-kali lipat dari berat tubuhnya!',
      },
      {
        topic: 'Buah',
        q: 'Buah apa yang berwarna kuning, melengkung, dan sangat disukai oleh monyet?',
        options: ['Pisang', 'Apel', 'Anggur', 'Semangka'],
        info: 'Pisang kaya akan kalium yang bagus untuk energi tubuh!',
      },
      {
        topic: 'Buah',
        q: 'Buah besar berkulit hijau dengan daging merah segar dan banyak air di dalamnya adalah?',
        options: ['Semangka', 'Alpukat', 'Salak', 'Sawo'],
        info: 'Lebih dari 90% isi buah semangka adalah air yang menyegarkan!',
      },
      {
        topic: 'Buah',
        q: 'Buah apa yang kulitnya bersisik cokelat mirip kulit ular sehingga dijuluki "Snake Fruit"?',
        options: ['Salak', 'Manggis', 'Duku', 'Kelengkeng'],
        info: 'Salak pondoh dari Sleman, Yogyakarta terkenal manis dan renyah!',
      },
      {
        topic: 'Makanan',
        q: 'Jajanan tradisional berbentuk bola hijau berisi gula merah cair yang dibalur kelapa parut adalah?',
        options: ['Klepon', 'Donat', 'Pukis', 'Lemper'],
        info: 'Hati-hati saat menggigit klepon, gula merahnya bisa "meletus" manis di mulut!',
      },
      {
        topic: 'Makanan',
        q: 'Makanan berkuah hangat berbentuk bola daging yang sangat populer di Indonesia adalah?',
        options: ['Bakso', 'Sate', 'Rujak', 'Pecel'],
        info: 'Bakso biasanya disajikan dengan mi, tahu, sawi, dan kuah kaldu gurih!',
      },
      {
        topic: 'Makanan',
        q: 'Minuman berwarna cokelat manis yang berasal dari biji kakao disebut?',
        options: ['Cokelat', 'Teh Hijau', 'Susu Kedelai', 'Sirup Melon'],
        info: 'Biji kakao diolah menjadi bubuk cokelat dan cokelat batang yang lezat.',
      },
      {
        topic: 'Makanan',
        q: 'Makanan Italia berbentuk bundar pipih dengan saus tomat, keju leleh, dan berbagai topping adalah?',
        options: ['Pizza', 'Sushi', 'Taco', 'Dimsum'],
        info: 'Pizza berasal dari kota Napoli di Italia.',
      },
      {
        topic: 'Dongeng',
        q: 'Dalam cerita dongeng, boneka kayu yang hidungnya memanjang setiap kali berbohong bernama?',
        options: ['Pinokio', 'Aladdin', 'Peter Pan', 'Tarzan'],
        info: 'Pesan cerita Pinokio: selalu berkata jujur itu jauh lebih baik!',
      },
      {
        topic: 'Dongeng',
        q: 'Dalam dongeng Indonesia, hewan cerdik apa yang sering menipu buaya dan harimau?',
        options: ['Kancil', 'Kerbau', 'Rusa', 'Gajah'],
        info: 'Si Kancil terkenal dengan kecerdikannya menyelesaikan masalah!',
      },
      {
        topic: 'Dongeng',
        q: 'Putri dongeng yang meninggalkan sepatu kaca di tangga istana saat tengah malam adalah?',
        options: ['Cinderella', 'Snow White', 'Rapunzel', 'Ariel'],
        info: 'Pangeran menemukan Cinderella berkat sepatu kaca yang pas di kakinya.',
      },
      {
        topic: 'Kartun',
        q: 'Dalam film Disney "Frozen", putri yang memiliki kekuatan sihir es dan salju bernama?',
        options: ['Elsa', 'Moana', 'Belle', 'Mulan'],
        info: 'Elsa adalah kakak dari Anna dan menyanyikan lagu terkenal "Let It Go"!',
      },
      {
        topic: 'Kartun',
        q: 'Pokémon berwarna kuning dengan pipi merah yang bisa mengeluarkan listrik bernama?',
        options: ['Pikachu', 'Charmander', 'Squirtle', 'Bulbasaur'],
        info: 'Pikachu adalah sahabat setia Ash Ketchum dalam seri Pokémon!',
      },
      {
        topic: 'Tubuh',
        q: 'Bagian tubuh manusia yang digunakan untuk mencium aroma masakan adalah?',
        options: ['Hidung', 'Mata', 'Telinga', 'Dagu'],
        info: 'Hidung kita bisa membedakan ribuan jenis bau berbeda!',
      },
      {
        topic: 'Tubuh',
        q: 'Bagian tubuh yang kita gunakan untuk mengunyah makanan di dalam mulut adalah?',
        options: ['Gigi', 'Alis', 'Kuku', 'Bahu'],
        info: 'Jangan lupa menyikat gigi pagi dan malam sebelum tidur ya!',
      },
      {
        topic: 'Sehari-hari',
        q: 'Profesi orang yang bertugas mengemudikan pesawat terbang disebut?',
        options: ['Pilot', 'Masinis', 'Nakhoda', 'Sopir'],
        info: 'Pilot mengemudikan pesawat, Masinis kereta api, dan Nakhoda kapal laut!',
      },
      {
        topic: 'Sehari-hari',
        q: 'Profesi orang yang bertugas memadamkan api saat terjadi kebakaran adalah?',
        options: ['Pemadam Kebakaran', 'Koki', 'Arsitek', 'Pustakawan'],
        info: 'Petugas pemadam kebakaran juga sering membantu menyelamatkan hewan yang terjebak!',
      },
      {
        topic: 'Sehari-hari',
        q: 'Tempat umum di mana kita bisa meminjam dan membaca banyak buku disebut?',
        options: ['Perpustakaan', 'Apotek', 'Stasiun', 'Bengkel'],
        info: 'Membaca buku di perpustakaan bisa menambah banyak ilmu baru!',
      },
      {
        topic: 'Sehari-hari',
        q: 'Alat tulis yang menggunakan grafit dan tulisannya bisa dihapus dengan karet penghapus adalah?',
        options: ['Pensil', 'Spidol Permanen', 'Kuas Cat', 'Crayon Minyak'],
        info: 'Pensil sangat cocok dipakai belajar menulis dan menggambar sketsa.',
      },
      {
        topic: 'Bentuk',
        q: 'Bangun datar persegi (kotak) memiliki berapa sisi yang sama panjang?',
        options: ['4 sisi', '3 sisi', '5 sisi', '6 sisi'],
        info: 'Persegi memiliki 4 sisi sama panjang dan 4 sudut siku-siku.',
      },
      {
        topic: 'Bentuk',
        q: 'Bentuk benda seperti roda sepeda, uang koin, dan jam dinding bulat adalah?',
        options: ['Lingkaran', 'Segitiga', 'Persegi Panjang', 'Trapesium'],
        info: 'Lingkaran tidak memiliki sudut tajam sehingga bisa menggelinding mulus!',
      },
      {
        topic: 'Waktu',
        q: 'Hari apa yang datang tepat setelah hari Jumat?',
        options: ['Sabtu', 'Kamis', 'Minggu', 'Senin'],
        info: 'Jumat → Sabtu → Minggu (waktunya liburan akhir pekan!).',
      },
      {
        topic: 'Waktu',
        q: 'Bulan pertama dalam kalender Masehi setiap tahunnya adalah?',
        options: ['Januari', 'Februari', 'Desember', 'Maret'],
        info: 'Tahun baru selalu dimulai pada tanggal 1 Januari!',
      },
      {
        topic: 'Alam',
        q: 'Di mana Matahari terbenam pada sore hari?',
        options: ['Barat', 'Timur', 'Utara', 'Selatan'],
        info: 'Matahari terbit di Timur dan terbenam di Barat.',
      },
      {
        topic: 'Alam',
        q: 'Air laut jika dicicipi memiliki rasa apa?',
        options: ['Asin', 'Manis', 'Pedas', 'Pahit sekali'],
        info: 'Air laut mengandung banyak mineral garam terlarut.',
      },
      {
        topic: 'Alam',
        q: 'Hewan laut mana yang merupakan mamalia pintar, suka melompat, dan bersahabat dengan manusia?',
        options: ['Lumba-lumba', 'Ikan Lele', 'Belut', 'Ubur-ubur'],
        info: 'Lumba-lumba bernapas dengan paru-paru dan berkomunikasi pakai bunyi klik & siulan!',
      },
      {
        topic: 'Transportasi',
        q: 'Kendaraan roda dua yang digerakkan dengan cara dikayuh menggunakan kaki adalah?',
        options: ['Sepeda', 'Mobil', 'Helikopter', 'Perahu Motor'],
        info: 'Bersepeda sangat menyehatkan dan ramah lingkungan!',
      },
      {
        topic: 'Transportasi',
        q: 'Tempat pemberhentian dan keberangkatan pesawat terbang disebut?',
        options: ['Bandara', 'Pelabuhan', 'Terminal Bus', 'Halte'],
        info: 'Bandara = Bandar Udara, Pelabuhan = kapal laut, Stasiun = kereta api.',
      },
      {
        topic: 'Olahraga',
        q: 'Dalam olahraga renang, kita melakukannya di mana?',
        options: ['Di dalam air / kolam renang', 'Di lapangan rumput', 'Di meja pingpong', 'Di lintasan balap'],
        info: 'Berenang melatih hampir seluruh otot tubuh kita!',
      },
      {
        topic: 'Musik',
        q: 'Alat musik yang memiliki tuts warna hitam dan putih serta dimainkan dengan ditekan jari adalah?',
        options: ['Piano', 'Drum', 'Seruling', 'Gendang'],
        info: 'Piano standar memiliki 88 tuts (52 putih dan 36 hitam)!',
      },
      {
        topic: 'Musik',
        q: 'Alat musik berdawai yang biasanya memiliki 6 senar dan dimainkan dengan dipetik adalah?',
        options: ['Gitar', 'Terompet', 'Tamborin', 'Gong'],
        info: 'Gitar akustik sangat seru dimainkan sambil bernyanyi bareng di villa!',
      },
      {
        topic: 'Indonesia',
        q: 'Monumen tinggi di tengah Jakarta yang puncaknya berbentuk lidah api berlapis emas disebut?',
        options: ['Monas', 'Tugu Jogja', 'Jam Gadang', 'Jembatan Ampera'],
        info: 'Monas (Monumen Nasional) tingginya 132 meter!',
      },
      {
        topic: 'Indonesia',
        q: 'Kain bermotif khas Indonesia yang digambar menggunakan malam (lilin) dan canting disebut?',
        options: ['Batik', 'Sutra Cina', 'Denim', 'Wol'],
        info: 'Hari Batik Nasional diperingati setiap tanggal 2 Oktober!',
      },
      {
        topic: 'Hewan',
        q: 'Hewan apa yang terkenal memiliki belang hitam dan putih seperti kuda?',
        options: ['Zebra', 'Jerapah', 'Rusa', 'Kerbau'],
        info: 'Pola belang setiap zebra itu unik, mirip sidik jari manusia!',
      },
      {
        topic: 'Hewan',
        q: 'Burung berwarna merah muda (pink) yang sering terlihat berdiri dengan satu kaki adalah?',
        options: ['Flamingo', 'Merpati', 'Gagak', 'Bebek'],
        info: 'Warna pink flamingo berasal dari makanan udang kecil dan ganggang yang dimakannya!',
      },
      {
        topic: 'Tebak Seru',
        q: 'Benda apa yang semakin sering dipakai untuk mengeringkan, justru semakin basah?',
        options: ['Handuk', 'Payung', 'Batu', 'Kipas'],
        info: 'Handuk menyerap air saat mengeringkan badan, jadi handuknya makin basah! 😄',
      },
    ],

    medium: [
      {
        topic: 'Indonesia',
        q: 'Pulau terbesar di Indonesia (yang juga menjadi pulau terbesar ketiga di dunia) adalah?',
        options: ['Kalimantan', 'Jawa', 'Sumatra', 'Bali'],
        info: 'Pulau Kalimantan (Borneo) adalah pulau terbesar yang sebagian besar wilayahnya milik Indonesia.',
      },
      {
        topic: 'Luar Angkasa',
        q: 'Planet apa yang terkenal memiliki cincin indah paling mencolok di Tata Surya?',
        options: ['Saturnus', 'Mars', 'Venus', 'Merkurius'],
        info: 'Cincin Saturnus tersusun dari miliaran bongkahan es dan batu.',
      },
      {
        topic: 'Indonesia',
        q: 'Candi Buddha terbesar di dunia yang berada di Magelang, Jawa Tengah adalah?',
        options: ['Candi Borobudur', 'Candi Prambanan', 'Candi Mendut', 'Candi Muaro Jambi'],
        info: 'Candi Borobudur dibangun pada abad ke-9 oleh Dinasti Syailendra.',
      },
      {
        topic: 'Hewan',
        q: 'Hewan darat tercepat di dunia yang mampu berlari lebih dari 100 km/jam adalah?',
        options: ['Cheetah', 'Singa', 'Kuda', 'Serigala'],
        info: 'Cheetah bisa mencapai kecepatan hingga sekitar 110–120 km/jam!',
      },
      {
        topic: 'Kuliner',
        q: 'Rendang adalah masakan terkenal dunia yang berasal dari daerah mana?',
        options: ['Sumatra Barat (Minangkabau)', 'Jawa Timur', 'Sulawesi Selatan', 'Bali'],
        info: 'Rendang dari Minangkabau sering dinobatkan sebagai salah satu makanan terenak di dunia!',
      },
      {
        topic: 'Sains',
        q: 'Gas apa yang kita hirup dari udara agar manusia bisa bernapas?',
        options: ['Oksigen', 'Karbon Dioksida', 'Helium', 'Neon'],
        info: 'Kita menghirup oksigen (O₂) dan mengembuskan karbon dioksida (CO₂).',
      },
      {
        topic: 'Hewan',
        q: 'Komodo, kadal terbesar di dunia, hidup secara alami di provinsi mana di Indonesia?',
        options: ['Nusa Tenggara Timur', 'Papua', 'Kalimantan Barat', 'Aceh'],
        info: 'Taman Nasional Komodo berada di Provinsi Nusa Tenggara Timur (NTT).',
      },
      {
        topic: 'Geografi',
        q: 'Negara manakah yang dijuluki "Negeri Sakura"?',
        options: ['Jepang', 'Korea Selatan', 'Thailand', 'Tiongkok'],
        info: 'Bunga sakura bermekaran indah di Jepang setiap musim semi.',
      },
      {
        topic: 'Sains',
        q: 'Proses tumbuhan hijau membuat makanannya sendiri dengan bantuan sinar matahari disebut?',
        options: ['Fotosintesis', 'Respirasi', 'Evaporasi', 'Gravitasi'],
        info: 'Fotosintesis menghasilkan glukosa dan melepaskan oksigen ke udara.',
      },
      {
        topic: 'Indonesia',
        q: 'Tanggal berapa Indonesia memproklamasikan kemerdekaannya?',
        options: ['17 Agustus 1945', '28 Oktober 1928', '10 November 1945', '1 Juni 1945'],
        info: 'Proklamasi dibacakan oleh Ir. Soekarno didampingi Drs. Moh. Hatta.',
      },
      {
        topic: 'Hewan',
        q: 'Hewan apa yang merupakan mamalia laut terbesar yang pernah hidup di Bumi?',
        options: ['Paus Biru', 'Hiu Paus', 'Lumba-lumba', 'Singa Laut'],
        info: 'Paus biru panjangnya bisa mencapai 30 meter — sepanjang 3 bus!',
      },
      {
        topic: 'Waktu',
        q: 'Dalam 1 jam, ada berapa menit?',
        options: ['60 menit', '30 menit', '100 menit', '45 menit'],
        info: '1 jam = 60 menit, dan 1 menit = 60 detik.',
      },
      {
        topic: 'Luar Angkasa',
        q: 'Planet apa yang dijuluki "Planet Merah" karena permukaannya berwarna kemerahan?',
        options: ['Mars', 'Jupiter', 'Neptunus', 'Uranus'],
        info: 'Warna merah Mars berasal dari debu besi oksida (karat) di tanahnya.',
      },
      {
        topic: 'Budaya',
        q: 'Tari Kecak yang terkenal dengan seruan "Cak! Cak! Cak!" berasal dari daerah mana?',
        options: ['Bali', 'Yogyakarta', 'Maluku', 'Lampung'],
        info: 'Tari Kecak biasa dipentaskan saat matahari terbenam di Bali.',
      },
      {
        topic: 'Tubuh',
        q: 'Organ tubuh manusia yang bertugas memompa darah ke seluruh tubuh adalah?',
        options: ['Jantung', 'Paru-paru', 'Lambung', 'Ginjal'],
        info: 'Jantung manusia berdetak sekitar 100.000 kali setiap hari!',
      },
      {
        topic: 'Geografi',
        q: 'Apa nama benua terbesar di dunia?',
        options: ['Asia', 'Afrika', 'Eropa', 'Australia'],
        info: 'Indonesia berada di kawasan Asia Tenggara, bagian dari Benua Asia.',
      },
      {
        topic: 'Indonesia',
        q: 'Apa nama mata uang resmi negara Indonesia?',
        options: ['Rupiah', 'Ringgit', 'Baht', 'Yen'],
        info: 'Rupiah (IDR) adalah mata uang resmi Indonesia sejak tahun 1946.',
      },
      {
        topic: 'Hewan',
        q: 'Hewan apa yang bisa mengubah warna kulitnya untuk berkamuflase?',
        options: ['Bunglon', 'Cicak', 'Tokek', 'Buaya'],
        info: 'Bunglon mengubah warna kulitnya untuk menyesuaikan lingkungan dan suasana hati.',
      },
      {
        topic: 'Kuliner',
        q: 'Pempek dan kuah cuko adalah makanan khas dari kota mana?',
        options: ['Palembang', 'Medan', 'Makassar', 'Semarang'],
        info: 'Pempek Palembang biasanya dibuat dari daging ikan dan tepung tapioka.',
      },
      {
        topic: 'Olahraga',
        q: 'Berapa jumlah pemain inti dalam satu tim bola basket di lapangan?',
        options: ['5 orang', '6 orang', '7 orang', '11 orang'],
        info: 'Basket 5 lawan 5, Voli 6 lawan 6, dan Sepak Bola 11 lawan 11.',
      },
      {
        topic: 'Sains',
        q: 'Benda logam seperti paku besi bisa ditarik oleh benda apa?',
        options: ['Magnet', 'Kaca', 'Kayu', 'Karet'],
        info: 'Magnet memiliki kutub Utara dan Selatan yang menarik bahan feromagnetik seperti besi.',
      },
      {
        topic: 'Geografi',
        q: 'Menara Eiffel yang sangat terkenal terletak di kota mana?',
        options: ['Paris', 'London', 'Roma', 'Madrid'],
        info: 'Menara Eiffel adalah ikon kota Paris, ibu kota Prancis.',
      },
      {
        topic: 'Indonesia',
        q: 'Danau vulkanik terbesar di Indonesia yang berada di Sumatra Utara adalah?',
        options: ['Danau Toba', 'Danau Singkarak', 'Danau Poso', 'Danau Sentani'],
        info: 'Di tengah Danau Toba terdapat Pulau Samosir yang indah!',
      },
      {
        topic: 'Hewan',
        q: 'Kelelawar adalah satu-satunya mamalia yang bisa melakukan apa?',
        options: ['Terbang sejati', 'Bertelur di air', 'Bernapas dengan insang', 'Hidup tanpa oksigen'],
        info: 'Kelelawar aktif di malam hari dan menggunakan ekolokasi untuk navigasi.',
      },
      {
        topic: 'Warna',
        q: 'Jika warna merah dan biru dicampur, akan menghasilkan warna apa?',
        options: ['Ungu', 'Hijau', 'Oranye', 'Kuning'],
        info: 'Merah + Biru = Ungu!',
      },
      {
        topic: 'Geografi',
        q: 'Hewan kanguru dan koala adalah hewan khas dari negara mana?',
        options: ['Australia', 'Brasil', 'Kanada', 'Mesir'],
        info: 'Kanguru dan koala adalah hewan berkantung (marsupial) khas Australia.',
      },
      {
        topic: 'Indonesia',
        q: 'Siapakah Presiden pertama Republik Indonesia?',
        options: ['Ir. Soekarno', 'Soeharto', 'B.J. Habibie', 'Moh. Hatta'],
        info: 'Ir. Soekarno adalah Presiden pertama dan Drs. Moh. Hatta Wakil Presiden pertama.',
      },
      {
        topic: 'Sains',
        q: 'Mengapa benda yang dilempar ke atas selalu jatuh kembali ke tanah?',
        options: ['Karena gaya gravitasi Bumi', 'Karena angin kencang', 'Karena cahaya matahari', 'Karena gaya magnet'],
        info: 'Gravitasi Bumi menarik semua benda menuju pusat Bumi.',
      },
      {
        topic: 'Kuliner',
        q: 'Gudeg yang manis dan terbuat dari nangka muda adalah makanan khas dari daerah mana?',
        options: ['Yogyakarta', 'Surabaya', 'Bandung', 'Manado'],
        info: 'Gudeg Jogja dimasak berjam-jam dengan santan dan gula aren!',
      },
      {
        topic: 'Luar Angkasa',
        q: 'Berapa banyak planet utama dalam Tata Surya kita saat ini?',
        options: ['8 planet', '7 planet', '9 planet', '10 planet'],
        info: 'Merkurius, Venus, Bumi, Mars, Jupiter, Saturnus, Uranus, dan Neptunus.',
      },
      {
        topic: 'Musik',
        q: 'Alat musik Sasando yang dipetik dan memiliki wadah daun lontar berasal dari mana?',
        options: ['Nusa Tenggara Timur (Pulau Rote)', 'Sumatra Utara', 'Kalimantan Timur', 'Aceh'],
        info: 'Sasando berasal dari Pulau Rote, NTT, dan suaranya mirip harpa!',
      },
      {
        topic: 'Waktu',
        q: 'Bulan apakah yang memiliki jumlah hari paling sedikit dalam setahun?',
        options: ['Februari', 'April', 'Juni', 'November'],
        info: 'Februari punya 28 hari, atau 29 hari pada tahun kabisat.',
      },
      {
        topic: 'Sains',
        q: 'Pada suhu berapa derajat Celsius air murni mulai mendidih di permukaan laut?',
        options: ['100°C', '50°C', '75°C', '200°C'],
        info: 'Air membeku pada 0°C dan mendidih pada 100°C (pada tekanan 1 atm).',
      },
      {
        topic: 'Indonesia',
        q: 'Rumah Gadang yang atapnya melengkung runcing seperti tanduk kerbau berasal dari?',
        options: ['Sumatra Barat', 'Jawa Tengah', 'Papua', 'Sulawesi Utara'],
        info: 'Rumah Gadang adalah rumah adat masyarakat Minangkabau.',
      },
      {
        topic: 'Hewan',
        q: 'Burung Cenderawasih yang dijuluki "Burung Surga" berasal dari wilayah mana?',
        options: ['Papua', 'Sumatra', 'Jawa', 'Kalimantan'],
        info: 'Cenderawasih memiliki bulu warna-warni yang sangat menawan.',
      },
      {
        topic: 'Indonesia',
        q: 'Candi Hindu terbesar di Indonesia yang berada di perbatasan Yogyakarta dan Jawa Tengah adalah?',
        options: ['Candi Prambanan', 'Candi Borobudur', 'Candi Penataran', 'Candi Tikus'],
        info: 'Candi Prambanan juga dikenal dengan legenda Roro Jonggrang!',
      },
      {
        topic: 'Indonesia',
        q: 'Destinasi wisata bahari kelas dunia dengan gugusan pulau karst di Papua Barat Daya bernama?',
        options: ['Raja Ampat', 'Pulau Seribu', 'Karimunjawa', 'Pulau Weh'],
        info: 'Raja Ampat punya keanekaragaman terumbu karang terkaya di dunia!',
      },
      {
        topic: 'Indonesia',
        q: 'Tari Saman yang terkenal dengan gerakan tepuk tangan dan bahu super kompak berasal dari?',
        options: ['Aceh', 'Bali', 'Papua', 'Sulawesi Selatan'],
        info: 'Tari Saman dijuluki "Tarian Seribu Tangan" dan diakui UNESCO!',
      },
      {
        topic: 'Indonesia',
        q: 'Rumah adat berbentuk bundar beratap jerami dari daerah pegunungan Papua disebut?',
        options: ['Honai', 'Joglo', 'Tongkonan', 'Limas'],
        info: 'Bentuk Honai yang bulat dan mungil dirancang untuk menjaga kehangatan di pegunungan.',
      },
      {
        topic: 'Indonesia',
        q: 'Jembatan ikonik berwarna merah yang melintasi Sungai Musi di Palembang bernama?',
        options: ['Jembatan Ampera', 'Jembatan Suramadu', 'Jembatan Barito', 'Jembatan Barelang'],
        info: 'Ampera adalah singkatan dari Amanat Penderitaan Rakyat.',
      },
      {
        topic: 'Indonesia',
        q: 'Kota di Jawa Barat yang dijuluki "Kota Hujan" karena curah hujannya sangat tinggi adalah?',
        options: ['Bogor', 'Cirebon', 'Bekasi', 'Garut'],
        info: 'Di Bogor juga ada Kebun Raya Bogor yang luas dan sejuk!',
      },
      {
        topic: 'Indonesia',
        q: 'Kota di Jawa Timur yang dijuluki "Kota Pahlawan" adalah?',
        options: ['Surabaya', 'Malang', 'Kediri', 'Madiun'],
        info: 'Pertempuran heroik 10 November 1945 terjadi di Surabaya!',
      },
      {
        topic: 'Indonesia',
        q: 'Menara jam ikonik bernama "Jam Gadang" terletak di kota mana di Sumatra Barat?',
        options: ['Bukittinggi', 'Padang', 'Pekanbaru', 'Medan'],
        info: 'Uniknya, angka 4 Romawi di Jam Gadang ditulis "IIII", bukan "IV"!',
      },
      {
        topic: 'Indonesia',
        q: 'Gunung berapi aktif di Jawa Timur yang terkenal dengan lautan pasir dan pemandangan matahari terbitnya adalah?',
        options: ['Gunung Bromo', 'Gunung Merapi', 'Gunung Agung', 'Gunung Tangkuban Perahu'],
        info: 'Gunung Bromo berada di kawasan Taman Nasional Bromo Tengger Semeru.',
      },
      {
        topic: 'Kuliner',
        q: 'Makanan pokok khas Maluku dan Papua yang terbuat dari sagu dan bertekstur kenyal seperti lem adalah?',
        options: ['Papeda', 'Tinutuan', 'Ketoprak', 'Lontong'],
        info: 'Papeda paling nikmat disantap bersama ikan kuah kuning yang segar!',
      },
      {
        topic: 'Kuliner',
        q: 'Sup daging khas Jawa Timur yang kuahnya berwarna hitam pekat karena bumbu kluwek disebut?',
        options: ['Rawon', 'Soto Betawi', 'Coto Makassar', 'Bakmi Jawa'],
        info: 'Rawon pernah dinobatkan sebagai salah satu sup terenak di dunia!',
      },
      {
        topic: 'Kuliner',
        q: 'Makanan khas Betawi (Jakarta) yang terbuat dari beras ketan, telur bebek, ebi, dan serundeng kelapa adalah?',
        options: ['Kerak Telor', 'Sate Lilit', 'Mi Aceh', 'Gado-gado'],
        info: 'Kerak telor dimasak di atas tungku arang sampai wangi dan renyah!',
      },
      {
        topic: 'Kuliner',
        q: 'Kue berwarna kuning bersarang lembut bernama "Bika Ambon" justru merupakan oleh-oleh khas kota mana?',
        options: ['Medan', 'Ambon', 'Makassar', 'Manado'],
        info: 'Meski namanya Bika Ambon, kue ini terkenal lahir dan dijual pertama di Jalan Ambon, Medan!',
      },
      {
        topic: 'Kuliner',
        q: 'Makanan khas Jepang berupa nasi gulung dengan rumput laut (nori) dan potongan ikan atau sayuran adalah?',
        options: ['Sushi', 'Ramen', 'Bibimbap', 'Pad Thai'],
        info: 'Nasi sushi dibumbui sedikit cuka beras agar rasanya segar dan gurih.',
      },
      {
        topic: 'Dongeng',
        q: 'Legenda rakyat Sumatra Barat tentang anak durhaka yang dikutuk menjadi batu di pinggir pantai adalah?',
        options: ['Malin Kundang', 'Sangkuriang', 'Timun Mas', 'Jaka Tarub'],
        info: 'Batu Malin Kundang menjadi kisah terkenal di Pantai Air Manis, Padang.',
      },
      {
        topic: 'Dongeng',
        q: 'Legenda asal-usul Gunung Tangkuban Perahu di Jawa Barat dikaitkan dengan tokoh bernama?',
        options: ['Sangkuriang', 'Bandung Bondowoso', 'Bawang Merah', 'Lutung Kasarung'],
        info: 'Konon perahu yang ditendang Sangkuriang terbalik dan menjadi gunung!',
      },
      {
        topic: 'Hewan',
        q: 'Hewan laut mana yang jantannya (bukan betinanya) yang hamil dan melahirkan anak-anaknya?',
        options: ['Kuda Laut', 'Hiu Martil', 'Penyu Hijau', 'Ikan Badut'],
        info: 'Kuda laut jantan punya kantong di perut untuk mengerami telur hingga menetas!',
      },
      {
        topic: 'Hewan',
        q: 'Burung apa yang paling besar di dunia dan tidak bisa terbang, tetapi bisa berlari sangat cepat?',
        options: ['Burung Unta', 'Burung Elang', 'Burung Merak', 'Burung Pelikan'],
        info: 'Burung unta bisa berlari sampai 70 km/jam dan telurnya adalah telur terbesar di dunia!',
      },
      {
        topic: 'Hewan',
        q: 'Hewan apa yang mampu tidur sambil berdiri dan sering dimanfaatkan manusia untuk berkuda?',
        options: ['Kuda', 'Kucing', 'Anjing', 'Monyet'],
        info: 'Kuda punya mekanisme kunci di sendi kaki agar tidak jatuh saat tidur berdiri!',
      },
      {
        topic: 'Hewan',
        q: 'Ikan apa yang terkenal karena warna oranye bergaris putih seperti tokoh film "Finding Nemo"?',
        options: ['Ikan Badut (Clownfish)', 'Ikan Cupang', 'Ikan Salmon', 'Ikan Tongkol'],
        info: 'Ikan badut hidup bersimbiosis di antara tentakel anemon laut.',
      },
      {
        topic: 'Hewan',
        q: 'Hewan pemakan daun eukaliptus dari Australia yang bisa tidur hingga 18–20 jam sehari adalah?',
        options: ['Koala', 'Kanguru', 'Wombat', 'Platipus'],
        info: 'Daun eukaliptus rendah kalori, jadi koala banyak tidur untuk menghemat energi!',
      },
      {
        topic: 'Sains',
        q: 'Alat yang digunakan untuk menentukan arah mata angin (Utara, Selatan, Timur, Barat) adalah?',
        options: ['Kompas', 'Mikroskop', 'Stetoskop', 'Teleskop'],
        info: 'Jarum kompas selalu menunjuk ke arah utara magnet Bumi.',
      },
      {
        topic: 'Sains',
        q: 'Alat optik yang digunakan dokter atau ilmuwan untuk melihat benda super kecil seperti bakteri adalah?',
        options: ['Mikroskop', 'Teropong Bintang', 'Kaca Spion', 'Periskop'],
        info: 'Mikroskop bisa memperbesar objek hingga ratusan bahkan ribuan kali!',
      },
      {
        topic: 'Sains',
        q: 'Peristiwa alam ketika Bulan berada tepat di antara Matahari dan Bumi sehingga cahaya Matahari tertutup disebut?',
        options: ['Gerhana Matahari', 'Gerhana Bulan', 'Aurora', 'Hujan Meteor'],
        info: 'Saat gerhana matahari total, langit siang bisa gelap sejenak seperti malam!',
      },
      {
        topic: 'Sains',
        q: 'Pelangi muncul di langit karena cahaya matahari mengalami pembiasan dan penguraian oleh apa?',
        options: ['Tetesan air hujan', 'Debu jalanan', 'Asap awan', 'Angin kencang'],
        info: 'Itulah sebabnya pelangi sering muncul saat hujan rintik-rintik sambil ada matahari!',
      },
      {
        topic: 'Luar Angkasa',
        q: 'Apa nama satelit alami yang mengorbit mengelilingi Bumi?',
        options: ['Bulan', 'Phobos', 'Titan', 'Europa'],
        info: 'Gravitasi Bulan juga memengaruhi pasang surut air laut di Bumi.',
      },
      {
        topic: 'Luar Angkasa',
        q: 'Planet terdekat dari Matahari dalam Tata Surya kita adalah?',
        options: ['Merkurius', 'Venus', 'Bumi', 'Mars'],
        info: 'Merkurius hanya butuh 88 hari Bumi untuk satu kali mengelilingi Matahari!',
      },
      {
        topic: 'Geografi',
        q: 'Bangunan megah bersejarah di India yang dibangun dari marmer putih sebagai tanda cinta adalah?',
        options: ['Taj Mahal', 'Angkor Wat', 'Colosseum', 'Machu Picchu'],
        info: 'Taj Mahal terletak di kota Agra, India, dan termasuk 7 Keajaiban Dunia Baru.',
      },
      {
        topic: 'Geografi',
        q: 'Patung Liberty yang terkenal memegang obor merupakan ikon kota mana di Amerika Serikat?',
        options: ['New York', 'Los Angeles', 'Chicago', 'Miami'],
        info: 'Patung Liberty sebenarnya adalah hadiah persahabatan dari Prancis untuk Amerika Serikat!',
      },
      {
        topic: 'Geografi',
        q: 'Negara tetangga Indonesia yang terkenal dengan patung singa berbadan ikan "Merlion" adalah?',
        options: ['Singapura', 'Malaysia', 'Thailand', 'Filipina'],
        info: 'Merlion adalah gabungan kata Mermaid (putri duyung) dan Lion (singa).',
      },
      {
        topic: 'Geografi',
        q: 'Tembok raksasa kuno sepanjang ribuan kilometer yang sangat terkenal terletak di negara mana?',
        options: ['Tiongkok (China)', 'Jepang', 'Rusia', 'Turki'],
        info: 'Tembok Besar Tiongkok dibangun selama berabad-abad untuk pertahanan kekaisaran.',
      },
      {
        topic: 'Geografi',
        q: 'Negara di Asia Tenggara yang dijuluki "Negeri Gajah Putih" adalah?',
        options: ['Thailand', 'Vietnam', 'Kamboja', 'Laos'],
        info: 'Gajah putih dianggap sebagai simbol kehormatan dan keberuntungan di Thailand.',
      },
      {
        topic: 'Olahraga',
        q: 'Berapa jumlah pemain inti dalam satu tim bola voli yang bermain di lapangan?',
        options: ['6 orang', '5 orang', '7 orang', '9 orang'],
        info: 'Satu tim voli menurunkan 6 pemain inti di lapangan.',
      },
      {
        topic: 'Olahraga',
        q: 'Permainan papan strategi dengan 64 petak hitam-putih serta bidak Raja, Ratu, Benteng, dan Kuda adalah?',
        options: ['Catur', 'Halma', 'Monopoli', 'Ludo'],
        info: 'Tujuan permainan catur adalah melakukan sekakmat (checkmate) pada Raja lawan!',
      },
      {
        topic: 'Olahraga',
        q: 'Olahraga bela diri tradisional asli Indonesia yang sudah diakui UNESCO adalah?',
        options: ['Pencak Silat', 'Karate', 'Taekwondo', 'Judo'],
        info: 'Pencak Silat memadukan seni gerak, olahraga, dan bela diri khas Nusantara.',
      },
      {
        topic: 'Tubuh',
        q: 'Organ tubuh manusia yang berfungsi utama untuk bernapas dan menukar oksigen adalah?',
        options: ['Paru-paru', 'Hati', 'Usus', 'Limpa'],
        info: 'Kita memiliki sepasang paru-paru di dalam rongga dada.',
      },
      {
        topic: 'Tubuh',
        q: 'Berapa jumlah gigi susu pada anak-anak secara normal sebelum digantikan gigi tetap?',
        options: ['20 gigi', '32 gigi', '12 gigi', '40 gigi'],
        info: 'Anak-anak punya 20 gigi susu, sedangkan orang dewasa punya hingga 32 gigi tetap!',
      },
      {
        topic: 'Waktu',
        q: 'Dalam 1 hari penuh (siang dan malam), ada berapa jam?',
        options: ['24 jam', '12 jam', '36 jam', '48 jam'],
        info: 'Bumi berputar satu kali pada porosnya (rotasi) dalam waktu sekitar 24 jam.',
      },
      {
        topic: 'Budaya',
        q: 'Pertunjukan boneka bayangan tradisional dari Jawa yang dimainkan oleh seorang dalang disebut?',
        options: ['Wayang Kulit', 'Reog', 'Barongsai', 'Ondel-ondel'],
        info: 'Wayang kulit biasanya diiringi alunan musik gamelan yang merdu.',
      },
      {
        topic: 'Budaya',
        q: 'Boneka raksasa setinggi sekitar 2,5 meter yang menjadi ikon budaya Betawi Jakarta adalah?',
        options: ['Ondel-ondel', 'Barong', 'Sigale-gale', 'Ogoh-ogoh'],
        info: 'Ondel-ondel biasanya tampil berpasangan laki-laki dan perempuan di acara meriah.',
      },
      {
        topic: 'Teknologi',
        q: 'Singkatan "Wi-Fi" di HP atau laptop digunakan untuk menghubungkan perangkat ke apa?',
        options: ['Jaringan internet tanpa kabel', 'Charger baterai', 'Lampu senter', 'Kartu memori'],
        info: 'Wi-Fi mengirimkan data melalui gelombang radio tanpa perlu kabel LAN!',
      },
      {
        topic: 'Musik',
        q: 'Lagu anak-anak "Balonku Ada Lima" menyebutkan balon warna apa yang meletus "DOR!"?',
        options: ['Hijau', 'Merah muda', 'Kuning', 'Biru'],
        info: '"Meletus balon hijau, DOR! Hatiku sangat kacau~" 🎈',
      },
      {
        topic: 'Tebak Seru',
        q: 'Jika kamu ikut lomba lari dan berhasil menyalip orang di posisi ke-2, sekarang kamu di posisi ke berapa?',
        options: ['Posisi ke-2', 'Posisi ke-1', 'Posisi ke-3', 'Posisi terakhir'],
        info: 'Kamu mengambil alih posisi orang ke-2, bukan orang ke-1! Banyak yang suka terjebak nih 😄',
      },
      {
        topic: 'Tebak Seru',
        q: 'Manakah yang lebih berat: 1 kilogram kapas atau 1 kilogram besi?',
        options: ['Sama beratnya (sama-sama 1 kg)', '1 kg besi lebih berat', '1 kg kapas lebih berat', 'Tergantung warnanya'],
        info: 'Keduanya sama-sama 1 kilogram — hanya ukurannya saja yang berbeda! 😄',
      },
    ],

    hard: [
      {
        topic: 'Luar Angkasa',
        q: 'Planet apakah yang ukurannya paling besar di Tata Surya kita?',
        options: ['Jupiter', 'Saturnus', 'Neptunus', 'Uranus'],
        info: 'Jupiter begitu besar hingga lebih dari 1.300 Bumi bisa masuk ke dalamnya!',
      },
      {
        topic: 'Geografi',
        q: 'Samudra terluas dan terdalam di permukaan Bumi adalah?',
        options: ['Samudra Pasifik', 'Samudra Atlantik', 'Samudra Hindia', 'Samudra Arktik'],
        info: 'Palung Mariana di Samudra Pasifik kedalamannya hampir 11 kilometer!',
      },
      {
        topic: 'Indonesia',
        q: 'Apa nama gunung tertinggi di Indonesia yang puncaknya bisa bersalju?',
        options: ['Puncak Jaya (Carstensz)', 'Gunung Semeru', 'Gunung Rinjani', 'Gunung Kerinci'],
        info: 'Puncak Jaya di Papua memiliki ketinggian 4.884 meter di atas permukaan laut!',
      },
      {
        topic: 'Sains',
        q: 'Unsur kimia apakah yang memiliki simbol "Au" (Aurum) pada tabel periodik?',
        options: ['Emas', 'Perak', 'Aluminium', 'Tembaga'],
        info: 'Emas punya simbol Au, Perak Ag, Besi Fe, dan Tembaga Cu.',
      },
      {
        topic: 'Geografi',
        q: 'Apa ibu kota negara Australia?',
        options: ['Canberra', 'Sydney', 'Melbourne', 'Perth'],
        info: 'Banyak yang mengira Sydney, padahal ibu kota resmi Australia adalah Canberra!',
      },
      {
        topic: 'Luar Angkasa',
        q: 'Planet manakah yang paling panas di Tata Surya karena efek rumah kaca ekstrem?',
        options: ['Venus', 'Merkurius', 'Mars', 'Jupiter'],
        info: 'Meski Merkurius lebih dekat ke Matahari, atmosfer tebal Venus menjadikannya terpanas (~465°C)!',
      },
      {
        topic: 'Indonesia',
        q: 'Sungai terpanjang di Indonesia yang berada di Kalimantan Barat adalah?',
        options: ['Sungai Kapuas', 'Sungai Bengawan Solo', 'Sungai Musi', 'Sungai Mahakam'],
        info: 'Sungai Kapuas panjangnya sekitar 1.143 kilometer!',
      },
      {
        topic: 'Sejarah',
        q: 'Pada tanggal berapa Sumpah Pemuda diikrarkan oleh para pemuda Indonesia?',
        options: ['28 Oktober 1928', '20 Mei 1908', '17 Agustus 1945', '10 November 1945'],
        info: 'Satu tanah air, satu bangsa, dan menjunjung bahasa persatuan: Bahasa Indonesia.',
      },
      {
        topic: 'Sains',
        q: 'Berapa jumlah tulang kira-kira pada tubuh manusia dewasa?',
        options: ['206 tulang', '106 tulang', '312 tulang', '150 tulang'],
        info: 'Bayi lahir dengan sekitar 270 tulang yang sebagian menyatu jadi 206 saat dewasa.',
      },
      {
        topic: 'Geografi',
        q: 'Gunung tertinggi di dunia di atas permukaan laut adalah?',
        options: ['Gunung Everest', 'Gunung Kilimanjaro', 'Gunung Fuji', 'Gunung Elbrus'],
        info: 'Gunung Everest di pegunungan Himalaya tingginya sekitar 8.848 meter!',
      },
      {
        topic: 'Sains',
        q: 'Kecepatan cahaya di ruang hampa kira-kira adalah?',
        options: ['300.000 km/detik', '30.000 km/detik', '3.000 km/detik', '300 km/detik'],
        info: 'Cahaya dari Matahari butuh sekitar 8 menit 20 detik untuk sampai ke Bumi!',
      },
      {
        topic: 'Hewan',
        q: 'Hewan darat apa yang memiliki lidah lebih panjang daripada tubuhnya sendiri?',
        options: ['Bunglon', 'Katak', 'Trenggiling', 'Jerapah'],
        info: 'Lidah bunglon bisa melesat hingga 1,5–2 kali panjang tubuhnya untuk menangkap serangga!',
      },
      {
        topic: 'Indonesia',
        q: 'Selat apakah yang memisahkan Pulau Jawa dan Pulau Sumatra?',
        options: ['Selat Sunda', 'Selat Bali', 'Selat Makassar', 'Selat Malaka'],
        info: 'Di Selat Sunda juga terdapat Gunung Anak Krakatau yang terkenal.',
      },
      {
        topic: 'Budaya',
        q: 'Siapakah pahlawan emansipasi wanita Indonesia yang menulis kumpulan surat "Habis Gelap Terbitlah Terang"?',
        options: ['R.A. Kartini', 'Cut Nyak Dien', 'Dewi Sartika', 'Martha Christina Tiahahu'],
        info: 'Hari Kartini diperingati setiap tanggal 21 April.',
      },
      {
        topic: 'Geografi',
        q: 'Gurun pasir panas terluas di dunia yang berada di Benua Afrika adalah?',
        options: ['Gurun Sahara', 'Gurun Gobi', 'Gurun Kalahari', 'Gurun Atacama'],
        info: 'Luas Gurun Sahara hampir sama dengan luas seluruh negara Amerika Serikat!',
      },
      {
        topic: 'Sains',
        q: 'Vitamin apa yang banyak dibantu pembentukannya oleh sinar matahari pagi di kulit kita?',
        options: ['Vitamin D', 'Vitamin C', 'Vitamin K', 'Vitamin B12'],
        info: 'Vitamin D sangat penting untuk membantu penyerapan kalsium bagi tulang.',
      },
      {
        topic: 'Indonesia',
        q: 'Bunga raksasa langka yang tumbuh di hutan Bengkulu dan Sumatra adalah?',
        options: ['Rafflesia arnoldii', 'Anggrek Hitam', 'Edelweiss Jawa', 'Melati Putih'],
        info: 'Diameter bunga Rafflesia arnoldii bisa mencapai lebih dari 1 meter!',
      },
      {
        topic: 'Luar Angkasa',
        q: 'Apa nama galaksi tempat Bumi dan Tata Surya kita berada?',
        options: ['Bima Sakti (Milky Way)', 'Andromeda', 'Sombrero', 'Triangulum'],
        info: 'Galaksi Bima Sakti berisi ratusan miliar bintang!',
      },
      {
        topic: 'Sejarah',
        q: 'Piramida Agung Giza yang merupakan salah satu keajaiban dunia kuno berada di negara mana?',
        options: ['Mesir', 'Yunani', 'Meksiko', 'Irak'],
        info: 'Piramida Giza dibangun sekitar 4.500 tahun yang lalu di dekat Kairo, Mesir.',
      },
      {
        topic: 'Sains',
        q: 'Bagian darah manusia yang bertugas membawa oksigen ke seluruh tubuh adalah?',
        options: ['Sel darah merah (Eritrosit)', 'Sel darah putih (Leukosit)', 'Keping darah (Trombosit)', 'Plasma darah'],
        info: 'Warna merahnya berasal dari protein hemoglobin yang mengikat oksigen.',
      },
      {
        topic: 'Indonesia',
        q: 'Berapa jumlah zona waktu resmi di Indonesia (WIB, WITA, WIT)?',
        options: ['3 zona waktu', '2 zona waktu', '4 zona waktu', '1 zona waktu'],
        info: 'WIB (UTC+7), WITA (UTC+8), dan WIT (UTC+9).',
      },
      {
        topic: 'Geografi',
        q: 'Negara manakah yang memiliki jumlah penduduk terbanyak di dunia saat ini?',
        options: ['India', 'Amerika Serikat', 'Indonesia', 'Rusia'],
        info: 'India telah melampaui Tiongkok sebagai negara berpenduduk terbanyak (>1,4 miliar jiwa).',
      },
      {
        topic: 'Olahraga',
        q: 'Berapa tahun sekali ajang Olimpiade Musim Panas biasanya diselenggarakan?',
        options: ['4 tahun sekali', '2 tahun sekali', '5 tahun sekali', '3 tahun sekali'],
        info: 'Olimpiade digelar setiap 4 tahun sekali, sama seperti Piala Dunia FIFA.',
      },
      {
        topic: 'Hewan',
        q: 'Berapa jumlah jantung yang dimiliki oleh seekor gurita?',
        options: ['3 jantung', '1 jantung', '2 jantung', '4 jantung'],
        info: '2 jantung memompa darah ke insang, dan 1 jantung memompa ke seluruh tubuh!',
      },
      {
        topic: 'Indonesia',
        q: 'Kerajaan Hindu-Buddha terbesar di Nusantara yang terkenal dengan Sumpah Palapa Patih Gajah Mada adalah?',
        options: ['Majapahit', 'Sriwijaya', 'Kutai', 'Tarumanegara'],
        info: 'Kerajaan Majapahit mencapai puncak kejayaannya di bawah Raja Hayam Wuruk.',
      },
      {
        topic: 'Sains',
        q: 'Alat yang digunakan untuk mengukur tekanan udara (sering dipakai memprediksi cuaca) disebut?',
        options: ['Barometer', 'Termometer', 'Speedometer', 'Higrometer'],
        info: 'Termometer mengukur suhu, Higrometer kelembapan, Barometer tekanan udara!',
      },
      {
        topic: 'Geografi',
        q: 'Apa ibu kota negara Korea Selatan?',
        options: ['Seoul', 'Busan', 'Tokyo', 'Taipei'],
        info: 'Seoul adalah kota metropolitan besar yang dilalui Sungai Han.',
      },
      {
        topic: 'Musik',
        q: 'Berapa jumlah nada dasar dalam tangga nada diatonis mayor (Do-Re-Mi-Fa-Sol-La-Si)?',
        options: ['7 nada', '5 nada', '8 nada', '12 nada'],
        info: 'Do, Re, Mi, Fa, Sol, La, Si — lalu kembali ke Do tinggi (oktaf).',
      },
      {
        topic: 'Sains',
        q: 'Apa rumus kimia dari air murni?',
        options: ['H₂O', 'CO₂', 'NaCl', 'O₂'],
        info: 'Setiap molekul air terdiri dari 2 atom Hidrogen (H) dan 1 atom Oksigen (O).',
      },
      {
        topic: 'Indonesia',
        q: 'Kota manakah di Indonesia yang dilewati garis Khatulistiwa dan memiliki Tugu Khatulistiwa?',
        options: ['Pontianak', 'Banjarmasin', 'Balikpapan', 'Samarinda'],
        info: 'Di Pontianak, saat kulminasi matahari, bayangan benda bisa hilang sesaat!',
      },
      {
        topic: 'Geografi',
        q: 'Hutan hujan tropis terbesar di dunia yang dijuluki "Paru-Paru Dunia" adalah?',
        options: ['Hutan Amazon', 'Hutan Kongo', 'Hutan Taiga', 'Hutan Daintree'],
        info: 'Hutan Amazon berada di Amerika Selatan, sebagian besar di negara Brasil.',
      },
      {
        topic: 'Sejarah',
        q: 'Siapakah penemu lampu pijar listrik yang terkenal mematenkan ribuan penemuan?',
        options: ['Thomas Alva Edison', 'Alexander Graham Bell', 'Isaac Newton', 'Albert Einstein'],
        info: 'Thomas Alva Edison menyempurnakan lampu pijar praktis pada tahun 1879.',
      },
      {
        topic: 'Sains',
        q: 'Bunyi tidak dapat merambat melalui ruang apakah?',
        options: ['Ruang hampa udara (luar angkasa)', 'Air laut', 'Besi baja', 'Kayu padat'],
        info: 'Bunyi butuh medium (padat, cair, atau gas) untuk merambat. Di luar angkasa sunyi senyap!',
      },
      {
        topic: 'Geografi',
        q: 'Apa nama sungai terpanjang di Benua Afrika (salah satu terpanjang di dunia)?',
        options: ['Sungai Nil', 'Sungai Amazon', 'Sungai Yangtze', 'Sungai Mississippi'],
        info: 'Sungai Nil mengalir sepanjang lebih dari 6.600 km melewati 11 negara di Afrika.',
      },
      {
        topic: 'Indonesia',
        q: 'Apa nama selat yang memisahkan Pulau Jawa dan Pulau Bali?',
        options: ['Selat Bali', 'Selat Lombok', 'Selat Madura', 'Selat Sunda'],
        info: 'Penyeberangan feri Ketapang–Gilimanuk melintasi Selat Bali.',
      },
      {
        topic: 'Sains',
        q: 'Unsur kimia apakah yang memiliki simbol "Fe" (Ferrum) pada tabel periodik?',
        options: ['Besi', 'Perak', 'Timah', 'Tembaga'],
        info: 'Besi (Fe) banyak dipakai untuk konstruksi dan juga ada di hemoglobin darah kita!',
      },
      {
        topic: 'Sains',
        q: 'Gas apakah yang jumlahnya PALING BANYAK (~78%) di atmosfer Bumi yang kita hirup sehari-hari?',
        options: ['Nitrogen', 'Oksigen', 'Karbon Dioksida', 'Hidrogen'],
        info: 'Udara Bumi terdiri dari sekitar 78% Nitrogen dan 21% Oksigen!',
      },
      {
        topic: 'Sains',
        q: 'Berapa lama rata-rata waktu yang dibutuhkan cahaya Matahari untuk sampai ke permukaan Bumi?',
        options: ['Sekitar 8 menit', 'Sekitar 8 detik', 'Sekitar 1 jam', 'Sekitar 1 hari'],
        info: 'Tepatnya sekitar 8 menit 20 detik menempuh jarak 150 juta kilometer!',
      },
      {
        topic: 'Sains',
        q: 'Skala apa yang paling umum digunakan untuk mengukur kekuatan (magnitudo) gempa bumi?',
        options: ['Skala Richter / Magnitudo', 'Skala Celsius', 'Skala Desibel', 'Skala Mohs'],
        info: 'Desibel mengukur kebisingan bunyi, Mohs kekerasan mineral, dan Celsius suhu.',
      },
      {
        topic: 'Sains',
        q: 'Bagian terkecil dari makhluk hidup yang menjadi unit dasar penyusun tubuh disebut?',
        options: ['Sel', 'Organ', 'Jaringan', 'Tulang'],
        info: 'Tubuh manusia tersusun atas puluhan triliun sel mikroskopis!',
      },
      {
        topic: 'Sains',
        q: 'Batu atau logam dari luar angkasa yang berhasil jatuh hingga menyentuh permukaan Bumi disebut?',
        options: ['Meteorit', 'Komet', 'Nebula', 'Pulsar'],
        info: 'Saat masih terbakar di atmosfer disebut meteor, dan saat sudah jatuh ke tanah disebut meteorit.',
      },
      {
        topic: 'Sains',
        q: 'Zat hijau daun pada tumbuhan yang berfungsi menyerap energi cahaya untuk fotosintesis disebut?',
        options: ['Klorofil', 'Hemoglobin', 'Keratin', 'Melanin'],
        info: 'Klorofil membuat daun tampak hijau segar!',
      },
      {
        topic: 'Sains',
        q: 'Mineral alami paling keras di permukaan Bumi (tingkat 10 pada skala Mohs) adalah?',
        options: ['Berlian (Intan)', 'Besi Baja', 'Kuarsa', 'Marmer'],
        info: 'Berlian tersusun dari atom karbon dengan struktur kristal super kuat.',
      },
      {
        topic: 'Sains',
        q: 'Apa rumus kimia dari garam dapur yang kita gunakan setiap hari untuk memasak?',
        options: ['NaCl', 'H₂O', 'CO₂', 'NH₃'],
        info: 'NaCl adalah Natrium Klorida (gabungan natrium dan klorin).',
      },
      {
        topic: 'Sains',
        q: 'Alat pengukur intensitas gempa bumi disebut?',
        options: ['Seismograf', 'Barometer', 'Anemometer', 'Voltmeter'],
        info: 'Anemometer mengukur kecepatan angin, sedangkan seismograf mencatat getaran gempa.',
      },
      {
        topic: 'Luar Angkasa',
        q: 'Siapakah manusia pertama yang menginjakkan kaki di permukaan Bulan pada tahun 1969?',
        options: ['Neil Armstrong', 'Yuri Gagarin', 'Buzz Aldrin', 'Galileo Galilei'],
        info: 'Neil Armstrong mendarat di Bulan dalam misi Apollo 11 pada 20 Juli 1969!',
      },
      {
        topic: 'Luar Angkasa',
        q: 'Planet apakah di Tata Surya kita yang arah rotasinya berlawanan (berputar dari timur ke barat)?',
        options: ['Venus', 'Mars', 'Jupiter', 'Neptunus'],
        info: 'Di Venus, Matahari justru terbit di barat dan terbenam di timur!',
      },
      {
        topic: 'Luar Angkasa',
        q: 'Planet terjauh dari Matahari yang berwarna biru pekat dan sangat berangin di Tata Surya kita adalah?',
        options: ['Neptunus', 'Uranus', 'Saturnus', 'Mars'],
        info: 'Neptunus butuh sekitar 165 tahun Bumi untuk satu kali mengelilingi Matahari!',
      },
      {
        topic: 'Luar Angkasa',
        q: 'Siapakah manusia pertama yang berhasil terbang ke luar angkasa pada tahun 1961?',
        options: ['Yuri Gagarin', 'Neil Armstrong', 'Alan Shepard', 'John Glenn'],
        info: 'Kosmonaut Uni Soviet Yuri Gagarin mengorbit Bumi dengan pesawat Vostok 1.',
      },
      {
        topic: 'Geografi',
        q: 'Apa ibu kota negara Kanada?',
        options: ['Ottawa', 'Toronto', 'Vancouver', 'Montreal'],
        info: 'Sama seperti Australia (Canberra), banyak yang mengira Toronto — padahal ibu kotanya Ottawa!',
      },
      {
        topic: 'Geografi',
        q: 'Apa ibu kota negara Turki?',
        options: ['Ankara', 'Istanbul', 'Izmir', 'Antalya'],
        info: 'Istanbul adalah kota terbesarnya, tetapi ibu kota resmi Turki sejak 1923 adalah Ankara!',
      },
      {
        topic: 'Geografi',
        q: 'Apa ibu kota negara Swiss?',
        options: ['Bern', 'Zurich', 'Jenewa', 'Basel'],
        info: 'Bern adalah ibu kota de facto Swiss, terkenal dengan kota tuanya yang indah.',
      },
      {
        topic: 'Geografi',
        q: 'Negara manakah yang memiliki luas wilayah daratan paling besar di dunia?',
        options: ['Rusia', 'Kanada', 'Amerika Serikat', 'Tiongkok'],
        info: 'Wilayah Rusia membentang melintasi 11 zona waktu di Eropa dan Asia!',
      },
      {
        topic: 'Geografi',
        q: 'Negara terkecil di dunia dari segi luas wilayah (kurang dari 1 km²) adalah?',
        options: ['Vatikan', 'Monako', 'Singapura', 'Maladewa'],
        info: 'Kota Vatikan berada di dalam kota Roma, Italia, dengan luas sekitar 0,44 km².',
      },
      {
        topic: 'Geografi',
        q: 'Apa nama benua yang paling dingin di Bumi dan tidak memiliki penduduk tetap?',
        options: ['Antartika', 'Eropa', 'Amerika Utara', 'Australia'],
        info: 'Antartika hanya dihuni sementara oleh para ilmuwan di stasiun penelitian.',
      },
      {
        topic: 'Geografi',
        q: 'Amfiteater batu kuno yang sangat terkenal bernama "Colosseum" terletak di kota mana?',
        options: ['Roma, Italia', 'Athena, Yunani', 'Madrid, Spanyol', 'Wina, Austria'],
        info: 'Colosseum dibangun hampir 2.000 tahun lalu dan mampu menampung puluhan ribu penonton!',
      },
      {
        topic: 'Geografi',
        q: 'Apa nama selat strategis yang memisahkan Semenanjung Malaysia dengan Pulau Sumatra?',
        options: ['Selat Malaka', 'Selat Makassar', 'Selat Karimata', 'Selat Torres'],
        info: 'Selat Malaka adalah salah satu jalur pelayaran perdagangan tersibuk di dunia!',
      },
      {
        topic: 'Geografi',
        q: 'Negara manakah di Amerika Selatan yang menjadi rumah bagi situs kuno Suku Inca "Machu Picchu"?',
        options: ['Peru', 'Brasil', 'Argentina', 'Meksiko'],
        info: 'Machu Picchu terletak tinggi di Pegunungan Andes pada ketinggian ~2.430 meter.',
      },
      {
        topic: 'Geografi',
        q: 'Danau air tawar terdalam di dunia yang terletak di Siberia, Rusia bernama?',
        options: ['Danau Baikal', 'Danau Victoria', 'Danau Superior', 'Danau Toba'],
        info: 'Kedalaman Danau Baikal mencapai lebih dari 1.640 meter!',
      },
      {
        topic: 'Indonesia',
        q: 'Berapakah jumlah provinsi di Indonesia saat ini (setelah pemekaran wilayah Papua)?',
        options: ['38 provinsi', '34 provinsi', '32 provinsi', '40 provinsi'],
        info: 'Indonesia kini memiliki 38 provinsi, termasuk Papua Barat Daya sebagai provinsi ke-38.',
      },
      {
        topic: 'Indonesia',
        q: 'Siapakah pencipta lagu kebangsaan "Indonesia Raya"?',
        options: ['W.R. Supratman', 'Ismail Marzuki', 'Ibu Sud', 'Kusbini'],
        info: 'Wage Rudolf Supratman pertama kali memperdengarkannya saat Kongres Pemuda II tahun 1928.',
      },
      {
        topic: 'Indonesia',
        q: 'Siapakah Presiden ketiga Republik Indonesia yang juga dikenal sebagai Bapak Teknologi & perancang pesawat N-250?',
        options: ['B.J. Habibie', 'Abdurrahman Wahid', 'Soeharto', 'Susilo Bambang Yudhoyono'],
        info: 'Prof. Dr. Ing. B.J. Habibie terkenal dunia atas teori keretakan pesawat (Habibie Factor).',
      },
      {
        topic: 'Indonesia',
        q: 'Letusan gunung berapi dahsyat di Indonesia pada tahun 1815 yang menyebabkan "Tahun Tanpa Musim Panas" di dunia adalah?',
        options: ['Gunung Tambora', 'Gunung Merapi', 'Gunung Sinabung', 'Gunung Kelud'],
        info: 'Gunung Tambora di Sumbawa, NTB adalah letusan vulkanik terbesar dalam sejarah modern!',
      },
      {
        topic: 'Indonesia',
        q: 'Siapakah tokoh proklamator yang juga dijuluki sebagai "Bapak Koperasi Indonesia"?',
        options: ['Drs. Mohammad Hatta', 'Ir. Soekarno', 'Ki Hajar Dewantara', 'Jenderal Sudirman'],
        info: 'Bung Hatta memperjuangkan ekonomi kerakyatan melalui koperasi.',
      },
      {
        topic: 'Indonesia',
        q: 'Siapakah pahlawan pendidikan Indonesia yang menciptakan semboyan "Ing Ngarsa Sung Tulada, Ing Madya Mangun Karsa, Tut Wuri Handayani"?',
        options: ['Ki Hajar Dewantara', 'Dr. Sutomo', 'Pangeran Diponegoro', 'Mohammad Yamin'],
        info: 'Hari lahirnya (2 Mei) diperingati sebagai Hari Pendidikan Nasional!',
      },
      {
        topic: 'Indonesia',
        q: 'Taman Nasional laut terkenal di Sulawesi Utara yang menjadi surga penyelam dunia adalah?',
        options: ['Taman Nasional Bunaken', 'Taman Nasional Way Kambas', 'Taman Nasional Ujung Kulon', 'Taman Nasional Baluran'],
        info: 'Bunaken terletak di Teluk Manado dan punya dinding karang vertikal yang spektakuler!',
      },
      {
        topic: 'Indonesia',
        q: 'Badak Jawa bercula satu yang sangat langka hanya dapat ditemukan secara alami di taman nasional mana?',
        options: ['Ujung Kulon (Banten)', 'Tanjung Puting (Kalteng)', 'Lorentz (Papua)', 'Kerinci Seblat (Sumatra)'],
        info: 'Badak Jawa adalah salah satu mamalia besar paling langka di dunia.',
      },
      {
        topic: 'Sejarah',
        q: 'Siapakah ilmuwan fisika yang merumuskan hukum gravitasi setelah mengamati buah apel jatuh?',
        options: ['Isaac Newton', 'Nikola Tesla', 'Charles Darwin', 'Louis Pasteur'],
        info: 'Sir Isaac Newton juga merumuskan tiga hukum gerak yang jadi dasar fisika modern.',
      },
      {
        topic: 'Sejarah',
        q: 'Siapakah pelukis terkenal asal Italia yang melukis mahakarya "Mona Lisa"?',
        options: ['Leonardo da Vinci', 'Pablo Picasso', 'Vincent van Gogh', 'Michelangelo'],
        info: 'Lukisan Mona Lisa kini dipajang di Museum Louvre, Paris.',
      },
      {
        topic: 'Sejarah',
        q: 'Siapakah penemu telepon praktis pertama pada tahun 1876?',
        options: ['Alexander Graham Bell', 'Guglielmo Marconi', 'James Watt', 'Wright Bersaudara'],
        info: 'Kalimat pertama di telepon Bell adalah: "Mr. Watson, come here, I want to see you."',
      },
      {
        topic: 'Sejarah',
        q: 'Kapal pesiar megah asal Inggris yang tenggelam setelah menabrak gunung es pada tahun 1912 bernama?',
        options: ['RMS Titanic', 'Queen Mary', 'Santa Maria', 'Mayflower'],
        info: 'Titanic tenggelam di Samudra Atlantik Utara pada pelayaran perdananya.',
      },
      {
        topic: 'Hewan',
        q: 'Hewan apa yang merupakan satu-satunya burung yang mampu terbang mundur dengan lincah?',
        options: ['Burung Kolibri', 'Burung Elang', 'Burung Walet', 'Burung Kenari'],
        info: 'Sayap burung kolibri bisa mengepak 50–80 kali per detik!',
      },
      {
        topic: 'Hewan',
        q: 'Mamalia unik dari Australia yang berparuh seperti bebek dan berkembang biak dengan bertelur adalah?',
        options: ['Platipus', 'Koala', 'Tasmanian Devil', 'Kanguru'],
        info: 'Platipus dan ekidna adalah mamalia langka yang bertelur (monotremata)!',
      },
      {
        topic: 'Hewan',
        q: 'Apa warna asli kulit beruang kutub di balik bulunya yang tampak putih?',
        options: ['Hitam', 'Putih salju', 'Merah muda', 'Biru pucat'],
        info: 'Kulit hitam beruang kutub membantu menyerap panas matahari, sementara bulunya sebenarnya bening transparan!',
      },
      {
        topic: 'Tubuh',
        q: 'Organ tubuh manusia terbesar berdasarkan luas permukaan dan berat totalnya adalah?',
        options: ['Kulit', 'Paru-paru', 'Jantung', 'Otak'],
        info: 'Kulit melindungi seluruh tubuh kita dari kuman dan mengatur suhu tubuh!',
      },
      {
        topic: 'Tubuh',
        q: 'Tulang terpanjang dan terkuat dalam tubuh manusia adalah tulang apa?',
        options: ['Tulang paha (Femur)', 'Tulang lengan atas', 'Tulang rusuk', 'Tulang hidung'],
        info: 'Tulang paha (femur) menopang berat tubuh saat kita berdiri, berjalan, dan berlari.',
      },
      {
        topic: 'Olahraga',
        q: 'Negara manakah yang paling banyak menjuarai Piala Dunia Sepak Bola (FIFA World Cup) hingga saat ini (5 kali)?',
        options: ['Brasil', 'Jerman', 'Argentina', 'Italia'],
        info: 'Brasil menjuarai Piala Dunia pada 1958, 1962, 1970, 1994, dan 2002!',
      },
      {
        topic: 'Teknologi',
        q: 'Kepanjangan dari singkatan "CPU" yang menjadi "otak" sebuah komputer adalah?',
        options: ['Central Processing Unit', 'Computer Power Utility', 'Core Program User', 'Central Print Unit'],
        info: 'CPU memproses jutaan hingga miliaran instruksi setiap detiknya!',
      },
      {
        topic: 'Waktu',
        q: 'Tahun kabisat (ketika bulan Februari memiliki 29 hari) terjadi setiap berapa tahun sekali secara umum?',
        options: ['4 tahun sekali', '2 tahun sekali', '5 tahun sekali', '10 tahun sekali'],
        info: 'Contoh tahun kabisat: 2020, 2024, 2028 (habis dibagi 4).',
      },
      {
        topic: 'Tebak Seru',
        q: 'Dalam satu tahun kalender Masehi, ada berapa bulan yang memiliki TEPAT 28 hari atau lebih?',
        options: ['Semua 12 bulan!', 'Hanya 1 bulan (Februari)', '6 bulan', '7 bulan'],
        info: 'Semua 12 bulan pasti punya 28 hari (bahkan lebih — 28, 30, atau 31)! 😄',
      },
    ],
  };

  // Track used indices per weight so questions don't repeat until exhausted
  const usedGeneral = {
    easy: new Set(),
    medium: new Set(),
    hard: new Set(),
  };

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function buildMathDistractors(answer, maxVal = 99) {
    const candidates = new Set();
    const deltas = [-10, -2, -1, 1, 2, 10, -3, 3, -9, 9, -11, 11, -5, 5];
    const shuffledDeltas = shuffle(deltas);

    for (const d of shuffledDeltas) {
      const v = answer + d;
      if (v >= 0 && v <= maxVal && v !== answer) {
        candidates.add(v);
        if (candidates.size >= 3) break;
      }
    }

    // Fallback just in case
    while (candidates.size < 3) {
      const v = randInt(0, maxVal);
      if (v !== answer) candidates.add(v);
    }

    return Array.from(candidates).slice(0, 3);
  }

  /**
   * Generate a Math question strictly using addition & subtraction with all numbers < 100 and >= 0.
   */
  function generateMathQuestion(weightKey) {
    let expr = '';
    let answer = 0;
    let info = '';

    if (weightKey === 'easy') {
      // Mudah (±2): Simple addition/subtraction, small numbers (all < 50, minimal carry/borrow)
      const isAdd = Math.random() < 0.55;
      if (isAdd) {
        const a = randInt(5, 32);
        const b = randInt(2, 15);
        answer = a + b;
        expr = `${a} + ${b} = ?`;
        info = `${a} ditambah ${b} hasilnya ${answer}.`;
      } else {
        const a = randInt(12, 45);
        const b = randInt(2, Math.min(15, a - 1));
        answer = a - b;
        expr = `${a} − ${b} = ?`;
        info = `${a} dikurangi ${b} hasilnya ${answer}.`;
      }
    } else if (weightKey === 'medium') {
      // Sedang (±4): Two-digit addition/subtraction with carrying/borrowing, strictly < 100
      const isAdd = Math.random() < 0.5;
      if (isAdd) {
        // Ensure a + b < 100 and encourage carrying across tens
        let a, b;
        for (let tries = 0; tries < 20; tries++) {
          a = randInt(18, 69);
          b = randInt(14, 98 - a);
          if ((a % 10) + (b % 10) >= 10) break;
        }
        answer = a + b;
        expr = `${a} + ${b} = ?`;
        info = `${a} + ${b} = ${answer}.`;
      } else {
        // Two-digit subtraction with borrowing, a <= 99
        let a, b;
        for (let tries = 0; tries < 20; tries++) {
          a = randInt(41, 98);
          b = randInt(16, a - 12);
          if ((a % 10) < (b % 10)) break;
        }
        answer = a - b;
        expr = `${a} − ${b} = ?`;
        info = `${a} − ${b} = ${answer}.`;
      }
    } else {
      // Sulit (±6): 3-term addition & subtraction where EVERY number & intermediate result is 0..99!
      const pattern = randInt(0, 2);
      if (pattern === 0) {
        // a + b - c (a + b <= 99, a + b - c >= 1)
        const a = randInt(24, 58);
        const b = randInt(15, 99 - a);
        const mid = a + b;
        const c = randInt(13, mid - 5);
        answer = mid - c;
        expr = `${a} + ${b} − ${c} = ?`;
        info = `${a} + ${b} = ${mid}, lalu ${mid} − ${c} = ${answer}.`;
      } else if (pattern === 1) {
        // a - b + c (a <= 99, a - b >= 8, a - b + c <= 99)
        const a = randInt(52, 99);
        const b = randInt(19, a - 11);
        const mid = a - b;
        const c = randInt(14, 99 - mid);
        answer = mid + c;
        expr = `${a} − ${b} + ${c} = ?`;
        info = `${a} − ${b} = ${mid}, lalu ${mid} + ${c} = ${answer}.`;
      } else {
        // a - b - c (a <= 99, answer >= 3)
        const a = randInt(68, 99);
        const b = randInt(18, 42);
        const mid = a - b;
        const c = randInt(12, Math.max(13, mid - 4));
        answer = mid - c;
        expr = `${a} − ${b} − ${c} = ?`;
        info = `${a} − ${b} = ${mid}, lalu ${mid} − ${c} = ${answer}.`;
      }
    }

    const distractors = buildMathDistractors(answer, 99);
    const rawOptions = [String(answer), ...distractors.map(String)];
    const shuffledOptions = shuffle(rawOptions);
    const correctIndex = shuffledOptions.indexOf(String(answer));

    return {
      category: 'math',
      weight: WEIGHTS[weightKey],
      topic: 'Matematika (< 100)',
      question: `Berapakah hasil dari:  ${expr}`,
      options: shuffledOptions,
      correctIndex,
      info,
    };
  }

  function getGeneralQuestion(weightKey) {
    const pool = GENERAL_BANK[weightKey] || GENERAL_BANK.easy;
    const used = usedGeneral[weightKey];
    if (used.size >= pool.length) {
      used.clear();
    }

    const available = [];
    for (let i = 0; i < pool.length; i++) {
      if (!used.has(i)) available.push(i);
    }
    const pickedIdx = available[Math.floor(Math.random() * available.length)];
    used.add(pickedIdx);

    const item = pool[pickedIdx];
    const correctText = item.options[0];
    const shuffledOptions = shuffle(item.options);
    const correctIndex = shuffledOptions.indexOf(correctText);

    return {
      category: 'general',
      weight: WEIGHTS[weightKey],
      topic: item.topic,
      question: item.q,
      options: shuffledOptions,
      correctIndex,
      info: item.info,
    };
  }

  function getQuestion(category, weightKey) {
    if (category === 'math') {
      return generateMathQuestion(weightKey);
    }
    return getGeneralQuestion(weightKey);
  }

  function resetUsed() {
    usedGeneral.easy.clear();
    usedGeneral.medium.clear();
    usedGeneral.hard.clear();
  }

  return {
    WEIGHTS,
    getQuestion,
    resetUsed,
    getCounts() {
      return {
        easy: GENERAL_BANK.easy.length,
        medium: GENERAL_BANK.medium.length,
        hard: GENERAL_BANK.hard.length,
      };
    },
  };
})();

export const { WEIGHTS, getQuestion, resetUsed, getCounts } = ULARZZ_QUESTIONS;
export default ULARZZ_QUESTIONS;
