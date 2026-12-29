// 20言語の文言。1行が1項目で、並びは KEYS と同じ。
const KEYS = `title how back loading goal keep decide full year champ almost got away perfect pond picks gift baby adult
g_body g_red g_edge g_layout b_body b_red b_edge b_front b_rear b_side b_few s_body s_color s_pattern
h_scoop h_back h_rule h_look h_red h_rest pc share again copied nogl
autumn goal2 final show yours rival win second seen h_flow
mypond empty more joined score best acc eye fast trend g_sumi b_sumi h_sanke h_score v_kohaku v_sanke
sound_on sound_off easy hard easy_s hard_s
pause resume redo_q redo_go redo_no redo_fail redone privacy adset quit`.split(/\s+/);

const RAW = {
  ja: ['日本語', `錦鯉の目利き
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
シェア
もう1回
コピーしました
このブラウザでは3Dを表示できません。`],
  en: ['English', `Koi Judge: Spot the Champion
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
When young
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
Tap a young koi to scoop it into your tub.
Tap it in your tub to put it back.
{n} of these {m} young koi will become champions. You have {s} seconds to choose.
What to look for
Red markings start out pale orange and deepen as the koi grows.
Koi you don't choose move to the neighbor's pond.
On a computer: click with the mouse. Press Enter to start or finish.
Share
Play again
Copied
This browser can't show 3D graphics.`],
  es: ['Español', `Ojo de experto: descubre la carpa koi campeona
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
Compartir
Jugar otra vez
Copiado
Este navegador no puede mostrar gráficos 3D.`],
  pt: ['Português', `Olho de mestre: descubra a carpa campeã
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
Compartilhar
Jogar de novo
Copiado
Este navegador não consegue mostrar gráficos 3D.`],
  de: ['Deutsch', `Koi-Kenner: Finde den Champion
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
Teilen
Noch einmal
Kopiert
Dieser Browser kann keine 3D-Grafik anzeigen.`],
  fr: ['Français', `L’œil du maître : trouvez la carpe championne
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
Partager
Rejouer
Copié
Ce navigateur ne peut pas afficher la 3D.`],
  it: ['Italiano', `Occhio da maestro: trova la carpa campionessa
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
Condividi
Gioca ancora
Copiato
Questo browser non può mostrare la grafica 3D.`],
  ko: ['한국어', `비단잉어 감별사: 미래의 챔피언을 찾아라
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
공유
다시 하기
복사했어요
이 브라우저에서는 3D를 표시할 수 없어요.`],
  'zh-Hant': ['繁體中文', `錦鯉鑑定師：找出未來冠軍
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
分享
再玩一次
已複製
這個瀏覽器無法顯示 3D 畫面。`],
  id: ['Bahasa Indonesia', `Juri Koi: Temukan Sang Juara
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
Bagikan
Main lagi
Tersalin
Browser ini tidak dapat menampilkan grafik 3D.`],
  ru: ['Русский', `Знаток карпов кои: найди чемпиона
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
Поделиться
Ещё раз
Скопировано
Этот браузер не поддерживает 3D-графику.`],
  vi: ['Tiếng Việt', `Tinh mắt chọn cá Koi: Tìm nhà vô địch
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
Chia sẻ
Chơi lại
Đã sao chép
Trình duyệt này không hiển thị được đồ họa 3D.`],
  tr: ['Türkçe', `Koi Ustası: Şampiyonu Bul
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
Paylaş
Tekrar oyna
Kopyalandı
Bu tarayıcı 3D grafik gösteremiyor.`],
  th: ['ไทย', `เซียนปลาคาร์ป: ตามหาแชมป์ในอนาคต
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
แชร์
เล่นอีกครั้ง
คัดลอกแล้ว
เบราว์เซอร์นี้แสดงภาพ 3D ไม่ได้`],
  ar: ['العربية', `خبير أسماك الكوي: اكتشف البطل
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
مشاركة
العب مجددًا
تم النسخ
هذا المتصفح لا يستطيع عرض الرسوم ثلاثية الأبعاد.`],
  hi: ['हिन्दी', `कोई मछली के पारखी: भावी चैंपियन पहचानो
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
छोटी उम्र में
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
शेयर करें
फिर खेलें
कॉपी हो गया
यह ब्राउज़र 3D ग्राफ़िक्स नहीं दिखा सकता।`],
  bn: ['বাংলা', `কই কার্পের জহুরি: ভবিষ্যতের চ্যাম্পিয়ন খুঁজুন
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
ছোট অবস্থায়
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
শেয়ার
আবার খেলুন
কপি হয়েছে
এই ব্রাউজারে 3D গ্রাফিক্স দেখানো যায় না।`],
  ur: ['اردو', `کوئی مچھلی کے پارکھی: مستقبل کا چیمپئن پہچانیں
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
چھوٹی عمر میں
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
شیئر کریں
دوبارہ کھیلیں
کاپی ہو گیا
یہ براؤزر 3D گرافکس نہیں دکھا سکتا۔`],
  sw: ['Kiswahili', `Mtambuzi wa Samaki Koi: Mtafute Bingwa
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
Shiriki
Cheza tena
Imenakiliwa
Kivinjari hiki hakiwezi kuonyesha picha za 3D.`],
  ta: ['தமிழ்', `கோய் மீன் வல்லுநர்: வருங்கால சாம்பியனைக் கண்டுபிடி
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
பகிர்
மீண்டும் விளையாடு
நகலெடுக்கப்பட்டது
இந்த உலாவியில் 3D படங்களைக் காட்ட முடியாது.`],
};

// 段階2（秋の選別と品評会）の文言
const SHOW = {
  "ja": "秋|もう一度{n}匹（黄色の輪は残した鯉）|品評会に出す1匹をタップ|錦鯉品評会|あなたの鯉|お隣の池の鯉|優勝|準優勝|この鯉は、​あなたが​見送った​子でした。|初夏と秋の2回選び、最後の1匹を品評会に出します。",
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

// 段階3（大正三色、得点、自分の池）の文言
const POND = {
  "ja": "自分の池|品評会に出した鯉が、ここで泳ぎます。|ほかの鯉を見る|この鯉は、自分の池に入りました。|得点|最高|的中率|目利き|早決め|的中率の移り変わり|うっすらした影がまとまっている（のちの黒）|影が細かく散っている|大正三色の黒は、あとから出てきます。稚魚のうちは、うっすらした影が目印です。|名魚を続けて当てると点が増えます。早く決めると、残り時間も点になります。|紅白|大正三色",
  "en": "My pond|Koi you enter in the show will swim here.|See other koi|This koi now lives in your pond.|Score|Best|Accuracy|Good eye|Quick choice|Your accuracy over time|Faint shadows in neat groups (future black)|Shadows scattered in tiny specks|A Sanke's black markings appear later. In young koi, look for faint shadows.|Champions in a row score more. Choose early and the time left adds points.|Kohaku|Taisho Sanke",
  "es": "Mi estanque|Aquí nadarán las koi que lleves al concurso.|Ver otras koi|Esta koi ya vive en tu estanque.|Puntos|Récord|Aciertos|Buen ojo|Rapidez|Tus aciertos con el tiempo|Sombras tenues bien agrupadas (futuro negro)|Sombras dispersas en motitas|El negro de la Sanke aparece más tarde. En las crías, busca sombras tenues.|Acertar varias seguidas da más puntos. Si decides pronto, el tiempo restante también suma.|Kohaku|Taisho Sanke",
  "pt": "Meu lago|As carpas que forem ao concurso vão nadar aqui.|Ver outras carpas|Esta carpa agora vive no seu lago.|Pontos|Recorde|Acertos|Bom olho|Rapidez|Seus acertos ao longo do tempo|Sombras leves bem agrupadas (futuro preto)|Sombras espalhadas em pintinhas|O preto da Sanke aparece mais tarde. Nos filhotes, procure sombras leves.|Acertar várias seguidas vale mais. Se decidir cedo, o tempo restante vira pontos.|Kohaku|Taisho Sanke",
  "de": "Mein Teich|Koi, die du zur Schau schickst, schwimmen hier.|Andere Koi ansehen|Dieser Koi lebt jetzt in deinem Teich.|Punkte|Rekord|Trefferquote|Gutes Auge|Schnelle Wahl|Deine Trefferquote im Verlauf|Zarte Schatten in klaren Gruppen (später schwarz)|Schatten in kleinen Sprenkeln verstreut|Das Schwarz des Sanke erscheint erst später. Achte bei Jungfischen auf zarte Schatten.|Mehrere Champions in Folge bringen mehr Punkte. Wer früh wählt, bekommt Punkte für die Restzeit.|Kohaku|Taisho Sanke",
  "fr": "Mon étang|Les carpes présentées au concours nageront ici.|Voir d’autres carpes|Cette carpe vit maintenant dans votre étang.|Score|Record|Réussite|Bon œil|Rapidité|Votre réussite au fil du temps|Ombres légères bien groupées (futur noir)|Ombres éparpillées en petits points|Le noir de la Sanke apparaît plus tard. Chez les petits, cherchez des ombres légères.|Plusieurs championnes d’affilée rapportent plus. Le temps restant donne aussi des points.|Kohaku|Taisho Sanke",
  "it": "Il mio stagno|Le carpe che porti alla mostra nuoteranno qui.|Vedi altre carpe|Questa carpa ora vive nel tuo stagno.|Punti|Record|Precisione|Buon occhio|Rapidità|La tua precisione nel tempo|Ombre tenui ben raggruppate (futuro nero)|Ombre sparse in puntini|Il nero della Sanke compare più tardi. Nei piccoli, cerca ombre tenui.|Più campionesse di fila valgono di più. Se scegli presto, anche il tempo rimasto dà punti.|Kohaku|Taisho Sanke",
  "ko": "내 연못|품평회에 나간 잉어가 여기서 헤엄쳐요.|다른 잉어 보기|이 잉어는 이제 내 연못에 살아요.|점수|최고|적중률|안목|빠른 결정|적중률 변화|옅은 그림자가 잘 모여 있음 (나중의 검정)|그림자가 잘게 흩어져 있음|다이쇼 산쇼쿠의 검정은 나중에 나타나요. 새끼 때는 옅은 그림자를 찾으세요.|챔피언을 연달아 맞히면 점수가 커져요. 빨리 정하면 남은 시간도 점수가 돼요.|고하쿠|다이쇼 산쇼쿠",
  "zh-Hant": "我的池塘|參加過品評會的錦鯉會在這裡游。|看其他錦鯉|這條錦鯉已經住進你的池塘。|得分|最高|命中率|眼力|快速決定|命中率的變化|淡淡的影子聚在一起（日後的黑色）|影子散成細點|大正三色的黑色之後才會出現。幼魚時要找淡淡的影子。|連續選中冠軍，得分會更高。早點決定，剩餘時間也會算分。|紅白|大正三色",
  "id": "Kolamku|Koi yang ikut kontes akan berenang di sini.|Lihat koi lain|Koi ini sekarang tinggal di kolammu.|Skor|Terbaik|Ketepatan|Mata jeli|Cepat memilih|Ketepatanmu dari waktu ke waktu|Bayangan tipis mengelompok rapi (calon hitam)|Bayangan tersebar jadi bintik kecil|Warna hitam Sanke muncul belakangan. Pada anak koi, cari bayangan tipis.|Juara berturut-turut memberi skor lebih besar. Pilih lebih cepat, sisa waktu jadi poin.|Kohaku|Taisho Sanke",
  "ru": "Мой пруд|Здесь будут плавать кои, побывавшие на выставке.|Другие кои|Этот кои теперь живёт в вашем пруду.|Очки|Рекорд|Точность|Верный глаз|Быстрый выбор|Как меняется ваша точность|Лёгкие тени собраны в пятна (будущий чёрный)|Тени рассыпаны мелкими точками|Чёрный цвет у Тайсё Санкэ появляется позже. У мальков ищите лёгкие тени.|Чемпионы подряд дают больше очков. Оставшееся время тоже приносит очки.|Кохаку|Тайсё Санкэ",
  "vi": "Ao của tôi|Cá đã đi thi sẽ bơi ở đây.|Xem cá khác|Con cá này giờ sống trong ao của bạn.|Điểm|Cao nhất|Độ chính xác|Tinh mắt|Chọn nhanh|Độ chính xác của bạn theo thời gian|Bóng mờ tụ thành mảng (sau này là màu đen)|Bóng mờ rải rác thành đốm nhỏ|Màu đen của Sanke xuất hiện muộn hơn. Ở cá con, hãy tìm bóng mờ.|Chọn đúng liên tiếp được nhiều điểm hơn. Chọn sớm thì thời gian còn lại cũng thành điểm.|Kohaku|Taisho Sanke",
  "tr": "Benim göletim|Yarışmaya katılan koiler burada yüzer.|Diğer koileri gör|Bu koi artık senin göletinde yaşıyor.|Puan|En iyi|İsabet|Keskin göz|Hızlı seçim|Zaman içinde isabetin|Düzgün kümelenmiş soluk gölgeler (ileride siyah)|Küçük benekler halinde dağınık gölgeler|Sanke'nin siyahı sonradan ortaya çıkar. Yavrularda soluk gölgeleri ara.|Art arda şampiyon bulmak daha çok puan getirir. Erken seçersen kalan süre de puan olur.|Kohaku|Taisho Sanke",
  "th": "บ่อของฉัน|ปลาที่ส่งเข้าประกวดจะว่ายอยู่ที่นี่|ดูปลาตัวอื่น|ปลาตัวนี้มาอยู่ในบ่อของคุณแล้ว|คะแนน|สูงสุด|ความแม่นยำ|ตาแหลม|ตัดสินใจเร็ว|ความแม่นยำที่ผ่านมา|เงาจางๆ รวมเป็นกลุ่ม (จะเป็นสีดำ)|เงากระจายเป็นจุดเล็กๆ|สีดำของซันเก้จะขึ้นทีหลัง ตอนเป็นลูกปลาให้มองหาเงาจางๆ|เลือกแชมป์ถูกติดกันได้คะแนนมากขึ้น ตัดสินใจเร็ว เวลาที่เหลือก็เป็นคะแนน|โคฮากุ|ไทโช ซันเก้",
  "ar": "بركتي|هنا تسبح الأسماك التي شاركت في المعرض.|شاهد أسماكًا أخرى|هذه السمكة تعيش الآن في بركتك.|النقاط|الأفضل|الدقة|عين خبيرة|اختيار سريع|تطور دقتك|ظلال خفيفة متجمعة (ستصبح سوداء)|ظلال متناثرة كنقاط صغيرة|يظهر اللون الأسود لدى سانكي لاحقًا. ابحث عن ظلال خفيفة في الصغار.|اختيار أبطال متتالين يمنح نقاطًا أكثر، والوقت المتبقي يضيف نقاطًا أيضًا.|كوهاكو|تايشو سانكي",
  "hi": "मेरा तालाब|प्रतियोगिता में गई मछलियाँ यहाँ तैरेंगी।|दूसरी मछलियाँ देखें|यह मछली अब आपके तालाब में रहती है।|अंक|सर्वश्रेष्ठ|सटीकता|पारखी नज़र|जल्दी फ़ैसला|समय के साथ आपकी सटीकता|हल्की छाया साफ़ समूहों में (आगे चलकर काली)|छाया छोटे छींटों में बिखरी|सांके का काला रंग बाद में आता है। छोटी उम्र में हल्की छाया ढूँढें।|लगातार चैंपियन चुनने पर ज़्यादा अंक मिलते हैं। जल्दी चुनें तो बचा समय भी अंक देता है।|कोहाकू|ताइशो सांके",
  "bn": "আমার পুকুর|প্রতিযোগিতায় পাঠানো মাছ এখানে সাঁতার কাটবে।|অন্য মাছ দেখুন|এই মাছটি এখন আপনার পুকুরে থাকে।|স্কোর|সেরা|নির্ভুলতা|জহুরির চোখ|দ্রুত সিদ্ধান্ত|সময়ের সঙ্গে আপনার নির্ভুলতা|হালকা ছায়া গুছিয়ে আছে (পরে কালো হবে)|ছায়া ছোট ছোট ফোঁটায় ছড়ানো|সাঙ্কের কালো রং পরে আসে। ছোট মাছে হালকা ছায়া খুঁজুন।|পরপর চ্যাম্পিয়ন বাছলে বেশি স্কোর। আগে বাছলে বাকি সময়ও স্কোরে যোগ হয়।|কোহাকু|তাইশো সাঙ্কে",
  "ur": "میرا تالاب|مقابلے میں گئی مچھلیاں یہاں تیریں گی۔|دوسری مچھلیاں دیکھیں|یہ مچھلی اب آپ کے تالاب میں رہتی ہے۔|اسکور|بہترین|درستگی|پارکھی نظر|جلد فیصلہ|وقت کے ساتھ آپ کی درستگی|ہلکے سائے اکٹھے ہیں (بعد میں سیاہ)|سائے چھوٹے نقطوں میں بکھرے ہوئے|سانکے کا سیاہ رنگ بعد میں آتا ہے۔ چھوٹی عمر میں ہلکے سائے تلاش کریں۔|لگاتار چیمپئن چننے پر زیادہ اسکور ملتا ہے۔ جلد چنیں تو بچا ہوا وقت بھی اسکور بنتا ہے۔|کوہاکو|تائیشو سانکے",
  "sw": "Bwawa langu|Samaki walioshindana wataogelea hapa.|Ona samaki wengine|Samaki huyu sasa anaishi kwenye bwawa lako.|Alama|Bora zaidi|Usahihi|Jicho kali|Uamuzi wa haraka|Usahihi wako kwa muda|Vivuli hafifu vilivyokusanyika (vitakuwa vyeusi)|Vivuli vilivyotawanyika kama vidoa vidogo|Weusi wa Sanke hutokea baadaye. Kwa wadogo, tafuta vivuli hafifu.|Mabingwa mfululizo huleta alama zaidi. Ukichagua mapema, muda uliobaki huongeza alama.|Kohaku|Taisho Sanke",
  "ta": "என் குளம்|போட்டிக்குச் சென்ற மீன்கள் இங்கே நீந்தும்.|மற்ற மீன்களைப் பார்|இந்த மீன் இப்போது உங்கள் குளத்தில் வாழ்கிறது.|புள்ளிகள்|சிறந்தது|துல்லியம்|கூரிய கண்|விரைவு முடிவு|காலப்போக்கில் உங்கள் துல்லியம்|மெல்லிய நிழல்கள் சேர்ந்து உள்ளன (பின்னர் கருப்பு)|நிழல்கள் சிறு புள்ளிகளாகச் சிதறி உள்ளன|சாங்கேயின் கருப்பு நிறம் பின்னர் தோன்றும். குஞ்சுகளில் மெல்லிய நிழலைத் தேடுங்கள்.|தொடர்ந்து சாம்பியன்களைத் தேர்ந்தால் அதிக புள்ளிகள். விரைவாக முடிவெடுத்தால் மீதி நேரமும் புள்ளியாகும்.|கோஹாகு|தைஷோ சாங்கே",
};

const SOUND = {
  "ja": "音：あり|音：なし",
  "en": "Sound on|Sound off",
  "es": "Sonido: sí|Sonido: no",
  "pt": "Som: sim|Som: não",
  "de": "Ton an|Ton aus",
  "fr": "Son activé|Son coupé",
  "it": "Audio sì|Audio no",
  "ko": "소리 켬|소리 끔",
  "zh-Hant": "音效：開|音效：關",
  "id": "Suara: ya|Suara: tidak",
  "ru": "Звук вкл.|Звук выкл.",
  "vi": "Bật tiếng|Tắt tiếng",
  "tr": "Ses açık|Ses kapalı",
  "th": "เปิดเสียง|ปิดเสียง",
  "ar": "الصوت مفعّل|الصوت مغلق",
  "hi": "आवाज़ चालू|आवाज़ बंद",
  "bn": "শব্দ চালু|শব্দ বন্ধ",
  "ur": "آواز آن|آواز بند",
  "sw": "Sauti: ndiyo|Sauti: hapana",
  "ta": "ஒலி உண்டு|ஒலி இல்லை",
};

// 難しさの選び方
const LEVEL = {
  "ja": "やさしい|むずかしい|紅白だけ。まずはこちら|大正三色も泳ぐ",
  "en": "Easy|Hard|Red and white koi. Start here|Black markings appear too",
  "es": "Fácil|Difícil|Koi rojas y blancas. Empieza aquí|También con manchas negras",
  "pt": "Fácil|Difícil|Carpas vermelhas e brancas. Comece aqui|Também com manchas pretas",
  "de": "Leicht|Schwer|Rot-weiße Koi. Hier beginnen|Auch mit schwarzen Flecken",
  "fr": "Facile|Difficile|Carpes rouges et blanches. Commencez ici|Avec aussi des taches noires",
  "it": "Facile|Difficile|Carpe rosse e bianche. Inizia da qui|Anche con macchie nere",
  "ko": "쉬움|어려움|빨강과 하양뿐. 여기서 시작하세요|검은 무늬 잉어도 나와요",
  "zh-Hant": "簡單|困難|只有紅白錦鯉，先從這裡開始|還有帶黑斑的錦鯉",
  "id": "Mudah|Sulit|Koi merah putih. Mulai di sini|Ada juga yang bercorak hitam",
  "ru": "Легко|Сложно|Красно-белые кои. Начните здесь|Есть и с чёрными пятнами",
  "vi": "Dễ|Khó|Cá đỏ trắng. Bắt đầu ở đây|Có cả cá đốm đen",
  "tr": "Kolay|Zor|Kırmızı beyaz koiler. Buradan başla|Siyah lekeliler de var",
  "th": "ง่าย|ยาก|มีแต่ปลาแดงขาว เริ่มที่นี่|มีปลาลายดำด้วย",
  "ar": "سهل|صعب|أسماك حمراء وبيضاء. ابدأ هنا|ومعها أسماك ببقع سوداء",
  "hi": "आसान|कठिन|लाल-सफ़ेद मछलियाँ। यहाँ से शुरू करें|काले धब्बों वाली भी",
  "bn": "সহজ|কঠিন|লাল-সাদা মাছ। এখান থেকে শুরু করুন|কালো ছোপের মাছও আছে",
  "ur": "آسان|مشکل|سرخ اور سفید مچھلیاں۔ یہاں سے شروع کریں|سیاہ دھبوں والی بھی",
  "sw": "Rahisi|Ngumu|Koi wekundu na weupe. Anzia hapa|Wapo pia wenye madoa meusi",
  "ta": "எளிது|கடினம்|சிவப்பு வெள்ளை மீன்கள். இங்கே தொடங்குங்கள்|கருப்புப் புள்ளி மீன்களும் உண்டு",
};

// 一時停止と、アプリ版の広告まわり
const APP = {
  "ja": "一時停止|再開|この鯉を、すくいに戻る？|広告を見て、選びなおす|このまま結果へ（{s}）|広告を読み込めませんでした|やり直し {n}回|プライバシーポリシー|広告の設定|タイトルへ",
  "en": "Paused|Resume|Go back and scoop this koi?|Watch an ad and choose again|Go to results ({s})|The ad could not be loaded|Retries: {n}|Privacy policy|Ad settings|Quit to title",
  "es": "En pausa|Continuar|¿Volver a por esta koi?|Ver un anuncio y elegir otra vez|Ir a los resultados ({s})|No se pudo cargar el anuncio|Reintentos: {n}|Política de privacidad|Ajustes de anuncios|Salir al inicio",
  "pt": "Em pausa|Continuar|Voltar para pegar esta carpa?|Ver um anúncio e escolher de novo|Ir para o resultado ({s})|Não foi possível carregar o anúncio|Novas tentativas: {n}|Política de privacidade|Configurações de anúncios|Sair para o início",
  "de": "Pause|Weiter|Zurück und diesen Koi holen?|Werbung ansehen und neu wählen|Zum Ergebnis ({s})|Werbung konnte nicht geladen werden|Neue Versuche: {n}|Datenschutz|Werbeeinstellungen|Zum Titelbildschirm",
  "fr": "En pause|Reprendre|Revenir pêcher cette carpe ?|Voir une pub et rechoisir|Voir le résultat ({s})|La publicité n’a pas pu être chargée|Nouveaux essais : {n}|Confidentialité|Paramètres publicitaires|Retour à l’accueil",
  "it": "In pausa|Riprendi|Tornare a prendere questa carpa?|Guarda un annuncio e scegli di nuovo|Vai ai risultati ({s})|Impossibile caricare l’annuncio|Nuovi tentativi: {n}|Informativa sulla privacy|Impostazioni annunci|Torna al titolo",
  "ko": "일시정지|계속하기|이 잉어를 뜨러 돌아갈까요?|광고 보고 다시 고르기|결과 보기 ({s})|광고를 불러오지 못했습니다|다시 하기 {n}회|개인정보처리방침|광고 설정|타이틀로",
  "zh-Hant": "暫停|繼續|要回去撈這條錦鯉嗎？|看廣告，重新挑選|直接看結果（{s}）|無法載入廣告|重來 {n} 次|隱私權政策|廣告設定|回到標題",
  "id": "Jeda|Lanjutkan|Kembali untuk menciduk koi ini?|Tonton iklan dan pilih lagi|Lihat hasil ({s})|Iklan tidak dapat dimuat|Pilih ulang: {n}|Kebijakan privasi|Setelan iklan|Ke layar judul",
  "ru": "Пауза|Продолжить|Вернуться за этим карпом?|Посмотреть рекламу и выбрать снова|К результатам ({s})|Не удалось загрузить рекламу|Повторов: {n}|Политика конфиденциальности|Настройки рекламы|В главное меню",
  "vi": "Tạm dừng|Tiếp tục|Quay lại vớt chú cá này?|Xem quảng cáo và chọn lại|Xem kết quả ({s})|Không tải được quảng cáo|Chọn lại: {n}|Chính sách quyền riêng tư|Cài đặt quảng cáo|Về màn hình chính",
  "tr": "Duraklatıldı|Devam et|Bu koi için geri dönülsün mü?|Reklam izle ve yeniden seç|Sonuçlara git ({s})|Reklam yüklenemedi|Yeniden deneme: {n}|Gizlilik politikası|Reklam ayarları|Ana ekrana dön",
  "th": "หยุดชั่วคราว|เล่นต่อ|กลับไปช้อนปลาตัวนี้ไหม?|ดูโฆษณาแล้วเลือกใหม่|ไปที่ผลลัพธ์ ({s})|โหลดโฆษณาไม่ได้|เลือกใหม่ {n} ครั้ง|นโยบายความเป็นส่วนตัว|ตั้งค่าโฆษณา|กลับหน้าแรก",
  "ar": "إيقاف مؤقت|متابعة|هل تعود لالتقاط هذه السمكة؟|شاهد إعلانًا واختر من جديد|إلى النتائج ({s})|تعذّر تحميل الإعلان|إعادة المحاولة: {n}|سياسة الخصوصية|إعدادات الإعلانات|إلى الشاشة الرئيسية",
  "hi": "रुका हुआ|जारी रखें|इस मछली को पकड़ने वापस जाएँ?|विज्ञापन देखें और फिर से चुनें|परिणाम देखें ({s})|विज्ञापन लोड नहीं हो सका|दोबारा कोशिश: {n}|गोपनीयता नीति|विज्ञापन सेटिंग|मुख्य स्क्रीन पर जाएँ",
  "bn": "বিরতি|চালিয়ে যান|এই মাছটি তুলতে ফিরে যাবেন?|বিজ্ঞাপন দেখে আবার বাছুন|ফলাফলে যান ({s})|বিজ্ঞাপন লোড করা যায়নি|আবার চেষ্টা: {n}|গোপনীয়তা নীতি|বিজ্ঞাপন সেটিংস|মূল পর্দায় যান",
  "ur": "وقفہ|جاری رکھیں|اس مچھلی کو پکڑنے واپس جائیں؟|اشتہار دیکھیں اور دوبارہ چنیں|نتائج دیکھیں ({s})|اشتہار لوڈ نہیں ہو سکا|دوبارہ کوشش: {n}|رازداری کی پالیسی|اشتہار کی ترتیبات|مرکزی اسکرین پر جائیں",
  "sw": "Imesitishwa|Endelea|Urudi kumchota samaki huyu?|Tazama tangazo uchague tena|Nenda kwenye matokeo ({s})|Tangazo halikupakiwa|Majaribio mapya: {n}|Sera ya faragha|Mipangilio ya matangazo|Rudi mwanzo",
  "ta": "இடைநிறுத்தம்|தொடரவும்|இந்த மீனைப் பிடிக்கத் திரும்பலாமா?|விளம்பரம் பார்த்து மீண்டும் தேர்வுசெய்|முடிவுகளுக்குச் செல் ({s})|விளம்பரத்தை ஏற்ற முடியவில்லை|மறுமுயற்சி: {n}|தனியுரிமைக் கொள்கை|விளம்பர அமைப்புகள்|முகப்புக்குச் செல்",
};

export const LANGS = Object.fromEntries(Object.entries(RAW).map(([k, [name, text]]) => {
  const lines = [...text.split('\n'), ...SHOW[k].split('|'), ...POND[k].split('|'), ...SOUND[k].split('|'), ...LEVEL[k].split('|'), ...APP[k].split('|')];
  return [k, { name, count: lines.length, text: Object.fromEntries(KEYS.map((key, i) => [key, lines[i]])) }];
}));
export { KEYS };

// 題名と印に使う書体（その言語のものだけ読み込む）。ファイルは scripts/fetch-fonts.mjs で作る
const face = (family, weight, file) => ({ family, weight, file });
const amiri = face('Amiri', 700, 'amiri');
export const FONTS = {
  en: face('Alegreya', 800, 'alegreya'), // ほかのラテン文字とロシア語も、これを使う
  ja: face('Yuji Syuku', 400, 'yuji'), 'zh-Hant': face('LXGW WenKai TC', 700, 'wenkai'), ko: face('Gowun Batang', 700, 'gowun'),
  th: face('Trirong', 700, 'trirong'), ar: amiri, ur: amiri, hi: face('Tiro Devanagari Hindi', 400, 'tiro-hi'),
  bn: face('Tiro Bangla', 400, 'tiro-bn'), ta: face('Tiro Tamil', 400, 'tiro-ta'),
};
let current = 'ja';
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
  // 検索から来る人のために、ページの題名は中身の分かる長いほうにする
  document.title = k === 'ja' ? '錦鯉の目利き：名魚を見抜く 3D鯉ゲーム' : t('title');
  root.style.setProperty('--display', `"${(FONTS[k] || FONTS.en).family}"`);
  for (const e of document.querySelectorAll('[data-t]')) e.textContent = t(e.dataset.t);
}
