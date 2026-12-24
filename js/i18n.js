// 20言語の文言。1行が1項目で、並びは KEYS と同じ。
const KEYS = `title start how back loading goal keep decide full year champ almost got away perfect pond picks gift baby adult
g_body g_red g_edge g_layout b_body b_red b_edge b_front b_rear b_side b_few s_body s_color s_pattern
h_scoop h_back h_rule h_look h_red h_rest pc rate share again copied nogl
autumn goal2 final show yours rival win second seen h_flow`.split(/\s+/);

const RAW = {
  ja: ['日本語', `錦鯉の目利き
はじめる
遊び方
戻る
準備しています
名魚になる{n}匹をすくおう
残す桶
決める
桶はいっぱい。先に1匹戻そう
{n}歳
名魚
もう一歩
見抜いた名魚：{a} / {b}
逃がした名魚：{n}
名魚をすべて見抜いた！
お隣の池へ引っ越して、こんな姿に育ちました。
あなたが残した鯉
お隣からもらった鯉
稚魚のとき
大人の姿
体がまっすぐ
赤になる色が濃いめ
模様の境目がくっきり
頭から尾まで模様が続く
背が曲がっている
色が薄い
模様の境目がぼやけている
模様が前だけに寄っている
模様が後ろだけに寄っている
模様が片側に寄っている
模様が少なすぎる
体型
色彩
模様
稚魚をタップすると、網ですくって「残す桶」に入ります。
桶の稚魚をタップすると、元の場所に戻せます。
{m}匹の中に、名魚になる子が{n}匹います。{s}秒で選びましょう。
見るところ
稚魚の赤は淡いオレンジ色です。育つと濃い赤になります。
選ばなかった稚魚は、お隣の池へ引っ越します。
パソコン：マウスでクリック。Enterキーで開始と決定。
的中率：最初の5回 {a}% → 最近の5回 {b}%
シェア
もう1回
コピーしました
このブラウザでは3Dを表示できません。`],
  en: ['English', `Koi Judge: Spot the Champion
Start
How to play
Back
Getting ready
Scoop the {n} future champions
Keep
Done
Your tub is full. Put one back first.
Year {n}
Champion
Not quite
Champions spotted: {a} / {b}
Champions that got away: {n}
You spotted every champion!
Moved to the neighbor's pond, and grew up like this.
The koi you kept
A gift from the neighbor
As a baby
Grown up
Straight body
Deeper orange color
Crisp pattern edges
Pattern runs from head to tail
Curved back
Pale color
Blurry pattern edges
Pattern only at the front
Pattern only at the back
Pattern only on one side
Too little pattern
Body
Color
Pattern
Tap a baby koi to scoop it into your tub.
Tap it in your tub to put it back.
{n} of these {m} babies will become champions. You have {s} seconds to choose.
What to look for
Red markings start out pale orange and deepen as the koi grows.
Koi you don't choose move to the neighbor's pond.
On a computer: click with the mouse. Press Enter to start or finish.
Accuracy: first 5 rounds {a}% → last 5 rounds {b}%
Share
Play again
Copied
This browser can't show 3D graphics.`],
  es: ['Español', `Ojo de experto: descubre la carpa koi campeona
Empezar
Cómo jugar
Volver
Preparando
Atrapa a las {n} futuras campeonas
Elegidas
Listo
La tina está llena. Devuelve una primero.
Año {n}
Campeona
Casi
Campeonas descubiertas: {a} / {b}
Campeonas que se escaparon: {n}
¡Descubriste a todas las campeonas!
Se mudó al estanque vecino y creció así.
Las koi que elegiste
Un regalo del vecino
De pequeña
De adulta
Cuerpo recto
Color naranja más intenso
Bordes del dibujo nítidos
El dibujo va de la cabeza a la cola
Espalda curvada
Color pálido
Bordes del dibujo borrosos
Dibujo solo en la parte delantera
Dibujo solo en la parte trasera
Dibujo solo en un lado
Muy poco dibujo
Cuerpo
Color
Dibujo
Toca una cría para pasarla con la red a tu tina.
Tócala en tu tina para devolverla.
{n} de estas {m} crías serán campeonas. Tienes {s} segundos para elegir.
En qué fijarse
Las manchas rojas empiezan de un naranja pálido y se intensifican al crecer.
Las koi que no eliges se mudan al estanque vecino.
En el ordenador: haz clic con el ratón. Pulsa Enter para empezar o terminar.
Aciertos: primeras 5 partidas {a}% → últimas 5 partidas {b}%
Compartir
Jugar otra vez
Copiado
Este navegador no puede mostrar gráficos 3D.`],
  pt: ['Português', `Olho de mestre: descubra a carpa campeã
Começar
Como jogar
Voltar
Preparando
Pegue as {n} futuras campeãs
Escolhidas
Pronto
A tina está cheia. Devolva uma primeiro.
Ano {n}
Campeã
Quase
Campeãs descobertas: {a} / {b}
Campeãs que escaparam: {n}
Você descobriu todas as campeãs!
Mudou-se para o lago vizinho e cresceu assim.
As carpas que você escolheu
Um presente do vizinho
Quando filhote
Adulta
Corpo reto
Laranja mais intenso
Bordas do desenho nítidas
O desenho vai da cabeça à cauda
Dorso curvado
Cor pálida
Bordas do desenho borradas
Desenho só na frente
Desenho só atrás
Desenho só de um lado
Desenho de menos
Corpo
Cor
Desenho
Toque em um filhote para levá-lo com a rede até a sua tina.
Toque nele na tina para devolvê-lo.
{n} destes {m} filhotes serão campeões. Você tem {s} segundos para escolher.
O que observar
As manchas vermelhas começam em laranja claro e escurecem com o crescimento.
As carpas que você não escolhe se mudam para o lago vizinho.
No computador: clique com o mouse. Aperte Enter para começar ou terminar.
Acertos: primeiras 5 rodadas {a}% → últimas 5 rodadas {b}%
Compartilhar
Jogar de novo
Copiado
Este navegador não consegue mostrar gráficos 3D.`],
  de: ['Deutsch', `Koi-Kenner: Finde den Champion
Starten
Spielanleitung
Zurück
Wird vorbereitet
Fische die {n} künftigen Champions heraus
Behalten
Fertig
Der Bottich ist voll. Setze erst einen zurück.
Jahr {n}
Champion
Knapp daneben
Erkannte Champions: {a} / {b}
Entwischte Champions: {n}
Du hast alle Champions erkannt!
Zog in den Nachbarteich um und wuchs so heran.
Deine ausgewählten Koi
Ein Geschenk vom Nachbarn
Als Jungfisch
Ausgewachsen
Gerader Körper
Kräftigeres Orange
Scharfe Musterränder
Muster reicht vom Kopf bis zum Schwanz
Krummer Rücken
Blasse Farbe
Unscharfe Musterränder
Muster nur vorne
Muster nur hinten
Muster nur auf einer Seite
Zu wenig Muster
Körper
Farbe
Muster
Tippe auf einen Jungfisch, um ihn in deinen Bottich zu holen.
Tippe ihn im Bottich an, um ihn zurückzusetzen.
{n} dieser {m} Jungfische werden Champions. Du hast {s} Sekunden Zeit.
Darauf kommt es an
Rote Flecken sind anfangs blassorange und werden mit dem Wachsen kräftiger.
Koi, die du nicht auswählst, ziehen in den Nachbarteich um.
Am Computer: mit der Maus klicken. Mit Enter starten oder abschließen.
Trefferquote: erste 5 Runden {a} % → letzte 5 Runden {b} %
Teilen
Noch einmal
Kopiert
Dieser Browser kann keine 3D-Grafik anzeigen.`],
  fr: ['Français', `L’œil du maître : trouvez la carpe championne
Commencer
Comment jouer
Retour
Préparation
Attrapez les {n} futures championnes
Gardées
Terminé
Le bac est plein. Remettez-en une d’abord.
Année {n}
Championne
Presque
Championnes repérées : {a} / {b}
Championnes échappées : {n}
Vous avez repéré toutes les championnes !
Partie vivre dans l’étang voisin, elle est devenue ainsi.
Les carpes que vous avez gardées
Un cadeau du voisin
Petite
Adulte
Corps bien droit
Orange plus soutenu
Contours du motif nets
Le motif va de la tête à la queue
Dos courbé
Couleur pâle
Contours du motif flous
Motif seulement à l’avant
Motif seulement à l’arrière
Motif d’un seul côté
Trop peu de motif
Corps
Couleur
Motif
Touchez un alevin pour le mettre dans votre bac avec le filet.
Touchez-le dans le bac pour le remettre à l’eau.
{n} de ces {m} alevins deviendront champions. Vous avez {s} secondes pour choisir.
Ce qu’il faut regarder
Les taches rouges sont d’abord orange pâle, puis foncent en grandissant.
Les carpes non choisies partent vivre dans l’étang voisin.
Sur ordinateur : cliquez avec la souris. Entrée pour commencer ou terminer.
Réussite : 5 premières parties {a} % → 5 dernières {b} %
Partager
Rejouer
Copié
Ce navigateur ne peut pas afficher la 3D.`],
  it: ['Italiano', `Occhio da maestro: trova la carpa campionessa
Inizia
Come si gioca
Indietro
Preparazione
Prendi le {n} future campionesse
Scelte
Fatto
La vasca è piena. Prima rimettine una.
Anno {n}
Campionessa
Quasi
Campionesse scoperte: {a} / {b}
Campionesse sfuggite: {n}
Hai scoperto tutte le campionesse!
Si è trasferita nello stagno vicino ed è cresciuta così.
Le carpe che hai scelto
Un regalo del vicino
Da piccola
Da adulta
Corpo dritto
Arancione più intenso
Bordi del disegno netti
Il disegno va dalla testa alla coda
Schiena curva
Colore pallido
Bordi del disegno sfocati
Disegno solo davanti
Disegno solo dietro
Disegno solo su un lato
Troppo poco disegno
Corpo
Colore
Disegno
Tocca un piccolo per portarlo con il retino nella tua vasca.
Toccalo nella vasca per rimetterlo a posto.
{n} di questi {m} piccoli diventeranno campioni. Hai {s} secondi per scegliere.
Cosa guardare
Le macchie rosse nascono arancione chiaro e diventano più intense con la crescita.
Le carpe che non scegli si trasferiscono nello stagno vicino.
Al computer: fai clic con il mouse. Premi Invio per iniziare o finire.
Precisione: prime 5 partite {a}% → ultime 5 partite {b}%
Condividi
Gioca ancora
Copiato
Questo browser non può mostrare la grafica 3D.`],
  ko: ['한국어', `비단잉어 감별사: 미래의 챔피언을 찾아라
시작하기
게임 방법
뒤로
준비 중
챔피언이 될 {n}마리를 건지세요
남길 통
결정
통이 가득 찼어요. 먼저 한 마리를 돌려보내세요
{n}살
챔피언
아쉬워요
찾아낸 챔피언: {a} / {b}
놓친 챔피언: {n}
챔피언을 모두 찾아냈어요!
이웃 연못으로 이사해 이렇게 자랐어요.
내가 남긴 잉어
이웃이 준 잉어
새끼 때
다 자란 모습
몸이 곧음
주황색이 진함
무늬 경계가 또렷함
머리부터 꼬리까지 무늬가 이어짐
등이 굽음
색이 옅음
무늬 경계가 흐릿함
무늬가 앞쪽에만 있음
무늬가 뒤쪽에만 있음
무늬가 한쪽에만 있음
무늬가 너무 적음
체형
색
무늬
새끼 잉어를 탭하면 그물로 떠서 남길 통에 넣어요.
통 안의 잉어를 탭하면 다시 돌려보내요.
{m}마리 중 {n}마리가 챔피언이 돼요. {s}초 안에 고르세요.
살펴볼 점
빨간 무늬는 처음엔 옅은 주황색이고, 자라면서 진해져요.
고르지 않은 잉어는 이웃 연못으로 이사해요.
컴퓨터: 마우스로 클릭하세요. Enter 키로 시작하거나 결정해요.
적중률: 처음 5판 {a}% → 최근 5판 {b}%
공유
다시 하기
복사했어요
이 브라우저에서는 3D를 표시할 수 없어요.`],
  'zh-Hant': ['繁體中文', `錦鯉鑑定師：找出未來冠軍
開始
玩法說明
返回
準備中
撈出 {n} 條未來冠軍
留下
決定
桶子滿了，請先放回一條
{n} 歲
冠軍
差一點
找到的冠軍：{a} / {b}
溜走的冠軍：{n}
所有冠軍都被你找到了！
搬到隔壁的池塘後，長成了這個模樣。
你留下的錦鯉
鄰居送的錦鯉
幼魚時
長大後
身體筆直
橘色較濃
花紋邊緣清晰
花紋從頭延續到尾
背部彎曲
顏色偏淡
花紋邊緣模糊
花紋只在前半身
花紋只在後半身
花紋只在一側
花紋太少
體型
色彩
花紋
點一下幼魚，就會用網子撈進你的桶子。
點一下桶子裡的幼魚，就能放回去。
{m} 條幼魚中有 {n} 條會成為冠軍。你有 {s} 秒可以挑選。
觀察重點
紅色花紋一開始是淡橘色，長大後會變深。
沒被選中的幼魚會搬到隔壁的池塘。
電腦：用滑鼠點選。按 Enter 鍵開始或決定。
命中率：最初 5 回 {a}% → 最近 5 回 {b}%
分享
再玩一次
已複製
這個瀏覽器無法顯示 3D 畫面。`],
  id: ['Bahasa Indonesia', `Juri Koi: Temukan Sang Juara
Mulai
Cara bermain
Kembali
Menyiapkan
Ciduk {n} calon juara
Pilihan
Selesai
Bak sudah penuh. Kembalikan satu dulu.
Tahun {n}
Juara
Hampir
Juara yang ditemukan: {a} / {b}
Juara yang lolos: {n}
Semua juara berhasil kamu temukan!
Pindah ke kolam tetangga dan tumbuh jadi seperti ini.
Koi yang kamu pilih
Hadiah dari tetangga
Saat kecil
Setelah dewasa
Badan lurus
Warna oranye lebih pekat
Tepi corak tegas
Corak dari kepala sampai ekor
Punggung bengkok
Warna pucat
Tepi corak kabur
Corak hanya di depan
Corak hanya di belakang
Corak hanya di satu sisi
Corak terlalu sedikit
Badan
Warna
Corak
Ketuk anak koi untuk menciduknya ke bakmu.
Ketuk koi di dalam bak untuk mengembalikannya.
{n} dari {m} anak koi ini akan jadi juara. Kamu punya {s} detik untuk memilih.
Yang perlu diperhatikan
Corak merah awalnya oranye pucat, lalu makin pekat saat koi tumbuh.
Koi yang tidak dipilih pindah ke kolam tetangga.
Di komputer: klik dengan mouse. Tekan Enter untuk mulai atau selesai.
Ketepatan: 5 ronde pertama {a}% → 5 ronde terakhir {b}%
Bagikan
Main lagi
Tersalin
Browser ini tidak dapat menampilkan grafik 3D.`],
  ru: ['Русский', `Знаток карпов кои: найди чемпиона
Начать
Как играть
Назад
Подготовка
Выловите будущих чемпионов: {n}
Мой чан
Готово
Чан полон. Сначала верните одного.
Год {n}
Чемпион
Почти
Найдено чемпионов: {a} / {b}
Упущено чемпионов: {n}
Вы нашли всех чемпионов!
Переехал в соседний пруд и вырос вот таким.
Кои, которых вы оставили
Подарок соседа
Мальком
Взрослым
Прямое тело
Более насыщенный оранжевый
Чёткие края узора
Узор тянется от головы до хвоста
Искривлённая спина
Бледный цвет
Размытые края узора
Узор только спереди
Узор только сзади
Узор только с одной стороны
Слишком мало узора
Тело
Цвет
Узор
Коснитесь малька, чтобы перенести его сачком в свой чан.
Коснитесь его в чане, чтобы вернуть обратно.
Мальков здесь {m}, будущих чемпионов среди них {n}. Время на выбор: {s} с.
На что смотреть
Красные пятна сначала бледно-оранжевые и темнеют с ростом.
Кои, которых вы не выбрали, переезжают в соседний пруд.
На компьютере: щёлкайте мышью. Enter — начать или закончить.
Точность: первые 5 игр {a}% → последние 5 игр {b}%
Поделиться
Ещё раз
Скопировано
Этот браузер не поддерживает 3D-графику.`],
  vi: ['Tiếng Việt', `Tinh mắt chọn cá Koi: Tìm nhà vô địch
Bắt đầu
Cách chơi
Quay lại
Đang chuẩn bị
Vớt {n} nhà vô địch tương lai
Giữ lại
Xong
Chậu đã đầy. Hãy thả lại một con trước.
Năm {n}
Vô địch
Suýt nữa
Nhà vô địch tìm được: {a} / {b}
Nhà vô địch bị bỏ lỡ: {n}
Bạn đã tìm ra mọi nhà vô địch!
Chuyển sang ao hàng xóm và lớn lên như thế này.
Những con cá bạn giữ
Quà của hàng xóm
Khi còn nhỏ
Khi trưởng thành
Thân thẳng
Màu cam đậm hơn
Viền hoa văn sắc nét
Hoa văn kéo dài từ đầu đến đuôi
Lưng cong
Màu nhạt
Viền hoa văn mờ
Hoa văn chỉ ở phía trước
Hoa văn chỉ ở phía sau
Hoa văn chỉ ở một bên
Quá ít hoa văn
Thân
Màu sắc
Hoa văn
Chạm vào cá con để vớt vào chậu của bạn.
Chạm vào cá trong chậu để thả lại.
{n} trong {m} cá con này sẽ thành nhà vô địch. Bạn có {s} giây để chọn.
Cần chú ý
Đốm đỏ lúc đầu có màu cam nhạt và đậm dần khi cá lớn.
Những con bạn không chọn sẽ chuyển sang ao hàng xóm.
Trên máy tính: nhấp chuột. Nhấn Enter để bắt đầu hoặc kết thúc.
Độ chính xác: 5 lượt đầu {a}% → 5 lượt gần nhất {b}%
Chia sẻ
Chơi lại
Đã sao chép
Trình duyệt này không hiển thị được đồ họa 3D.`],
  tr: ['Türkçe', `Koi Ustası: Şampiyonu Bul
Başla
Nasıl oynanır
Geri
Hazırlanıyor
Geleceğin {n} şampiyonunu yakala
Seçilenler
Tamam
Tekne dolu. Önce birini geri bırak.
{n}. yıl
Şampiyon
Az kaldı
Bulunan şampiyon: {a} / {b}
Kaçan şampiyon: {n}
Bütün şampiyonları buldun!
Komşu gölete taşındı ve büyüyünce böyle oldu.
Seçtiğin koiler
Komşunun hediyesi
Yavruyken
Büyüyünce
Düz gövde
Daha koyu turuncu
Net desen kenarları
Desen baştan kuyruğa uzanıyor
Eğri sırt
Soluk renk
Bulanık desen kenarları
Desen yalnızca önde
Desen yalnızca arkada
Desen yalnızca bir yanda
Desen çok az
Gövde
Renk
Desen
Bir yavruya dokun, kepçeyle teknene alınsın.
Geri bırakmak için teknedeki yavruya dokun.
Bu {m} yavrudan {n} tanesi şampiyon olacak. Seçmek için {s} saniyen var.
Nelere bakmalı
Kırmızı lekeler önce soluk turuncudur, balık büyüdükçe koyulaşır.
Seçmediğin koiler komşu gölete taşınır.
Bilgisayarda: fareyle tıkla. Başlamak veya bitirmek için Enter'a bas.
İsabet: ilk 5 tur %{a} → son 5 tur %{b}
Paylaş
Tekrar oyna
Kopyalandı
Bu tarayıcı 3D grafik gösteremiyor.`],
  th: ['ไทย', `เซียนปลาคาร์ป: ตามหาแชมป์ในอนาคต
เริ่ม
วิธีเล่น
กลับ
กำลังเตรียม
ช้อนว่าที่แชมป์ {n} ตัว
ตัวที่เก็บไว้
ตกลง
ถังเต็มแล้ว ปล่อยกลับก่อนหนึ่งตัว
ปีที่ {n}
แชมป์
เกือบแล้ว
แชมป์ที่หาเจอ: {a} / {b}
แชมป์ที่หลุดมือ: {n}
คุณหาแชมป์เจอครบทุกตัว!
ย้ายไปอยู่บ่อข้างบ้าน แล้วโตมาเป็นแบบนี้
ปลาที่คุณเก็บไว้
ของขวัญจากเพื่อนบ้าน
ตอนยังเล็ก
ตอนโตเต็มวัย
ลำตัวตรง
สีส้มเข้มกว่า
ขอบลายคมชัด
ลายต่อเนื่องจากหัวถึงหาง
หลังคด
สีซีด
ขอบลายเบลอ
ลายอยู่แค่ด้านหน้า
ลายอยู่แค่ด้านหลัง
ลายอยู่แค่ข้างเดียว
ลายน้อยเกินไป
รูปร่าง
สี
ลวดลาย
แตะลูกปลาเพื่อช้อนใส่ถังของคุณ
แตะลูกปลาในถังเพื่อปล่อยกลับ
ในลูกปลา {m} ตัวนี้ จะมี {n} ตัวที่โตเป็นแชมป์ คุณมีเวลาเลือก {s} วินาที
จุดที่ต้องดู
ลายสีแดงตอนแรกจะเป็นสีส้มอ่อน แล้วเข้มขึ้นเมื่อโต
ปลาที่คุณไม่ได้เลือกจะย้ายไปอยู่บ่อข้างบ้าน
บนคอมพิวเตอร์: คลิกด้วยเมาส์ กด Enter เพื่อเริ่มหรือตกลง
ความแม่นยำ: 5 รอบแรก {a}% → 5 รอบล่าสุด {b}%
แชร์
เล่นอีกครั้ง
คัดลอกแล้ว
เบราว์เซอร์นี้แสดงภาพ 3D ไม่ได้`],
  ar: ['العربية', `خبير أسماك الكوي: اكتشف البطل
ابدأ
طريقة اللعب
رجوع
جارٍ التحضير
التقط أبطال المستقبل: {n}
المختارة
تم
الحوض ممتلئ. أعد سمكة أولًا.
السنة {n}
بطل
اقتربت
الأبطال المكتشفون: {a} / {b}
الأبطال الذين أفلتوا: {n}
لقد اكتشفت كل الأبطال!
انتقلت إلى بركة الجيران وكبرت لتصبح هكذا.
الأسماك التي اخترتها
هدية من الجيران
وهي صغيرة
بعد أن كبرت
جسم مستقيم
لون برتقالي أغمق
حواف النقش واضحة
النقش ممتد من الرأس إلى الذيل
ظهر منحنٍ
لون باهت
حواف النقش ضبابية
النقش في الأمام فقط
النقش في الخلف فقط
النقش على جانب واحد فقط
النقش قليل جدًا
الجسم
اللون
النقش
المس سمكة صغيرة لتنقلها الشبكة إلى حوضك.
المسها في حوضك لإعادتها.
عدد الأسماك الصغيرة {m}، ومنها {n} ستصبح أبطالًا. وقت الاختيار بالثواني: {s}.
ما الذي تبحث عنه
تبدأ البقع الحمراء بلون برتقالي باهت ثم تغمق مع النمو.
الأسماك التي لا تختارها تنتقل إلى بركة الجيران.
على الكمبيوتر: انقر بالفأرة. اضغط Enter للبدء أو الإنهاء.
الدقة: أول 5 جولات {a}% ← آخر 5 جولات {b}%
مشاركة
العب مجددًا
تم النسخ
هذا المتصفح لا يستطيع عرض الرسوم ثلاثية الأبعاد.`],
  hi: ['हिन्दी', `कोई मछली के पारखी: भावी चैंपियन पहचानो
शुरू करें
कैसे खेलें
वापस
तैयारी हो रही है
{n} भावी चैंपियन पकड़ें
चुनी हुई
हो गया
टब भर गया है। पहले एक को वापस छोड़ें।
साल {n}
चैंपियन
बस ज़रा-सी चूक
पहचाने गए चैंपियन: {a} / {b}
हाथ से निकले चैंपियन: {n}
आपने सभी चैंपियन पहचान लिए!
पड़ोसी के तालाब में जाकर बड़ी होकर ऐसी बनी।
आपकी चुनी मछलियाँ
पड़ोसी का तोहफ़ा
बचपन में
बड़ी होने पर
सीधा शरीर
ज़्यादा गहरा नारंगी
पैटर्न के किनारे साफ़
पैटर्न सिर से पूँछ तक
पीठ टेढ़ी
रंग फीका
पैटर्न के किनारे धुंधले
पैटर्न सिर्फ़ आगे
पैटर्न सिर्फ़ पीछे
पैटर्न सिर्फ़ एक तरफ़
पैटर्न बहुत कम
शरीर
रंग
पैटर्न
छोटी मछली पर टैप करें, जाल उसे आपके टब में ले आएगा।
वापस छोड़ने के लिए टब में मछली पर टैप करें।
इन {m} छोटी मछलियों में से {n} चैंपियन बनेंगी। चुनने के लिए {s} सेकंड हैं।
क्या देखें
लाल निशान शुरू में हल्के नारंगी होते हैं और बढ़ने पर गहरे हो जाते हैं।
जिन्हें आप नहीं चुनते, वे पड़ोसी के तालाब में चली जाती हैं।
कंप्यूटर पर: माउस से क्लिक करें। शुरू या पूरा करने के लिए Enter दबाएँ।
सटीकता: पहले 5 दौर {a}% → पिछले 5 दौर {b}%
शेयर करें
फिर खेलें
कॉपी हो गया
यह ब्राउज़र 3D ग्राफ़िक्स नहीं दिखा सकता।`],
  bn: ['বাংলা', `কই কার্পের জহুরি: ভবিষ্যতের চ্যাম্পিয়ন খুঁজুন
শুরু করুন
কীভাবে খেলবেন
ফিরে যান
প্রস্তুত হচ্ছে
ভবিষ্যতের {n}টি চ্যাম্পিয়ন তুলুন
বাছাই করা
হয়ে গেছে
গামলা ভরে গেছে। আগে একটি ফিরিয়ে দিন।
বছর {n}
চ্যাম্পিয়ন
একটুর জন্য
চেনা চ্যাম্পিয়ন: {a} / {b}
হাতছাড়া চ্যাম্পিয়ন: {n}
আপনি সব চ্যাম্পিয়ন চিনে ফেলেছেন!
পাশের পুকুরে গিয়ে বড় হয়ে এমন হয়েছে।
আপনার বাছাই করা মাছ
প্রতিবেশীর উপহার
ছোটবেলায়
বড় হয়ে
সোজা শরীর
গাঢ় কমলা রং
নকশার কিনারা স্পষ্ট
মাথা থেকে লেজ পর্যন্ত নকশা
পিঠ বাঁকা
রং ফিকে
নকশার কিনারা ঝাপসা
নকশা শুধু সামনে
নকশা শুধু পেছনে
নকশা শুধু এক পাশে
নকশা খুব কম
শরীর
রং
নকশা
ছোট মাছে ট্যাপ করলে জাল দিয়ে আপনার গামলায় উঠবে।
ফিরিয়ে দিতে গামলার মাছে ট্যাপ করুন।
এই {m}টি ছোট মাছের মধ্যে {n}টি চ্যাম্পিয়ন হবে। বাছাইয়ের সময় {s} সেকেন্ড।
কী দেখবেন
লাল দাগ প্রথমে হালকা কমলা থাকে, বড় হলে গাঢ় হয়।
যেগুলো বাছেন না, সেগুলো পাশের পুকুরে চলে যায়।
কম্পিউটারে: মাউস দিয়ে ক্লিক করুন। শুরু বা শেষ করতে Enter চাপুন।
নির্ভুলতা: প্রথম ৫ বার {a}% → শেষ ৫ বার {b}%
শেয়ার
আবার খেলুন
কপি হয়েছে
এই ব্রাউজারে 3D গ্রাফিক্স দেখানো যায় না।`],
  ur: ['اردو', `کوئی مچھلی کے پارکھی: مستقبل کا چیمپئن پہچانیں
شروع کریں
کیسے کھیلیں
واپس
تیاری ہو رہی ہے
مستقبل کے {n} چیمپئن پکڑیں
منتخب
ہو گیا
ٹب بھر گیا ہے۔ پہلے ایک واپس چھوڑیں۔
سال {n}
چیمپئن
بس ذرا سی کمی
پہچانے گئے چیمپئن: {a} / {b}
ہاتھ سے نکلے چیمپئن: {n}
آپ نے سب چیمپئن پہچان لیے!
پڑوسی کے تالاب میں جا کر بڑی ہو کر ایسی بنی۔
آپ کی چنی ہوئی مچھلیاں
پڑوسی کا تحفہ
بچپن میں
بڑی ہونے پر
سیدھا جسم
زیادہ گہرا نارنجی
نقش کے کنارے صاف
نقش سر سے دم تک
کمر ٹیڑھی
رنگ پھیکا
نقش کے کنارے دھندلے
نقش صرف آگے
نقش صرف پیچھے
نقش صرف ایک طرف
نقش بہت کم
جسم
رنگ
نقش
چھوٹی مچھلی پر ٹیپ کریں، جال اسے آپ کے ٹب میں لے آئے گا۔
واپس چھوڑنے کے لیے ٹب میں مچھلی پر ٹیپ کریں۔
ان {m} چھوٹی مچھلیوں میں سے {n} چیمپئن بنیں گی۔ چننے کے لیے {s} سیکنڈ ہیں۔
کیا دیکھیں
سرخ نشان شروع میں ہلکے نارنجی ہوتے ہیں اور بڑھنے پر گہرے ہو جاتے ہیں۔
جنہیں آپ نہیں چنتے وہ پڑوسی کے تالاب میں چلی جاتی ہیں۔
کمپیوٹر پر: ماؤس سے کلک کریں۔ شروع یا ختم کرنے کے لیے Enter دبائیں۔
درستگی: پہلے 5 دور {a}% ← آخری 5 دور {b}%
شیئر کریں
دوبارہ کھیلیں
کاپی ہو گیا
یہ براؤزر 3D گرافکس نہیں دکھا سکتا۔`],
  sw: ['Kiswahili', `Mtambuzi wa Samaki Koi: Mtafute Bingwa
Anza
Jinsi ya kucheza
Rudi
Inaandaliwa
Vua mabingwa {n} wa baadaye
Waliochaguliwa
Tayari
Beseni limejaa. Mrudishe mmoja kwanza.
Mwaka wa {n}
Bingwa
Karibu
Mabingwa uliowatambua: {a} / {b}
Mabingwa waliokuponyoka: {n}
Umewatambua mabingwa wote!
Alihamia bwawa la jirani na akakua hivi.
Samaki uliowachagua
Zawadi kutoka kwa jirani
Alipokuwa mdogo
Alipokua
Mwili ulionyooka
Rangi ya machungwa iliyokolea
Kingo za madoa ni kali
Madoa kuanzia kichwani hadi mkiani
Mgongo uliopinda
Rangi iliyofifia
Kingo za madoa zina ukungu
Madoa mbele tu
Madoa nyuma tu
Madoa upande mmoja tu
Madoa machache mno
Mwili
Rangi
Madoa
Gusa samaki mdogo ili umvue na kumweka kwenye beseni lako.
Mguse ndani ya beseni ili kumrudisha.
Kati ya samaki wadogo {m}, {n} watakuwa mabingwa. Una sekunde {s} za kuchagua.
Mambo ya kuangalia
Madoa mekundu huanza na rangi ya machungwa hafifu, kisha hukolea samaki anapokua.
Samaki usiowachagua huhamia bwawa la jirani.
Kwenye kompyuta: bofya kwa kipanya. Bonyeza Enter kuanza au kumaliza.
Usahihi: raundi 5 za kwanza {a}% → raundi 5 za mwisho {b}%
Shiriki
Cheza tena
Imenakiliwa
Kivinjari hiki hakiwezi kuonyesha picha za 3D.`],
  ta: ['தமிழ்', `கோய் மீன் வல்லுநர்: வருங்கால சாம்பியனைக் கண்டுபிடி
தொடங்கு
விளையாடும் முறை
பின்செல்
தயாராகிறது
வருங்கால சாம்பியன்கள் {n} மீன்களைப் பிடியுங்கள்
தேர்ந்தவை
முடிந்தது
தொட்டி நிரம்பிவிட்டது. முதலில் ஒன்றைத் திரும்ப விடுங்கள்.
ஆண்டு {n}
சாம்பியன்
நூலிழையில் தவறியது
கண்டுபிடித்த சாம்பியன்கள்: {a} / {b}
தப்பிய சாம்பியன்கள்: {n}
எல்லா சாம்பியன்களையும் கண்டுபிடித்தீர்கள்!
பக்கத்துக் குளத்திற்குச் சென்று இப்படி வளர்ந்தது.
நீங்கள் தேர்ந்த மீன்கள்
பக்கத்து வீட்டார் தந்த பரிசு
குஞ்சாக இருந்தபோது
வளர்ந்த பின்
நேரான உடல்
அடர்ந்த ஆரஞ்சு நிறம்
வடிவத்தின் விளிம்பு தெளிவு
தலை முதல் வால் வரை வடிவம்
வளைந்த முதுகு
மங்கிய நிறம்
வடிவத்தின் விளிம்பு மங்கல்
வடிவம் முன்புறம் மட்டும்
வடிவம் பின்புறம் மட்டும்
வடிவம் ஒரு பக்கம் மட்டும்
வடிவம் மிகக் குறைவு
உடல்
நிறம்
வடிவம்
மீன் குஞ்சைத் தட்டினால் வலையால் உங்கள் தொட்டிக்கு வரும்.
தொட்டியில் உள்ள மீனைத் தட்டினால் திரும்ப விடலாம்.
இந்த {m} குஞ்சுகளில் {n} சாம்பியன் ஆகும். தேர்வு செய்ய {s} வினாடிகள் உள்ளன.
கவனிக்க வேண்டியவை
சிவப்புப் புள்ளிகள் முதலில் வெளிர் ஆரஞ்சாக இருந்து, வளர வளர அடர்த்தியாகும்.
நீங்கள் தேர்வு செய்யாத மீன்கள் பக்கத்துக் குளத்திற்குச் செல்லும்.
கணினியில்: மவுஸால் கிளிக் செய்யுங்கள். தொடங்க அல்லது முடிக்க Enter அழுத்துங்கள்.
துல்லியம்: முதல் 5 சுற்று {a}% → கடைசி 5 சுற்று {b}%
பகிர்
மீண்டும் விளையாடு
நகலெடுக்கப்பட்டது
இந்த உலாவியில் 3D படங்களைக் காட்ட முடியாது.`],
};

// 段階2（秋の選別と品評会）の文言
const SHOW = {
  "ja": "秋|秋の選別：もう一度{n}匹（黄色の輪は残した鯉）|品評会に出す1匹をタップ|錦鯉品評会|あなたの鯉|お隣の池の鯉|優勝|準優勝|この鯉は、あなたが見送った子でした。|初夏と秋の2回選び、最後の1匹を品評会に出します。",
  "en": "Autumn|Autumn: choose {n} again (yellow rings are yours)|Tap one koi to enter in the show|Koi Show|Your koi|Neighbor's koi|Winner|Runner-up|You let this one go.|Choose in early summer and again in autumn, then enter one koi in the show.",
  "es": "Otoño|Otoño: elige {n} otra vez (el aro amarillo marca las tuyas)|Toca la koi que irá al concurso|Concurso de koi|Tu koi|La koi del vecino|Primer premio|Segundo premio|A esta la dejaste ir.|Elige a principios de verano y otra vez en otoño; luego presenta una koi al concurso.",
  "pt": "Outono|Outono: escolha {n} de novo (o anel amarelo marca as suas)|Toque na carpa que vai ao concurso|Concurso de carpas|Sua carpa|Carpa do vizinho|Primeiro lugar|Segundo lugar|Esta você deixou ir.|Escolha no início do verão e de novo no outono; depois leve uma carpa ao concurso.",
  "de": "Herbst|Herbst: Wähle wieder {n} (gelber Ring = deine Koi)|Tippe auf den Koi für die Schau|Koi-Schau|Dein Koi|Koi des Nachbarn|Sieger|Zweiter Platz|Diesen Koi hast du ziehen lassen.|Wähle im Frühsommer und noch einmal im Herbst. Dann schickst du einen Koi zur Schau.",
  "fr": "Automne|Automne : encore {n} (anneau jaune : les vôtres)|Touchez la carpe à présenter au concours|Concours de carpes koï|Votre carpe|Carpe du voisin|Premier prix|Deuxième prix|Vous aviez laissé partir celle-ci.|Choisissez au début de l’été, puis en automne, et présentez une carpe au concours.",
  "it": "Autunno|Autunno: scegline ancora {n} (anello giallo: le tue)|Tocca la carpa da portare alla mostra|Mostra di carpe koi|La tua carpa|Carpa del vicino|Primo premio|Secondo premio|Questa l'avevi lasciata andare.|Scegli a inizio estate e di nuovo in autunno, poi porta una carpa alla mostra.",
  "ko": "가을|가을 선별: 다시 {n}마리 (노란 고리는 내 잉어)|품평회에 나갈 한 마리를 탭하세요|비단잉어 품평회|내 잉어|이웃 연못의 잉어|우승|준우승|당신이 보내 준 바로 그 잉어예요.|초여름과 가을에 두 번 고른 뒤, 한 마리를 품평회에 내보내요.",
  "zh-Hant": "秋天|秋天：再選 {n} 條（黃圈是你的錦鯉）|點選要參加品評會的一條|錦鯉品評會|你的錦鯉|鄰居的錦鯉|冠軍獎|亞軍獎|這條就是你當初放走的錦鯉。|初夏和秋天各選一次，最後派一條參加品評會。",
  "id": "Musim gugur|Musim gugur: pilih {n} lagi (cincin kuning = milikmu)|Ketuk satu koi untuk ikut kontes|Kontes Koi|Koi kamu|Koi tetangga|Juara pertama|Juara kedua|Koi ini dulu kamu lepaskan.|Pilih di awal musim panas dan sekali lagi di musim gugur, lalu ikutkan satu koi ke kontes.",
  "ru": "Осень|Осень: снова выберите {n} (жёлтое кольцо — ваши кои)|Коснитесь кои, который поедет на выставку|Выставка кои|Ваш кои|Кои соседа|Первое место|Второе место|Этого кои вы отпустили.|Выберите в начале лета и ещё раз осенью, а затем отправьте одного кои на выставку.",
  "vi": "Mùa thu|Mùa thu: chọn lại {n} con (vòng vàng là cá của bạn)|Chạm vào con cá sẽ đi thi|Hội thi cá Koi|Cá của bạn|Cá của hàng xóm|Giải nhất|Giải nhì|Đây là con cá bạn đã bỏ qua.|Chọn vào đầu hè và lần nữa vào mùa thu, rồi đưa một con đi thi.",
  "tr": "Sonbahar|Sonbahar: yine {n} balık seç (sarı halkalılar senin)|Yarışmaya katılacak koiye dokun|Koi Yarışması|Senin koin|Komşunun koisi|Birinci|İkinci|Bu koiyi sen bırakmıştın.|Yaz başında ve sonbaharda seçim yap, sonra bir koiyi yarışmaya sok.",
  "th": "ฤดูใบไม้ร่วง|ฤดูใบไม้ร่วง: เลือกอีก {n} ตัว (วงสีเหลืองคือปลาของคุณ)|แตะปลาที่จะส่งเข้าประกวด|งานประกวดปลาคาร์ป|ปลาของคุณ|ปลาของเพื่อนบ้าน|ชนะเลิศ|รองชนะเลิศ|ตัวนี้คือปลาที่คุณปล่อยไป|เลือกช่วงต้นฤดูร้อนและอีกครั้งในฤดูใบไม้ร่วง แล้วส่งหนึ่งตัวเข้าประกวด",
  "ar": "الخريف|الخريف: اختر {n} من جديد (الحلقة الصفراء لأسماكك)|المس السمكة التي ستشارك في المعرض|معرض أسماك الكوي|سمكتك|سمكة الجيران|المركز الأول|المركز الثاني|هذه السمكة تركتها ترحل.|اختر في بداية الصيف ثم مرة أخرى في الخريف، وبعدها شارك بسمكة واحدة في المعرض.",
  "hi": "पतझड़|पतझड़: फिर से {n} चुनें (पीला घेरा आपकी मछली)|प्रतियोगिता के लिए एक मछली पर टैप करें|कोई मछली प्रतियोगिता|आपकी मछली|पड़ोसी की मछली|प्रथम स्थान|दूसरा स्थान|इसे आपने जाने दिया था।|गर्मी की शुरुआत में और फिर पतझड़ में चुनें, फिर एक मछली को प्रतियोगिता में भेजें।",
  "bn": "শরৎ|শরৎ: আবার {n}টি বাছুন (হলুদ বৃত্ত আপনার মাছ)|প্রতিযোগিতার জন্য একটি মাছে ট্যাপ করুন|কই কার্প প্রতিযোগিতা|আপনার মাছ|প্রতিবেশীর মাছ|প্রথম স্থান|দ্বিতীয় স্থান|এটিকে আপনি যেতে দিয়েছিলেন।|গ্রীষ্মের শুরুতে ও শরতে দুবার বাছুন, তারপর একটি মাছ প্রতিযোগিতায় পাঠান।",
  "ur": "خزاں|خزاں: دوبارہ {n} چنیں (پیلا حلقہ آپ کی مچھلی)|مقابلے کے لیے ایک مچھلی پر ٹیپ کریں|کوئی مچھلی کا مقابلہ|آپ کی مچھلی|پڑوسی کی مچھلی|پہلا انعام|دوسرا انعام|اسے آپ نے جانے دیا تھا۔|گرمی کے شروع میں اور پھر خزاں میں چنیں، پھر ایک مچھلی مقابلے میں بھیجیں۔",
  "sw": "Vuli|Vuli: chagua {n} tena (pete ya njano ni wako)|Gusa samaki atakayeshindana|Shindano la Koi|Samaki wako|Samaki wa jirani|Mshindi wa kwanza|Mshindi wa pili|Huyu ulimwacha aende.|Chagua mwanzoni mwa kiangazi na tena wakati wa vuli, kisha mpeleke samaki mmoja kwenye shindano.",
  "ta": "இலையுதிர் காலம்|இலையுதிர் காலம்: மீண்டும் {n} தேர்வு (மஞ்சள் வளையம் உங்கள் மீன்)|போட்டிக்கு அனுப்பும் மீனைத் தட்டுங்கள்|கோய் மீன் போட்டி|உங்கள் மீன்|பக்கத்து வீட்டு மீன்|முதல் பரிசு|இரண்டாம் பரிசு|இதை நீங்கள் போக விட்டீர்கள்.|கோடைத் தொடக்கத்திலும் இலையுதிர் காலத்திலும் தேர்வு செய்து, ஒரு மீனைப் போட்டிக்கு அனுப்புங்கள்.",
};

export const LANGS = Object.fromEntries(Object.entries(RAW).map(([k, [name, text]]) => {
  const lines = [...text.split('\n'), ...SHOW[k].split('|')];
  return [k, { name, count: lines.length, text: Object.fromEntries(KEYS.map((key, i) => [key, lines[i]])) }];
}));
export { KEYS };

// 題名と印に使う書体（その言語のものだけ読み込む）
const FONTS = {
  ja: 'Yuji Syuku', 'zh-Hant': 'LXGW WenKai TC:wght@700', ko: 'Gowun Batang:wght@700',
  th: 'Trirong:wght@700', ar: 'Amiri:wght@700', ur: 'Amiri:wght@700', hi: 'Tiro Devanagari Hindi',
  bn: 'Tiro Bangla', ta: 'Tiro Tamil',
};

let current = 'en';
export const lang = () => current;
export const t = (key, vars = {}) => LANGS[current].text[key].replace(/\{(\w)\}/g, (_, k) => vars[k]);

export function pickLanguage(wanted) {
  const find = (c) => {
    const s = (c || '').toLowerCase();
    if (s.startsWith('zh')) return 'zh-Hant';
    if (s.startsWith('in')) return 'id';
    return Object.keys(LANGS).find((k) => k === s.split('-')[0]);
  };
  for (const c of wanted) { const k = find(c); if (k) return k; }
  return 'en';
}

export function setLanguage(k) {
  current = k;
  const root = document.documentElement;
  root.lang = k;
  root.dir = k === 'ar' || k === 'ur' ? 'rtl' : 'ltr';
  document.title = t('title');
  const font = FONTS[k] || 'Alegreya:wght@800';
  root.style.setProperty('--display', `"${font.split(':')[0]}"`);
  const id = `font-${k}`;
  if (!document.getElementById(id)) {
    const l = document.createElement('link');
    l.id = id; l.rel = 'stylesheet';
    l.href = `https://fonts.googleapis.com/css2?family=${font.replace(/ /g, '+')}&display=swap`;
    document.head.append(l);
  }
  for (const e of document.querySelectorAll('[data-t]')) e.textContent = t(e.dataset.t);
}
