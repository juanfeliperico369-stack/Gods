// Interfaz en once idiomas. Una línea por texto: clave~es~en~pt~fr~it~de~ru~ja~zh~ko~hi. Los mitos y diálogos están completos en español, inglés y portugués (pt.js).
import { PT } from './pt.js';
export const IDIOMAS = [['es', 'Español'], ['en', 'English'], ['pt', 'Português'], ['fr', 'Français'], ['it', 'Italiano'], ['de', 'Deutsch'], ['ru', 'Русский'], ['ja', '日本語'], ['zh', '简体中文'], ['ko', '한국어'], ['hi', 'हिन्दी']];
const T = `
historia~Historia~Story~História~Histoire~Storia~Geschichte~История~ストーリー~剧情~스토리~कहानी
cronicas~Crónicas~Chronicles~Crônicas~Chroniques~Cronache~Chroniken~Хроники~年代記~编年史~연대기~इतिवृत्त
dia~Reto del día~Daily trial~Desafio do dia~Défi du jour~Sfida del giorno~Prüfung des Tages~Испытание дня~今日の試練~每日试炼~오늘의 시련~आज की चुनौती
compartir~Compartir~Share~Compartilhar~Partager~Condividi~Teilen~Поделиться~共有~分享~공유~साझा करें
mando~Mando~Gamepad~Controle~Manette~Gamepad~Gamepad~Геймпад~コントローラー~手柄~게임패드~गेमपैड
defabrica~Volver a los de siempre~Restore defaults~Restaurar padrão~Rétablir par défaut~Ripristina predefiniti~Standard wiederherstellen~По умолчанию~初期設定に戻す~恢复默认~기본값 복원~डिफ़ॉल्ट पर लौटें
mesa~La mesa~The table~A mesa~La table~Il tavolo~Der Tisch~Стол~食卓~餐桌~식탁~मेज़
eco~Eco~Echo~Eco~Écho~Eco~Echo~Эхо~こだま~回声~메아리~प्रतिध्वनि
duo~Dúo~Duo~Duo~Duo~Duo~Duo~Дуэт~タッグ~双人~듀오~जोड़ी
relevo~Relevo~Tag~Revezar~Relais~Cambio~Wechsel~Смена~交代~换人~교대~बदलाव
juicio~Juicio~Trial~Julgamento~Procès~Processo~Gericht~Суд~裁判~审判~재판~मुक़दमा
templo~El templo~The temple~O templo~Le temple~Il tempio~Der Tempel~Храм~神殿~神庙~신전~मंदिर
umbral~El Umbral~The Threshold~O Limiar~Le Seuil~La Soglia~Die Schwelle~Порог~境界の地~界域~경계의 땅~दहलीज़
versus~Versus~Versus~Versus~Versus~Versus~Versus~Поединок~対戦~对战~대전~मुक़ाबला
torneo~Torneo~Tournament~Torneio~Tournoi~Torneo~Turnier~Турнир~トーナメント~锦标赛~토너먼트~टूर्नामेंट
entrenar~Entrenar~Training~Treinar~Entraînement~Allenamento~Training~Тренировка~トレーニング~训练~훈련~अभ्यास
panteon~Panteón~Pantheon~Panteão~Panthéon~Pantheon~Pantheon~Пантеон~神々~万神殿~만신전~देवगण
crear~Crear un dios~Create a god~Criar um deus~Créer un dieu~Crea un dio~Gott erschaffen~Создать бога~神を創る~创造神明~신 만들기~देवता बनाएँ
ofrendas~Ofrendas~Offerings~Oferendas~Offrandes~Offerte~Opfergaben~Подношения~供物~供品~공물~चढ़ावा
ajustes~Ajustes~Settings~Ajustes~Réglages~Impostazioni~Einstellungen~Настройки~設定~设置~설정~सेटिंग्स
volver~Volver~Back~Voltar~Retour~Indietro~Zurück~Назад~戻る~返回~뒤로~वापस
pelear~Pelear~Fight~Lutar~Combattre~Combatti~Kämpfen~В бой~戦う~战斗~싸우기~लड़ो
seguir~Seguir~Continue~Continuar~Continuer~Continua~Weiter~Дальше~つづける~继续~계속~आगे
saltar~Saltar~Skip~Pular~Passer~Salta~Überspringen~Пропустить~スキップ~跳过~건너뛰기~छोड़ें
repetir~Revancha~Rematch~Revanche~Revanche~Rivincita~Revanche~Реванш~再戦~再战~재대결~फिर से
salir~Salir~Leave~Sair~Quitter~Esci~Verlassen~Выйти~やめる~离开~나가기~बाहर जाएँ
pausa~Pausa~Paused~Pausa~Pause~Pausa~Pause~Пауза~ポーズ~暂停~일시정지~विराम
fe~Fe~Faith~Fé~Foi~Fede~Glaube~Вера~信仰~信仰~믿음~आस्था
esencia~Esencia~Essence~Essência~Essence~Essenza~Essenz~Сущность~神気~精华~정수~सार
golpe~Golpe~Strike~Golpe~Coup~Colpo~Schlag~Удар~攻撃~攻击~공격~प्रहार
fuerte~Fuerte~Heavy~Forte~Lourd~Pesante~Schwer~Сильный~強攻撃~重击~강공격~भारी
guardia~Guardia~Guard~Guarda~Garde~Guardia~Deckung~Блок~ガード~防御~방어~बचाव
esquive~Esquive~Dodge~Esquiva~Esquive~Schivata~Ausweichen~Уклон~回避~闪避~회피~चकमा
agarre~Agarre~Grab~Agarrão~Saisie~Presa~Griff~Захват~投げ~投技~잡기~पकड़
herejia~Herejía~Heresy~Heresia~Hérésie~Eresia~Ketzerei~Ересь~異端~异端~이단~विधर्म
verdadera~Forma verdadera~True form~Forma verdadeira~Vraie forme~Vera forma~Wahre Gestalt~Истинный облик~真の姿~真身~참모습~सच्चा रूप
apocalipsis~Apocalipsis~Apocalypse~Apocalipse~Apocalypse~Apocalisse~Apokalypse~Апокалипсис~終焉~末日~종말~प्रलय
hint_h~Di la verdad sobre {n}~Tell the truth about {n}~Diga a verdade sobre {n}~Dis la vérité sur {n}~Di' la verità su {n}~Sag die Wahrheit über {n}~Скажи правду: {n}~{n}の真実を告げよ~说出{n}的真相~{n}의 진실을 말하라~{n} का सच बताओ
acertaste~Era verdad. Su fe se quiebra.~It was true. Their faith cracks.~Era verdade. A fé se quebra.~C'était vrai. Sa foi se brise.~Era vero. La fede si spezza.~Es stimmte. Der Glaube bricht.~Это правда. Вера рушится.~真実だ。信仰が砕ける。~千真万确，信仰崩裂。~사실이었다. 믿음이 무너진다.~यह सच था। आस्था टूटी।
fallaste~Mentira. La gente te oyó.~A lie. The crowd heard you.~Mentira. O povo ouviu você.~Un mensonge. La foule t'a entendu.~Una bugia. La folla ti ha sentito.~Eine Lüge. Die Menge hat es gehört.~Ложь. Толпа всё слышала.~嘘だ。皆が聞いていた。~谎言。众人都听见了。~거짓말. 모두가 들었다.~झूठ। भीड़ ने सुन लिया।
ganas~Ganaste~You win~Você venceu~Victoire~Hai vinto~Sieg~Победа~勝利~胜利~승리~जीत
pierdes~Te olvidaron~Forgotten~Esquecido~Oublié~Dimenticato~Vergessen~Забвение~忘れられた~被遗忘~잊혀졌다~भुला दिए गए
gana_n~Gana {n}~{n} wins~{n} vence~{n} gagne~Vince {n}~{n} siegt~Победа: {n}~{n}の勝ち~{n}获胜~{n} 승리~{n} की जीत
nivel~Nivel~Level~Nível~Niveau~Livello~Stufe~Уровень~レベル~等级~레벨~स्तर
subes~Subes al nivel {n}~You reach level {n}~Você chegou ao nível {n}~Tu passes au niveau {n}~Sali al livello {n}~Du erreichst Stufe {n}~Новый уровень: {n}~レベル{n}に到達~升到{n}级~레벨 {n} 달성~स्तर {n} पर पहुँचे
obolos~Óbolos~Obols~Óbolos~Oboles~Oboli~Obolen~Оболы~オボロス~冥币~오볼로스~ओबोल
nuevo_dios~{n} se suma a tu panteón~{n} joins your pantheon~{n} entra no seu panteão~{n} rejoint ton panthéon~{n} si unisce al tuo pantheon~{n} tritt deinem Pantheon bei~{n} теперь в твоём пантеоне~{n}が神々に加わった~{n}加入你的万神殿~{n}이(가) 만신전에 합류~{n} आपके देवगण में शामिल
elige~Elige a tu dios~Choose your god~Escolha seu deus~Choisis ton dieu~Scegli il tuo dio~Wähle deinen Gott~Выбери бога~神を選べ~选择你的神~신을 선택하라~अपना देवता चुनें
rival~Rival~Opponent~Rival~Adversaire~Rivale~Gegner~Соперник~相手~对手~상대~प्रतिद्वंद्वी
canto~Canto~Canto~Canto~Chant~Canto~Gesang~Песнь~歌~篇~노래~सर्ग
poderes~Poderes~Powers~Poderes~Pouvoirs~Poteri~Kräfte~Силы~神技~神力~권능~शक्तियाँ
dogma~Dogma~Dogma~Dogma~Dogme~Dogma~Dogma~Догмат~教義~教条~교리~सिद्धांत
laverdad~La verdad~The truth~A verdade~La vérité~La verità~Die Wahrheit~Правда~真実~真相~진실~सच
verdad_oculta~Vence a esta figura o encuentra su altar en El Umbral para saber la verdad.~Defeat this figure or find its altar in the Threshold to learn the truth.~Vença esta figura ou ache seu altar no Limiar para saber a verdade.~Bats cette figure ou trouve son autel au Seuil pour apprendre la vérité.~Sconfiggi questa figura o trova il suo altare nella Soglia per sapere la verità.~Besiege diese Figur oder finde ihren Altar an der Schwelle, um die Wahrheit zu erfahren.~Победи эту фигуру или найди её алтарь на Пороге, чтобы узнать правду.~この者を倒すか、境界の地で祭壇を見つければ真実がわかる。~击败此神，或在界域找到其祭坛，即可知晓真相。~이 존재를 이기거나 경계의 땅에서 제단을 찾으면 진실을 알 수 있다.~सच जानने के लिए इसे हराएँ या दहलीज़ में इसकी वेदी खोजें।
idioma~Idioma~Language~Idioma~Langue~Lingua~Sprache~Язык~言語~语言~언어~भाषा
camara~Cámara~Camera~Câmera~Caméra~Telecamera~Kamera~Камера~カメラ~视角~카메라~कैमरा
cam_pan~Panorámica~Panoramic~Panorâmica~Panoramique~Panoramica~Panorama~Панорама~パノラマ~全景~파노라마~विहंगम
cam_cen~Cenital~Top-down~De cima~Vue du dessus~Dall'alto~Draufsicht~Сверху~見下ろし~俯视~탑뷰~ऊपर से
cam_ter~Tercera persona~Third person~Terceira pessoa~Troisième personne~Terza persona~Dritte Person~От третьего лица~三人称~第三人称~3인칭~तृतीय पुरुष
calidad~Calidad~Quality~Qualidade~Qualité~Qualità~Qualität~Качество~画質~画质~화질~गुणवत्ता
auto~Automática~Automatic~Automática~Automatique~Automatica~Automatisch~Авто~自動~自动~자동~स्वचालित
baja~Ligera~Light~Leve~Légère~Leggera~Niedrig~Низкое~軽い~低~낮음~हल्की
alta~Alta~High~Alta~Haute~Alta~Hoch~Высокое~高い~高~높음~उच्च
tinta~Estilo de tinta~Ink style~Estilo de tinta~Style d'encre~Stile d'inchiostro~Tuschestil~Стиль туши~画風~画风~그림체~स्याही शैली
contorno~Grosor del contorno~Outline width~Espessura do contorno~Épaisseur du trait~Spessore del contorno~Konturstärke~Толщина контура~輪郭の太さ~描边粗细~외곽선 두께~रूपरेखा की मोटाई
temblor~Temblor de cámara~Camera shake~Tremor da câmera~Tremblement~Scossa~Kamerawackeln~Тряска камеры~画面の揺れ~镜头震动~화면 흔들림~कैमरा कंपन
destellos~Destellos~Flashes~Clarões~Flashs~Lampi~Blitze~Вспышки~フラッシュ~闪光~섬광~चमक
quieto~Menos movimiento~Reduce motion~Menos movimento~Moins de mouvement~Meno movimento~Weniger Bewegung~Меньше движения~動きを減らす~减少动态~움직임 줄이기~कम गति
ciclo~Día y noche~Day and night~Dia e noite~Jour et nuit~Giorno e notte~Tag und Nacht~День и ночь~昼と夜~昼夜~낮과 밤~दिन और रात
desenfoque~Desenfoque de movimiento~Motion blur~Desfoque de movimento~Flou de mouvement~Sfocatura di movimento~Bewegungsunschärfe~Размытие в движении~モーションブラー~动态模糊~모션 블러~मोशन ब्लर
fluido~Animación fluida~Smooth animation~Animação fluida~Animation fluide~Animazione fluida~Flüssige Animation~Плавная анимация~なめらかな動き~流畅动画~부드러운 동작~सहज एनिमेशन
musica~Música~Music~Música~Musique~Musica~Musik~Музыка~音楽~音乐~음악~संगीत
efectos~Efectos~Effects~Efeitos~Effets~Effetti~Effekte~Эффекты~効果音~音效~효과음~ध्वनि प्रभाव
narrador~Leer la historia en voz alta~Read the story aloud~Ler a história em voz alta~Lire l'histoire à voix haute~Leggi la storia ad alta voce~Geschichte vorlesen~Читать историю вслух~物語を読み上げる~朗读剧情~이야기 읽어 주기~कहानी ज़ोर से पढ़ें
texto~Tamaño del texto~Text size~Tamanho do texto~Taille du texte~Dimensione del testo~Textgröße~Размер текста~文字の大きさ~文字大小~글자 크기~अक्षर आकार
contraste~Alto contraste~High contrast~Alto contraste~Contraste élevé~Alto contrasto~Hoher Kontrast~Высокий контраст~高コントラスト~高对比度~고대비~उच्च कंट्रास्ट
velocidad~Velocidad del combate~Fight speed~Velocidade da luta~Vitesse du combat~Velocità di lotta~Kampftempo~Скорость боя~戦闘速度~战斗速度~전투 속도~लड़ाई की गति
dificultad~Dificultad~Difficulty~Dificuldade~Difficulté~Difficoltà~Schwierigkeit~Сложность~難しさ~难度~난이도~कठिनाई
dif0~Peregrino~Pilgrim~Peregrino~Pèlerin~Pellegrino~Pilger~Паломник~巡礼者~朝圣者~순례자~तीर्थयात्री
dif1~Devoto~Devotee~Devoto~Dévot~Devoto~Gläubiger~Верующий~信徒~信徒~신도~भक्त
dif2~Mártir~Martyr~Mártir~Martyr~Martire~Märtyrer~Мученик~殉教者~殉道者~순교자~शहीद
unboton~Un solo botón: Golpe hace los combos~One button: Strike performs combos~Um botão: Golpe faz os combos~Un seul bouton : Coup enchaîne~Un tasto: Colpo fa le combo~Ein Knopf: Schlag macht Kombos~Одна кнопка: Удар делает комбо~ワンボタン：攻撃で自動コンボ~单键：攻击自动连招~원버튼: 공격이 자동 콤보~एक बटन: प्रहार से कॉम्बो
desvio~Desvío perfecto más fácil~Easier perfect parry~Defesa perfeita mais fácil~Parade parfaite plus facile~Parata perfetta più facile~Leichtere perfekte Parade~Лёгкое парирование~ジャスト防御を簡単に~完美格挡更容易~쉬운 완벽 방어~आसान सटीक बचाव
guardiafija~Guardia de un toque~Toggle guard~Guarda com um toque~Garde à bascule~Guardia a tocco~Deckung umschalten~Блок переключением~ガード切り替え式~防御切换~방어 토글~एक टैप में बचाव
botones~Tamaño de los botones~Button size~Tamanho dos botões~Taille des boutons~Dimensione dei tasti~Tastengröße~Размер кнопок~ボタンの大きさ~按钮大小~버튼 크기~बटन का आकार
transparencia~Opacidad de los botones~Button opacity~Opacidade dos botões~Opacité des boutons~Opacità dei tasti~Tasten-Deckkraft~Непрозрачность кнопок~ボタンの濃さ~按钮不透明度~버튼 불투명도~बटन की अपारदर्शिता
zurdo~Controles para zurdos~Left-handed controls~Controles para canhotos~Commandes gaucher~Comandi per mancini~Linkshänder-Steuerung~Для левшей~左利き用~左手模式~왼손잡이용~बाएँ हाथ के नियंत्रण
vibra~Vibración~Vibration~Vibração~Vibration~Vibrazione~Vibration~Вибрация~振動~震动~진동~कंपन
dalton~Colores para daltonismo~Colorblind colors~Cores para daltonismo~Couleurs pour daltoniens~Colori per daltonici~Farben bei Farbenblindheit~Цвета для дальтоников~色覚サポート~色盲配色~색각 보정~वर्णांधता रंग
teclas~Cambiar teclas~Change keys~Mudar teclas~Changer les touches~Cambia tasti~Tasten ändern~Сменить клавиши~キー設定~更改按键~키 변경~कुंजियाँ बदलें
vivas~Incluir religiones con creyentes hoy~Include religions practiced today~Incluir religiões praticadas hoje~Inclure les religions pratiquées aujourd'hui~Includi religioni praticate oggi~Heute gelebte Religionen einbeziehen~Включать живые религии~現在信仰されている宗教を含む~包含现今信奉的宗教~오늘날 믿는 종교 포함~आज के जीवित धर्म शामिल करें
partida~Tu partida~Your save~Sua partida~Ta partie~La tua partita~Dein Spielstand~Твоё сохранение~セーブデータ~你的存档~저장 데이터~आपका खेल
sacar~Guardar en un archivo~Save to a file~Salvar em arquivo~Enregistrer dans un fichier~Salva su file~In Datei sichern~Сохранить в файл~ファイルに保存~保存到文件~파일로 저장~फ़ाइल में सहेजें
meter~Abrir un archivo~Open a file~Abrir arquivo~Ouvrir un fichier~Apri un file~Datei öffnen~Открыть файл~ファイルを開く~打开文件~파일 열기~फ़ाइल खोलें
borrar~Empezar de cero~Start over~Começar do zero~Recommencer à zéro~Ricomincia da zero~Neu anfangen~Начать заново~最初から~从头开始~처음부터~शुरू से शुरू करें
seguro~¿Borrar toda tu partida? No se puede deshacer.~Delete your whole save? This cannot be undone.~Apagar toda a sua partida? Não dá para desfazer.~Effacer toute ta partie ? C'est irréversible.~Cancellare tutta la partita? Non si può annullare.~Gesamten Spielstand löschen? Das ist endgültig.~Удалить сохранение? Это необратимо.~データを全て消しますか？元に戻せません。~删除全部存档？无法撤销。~모든 데이터를 지울까요? 되돌릴 수 없습니다.~पूरा खेल मिटाएँ? इसे वापस नहीं लाया जा सकता।
todo_abierto~Todo abierto~Everything unlocked~Tudo aberto~Tout débloqué~Tutto sbloccato~Alles freigeschaltet~Всё открыто~全て解放~全部解锁~모두 해제~सब खुला
desde_cero~Jugar desde cero~Earn it all~Jogar do zero~Tout gagner~Guadagna tutto~Alles erspielen~Зарабатывать самому~自力で集める~自己解锁~직접 얻기~सब कमाएँ
consigue~Nivel {n}~Level {n}~Nível {n}~Niveau {n}~Livello {n}~Stufe {n}~Уровень {n}~レベル{n}~等级{n}~레벨 {n}~स्तर {n}
comprar~Conseguir~Get it~Conseguir~Obtenir~Ottieni~Holen~Получить~手に入れる~获取~얻기~पाएँ
poner~Poner~Wear~Usar~Porter~Indossa~Anlegen~Надеть~つける~佩戴~착용~पहनें
quitar~Quitar~Remove~Tirar~Retirer~Togli~Ablegen~Снять~はずす~取下~벗기~उतारें
espiritu~Tu espíritu~Your spirit~Seu espírito~Ton esprit~Il tuo spirito~Dein Geist~Твой дух~あなたの精神~你的精神~당신의 영혼~आपकी आत्मा
sp_cuerpo~Cuerpo: más vida~Body: more life~Corpo: mais vida~Corps : plus de vie~Corpo: più vita~Körper: mehr Leben~Тело: больше жизни~肉体：体力~肉体：更多生命~육체: 체력~शरीर: अधिक जीवन
sp_mente~Mente: más esencia~Mind: more essence~Mente: mais essência~Esprit : plus d'essence~Mente: più essenza~Verstand: mehr Essenz~Разум: больше сущности~知性：神気~心智：更多精华~정신: 정수~मन: अधिक सार
sp_fe~Fe: te creen más rápido~Faith: gained faster~Fé: creem mais rápido~Foi : gagne plus vite~Fede: cresce prima~Glaube: wächst schneller~Вера: растёт быстрее~信仰：増えやすい~信仰：增长更快~믿음: 더 빨리~आस्था: तेज़ी से बढ़े
sp_verdad~Verdad: recibes menos daño~Truth: take less damage~Verdade: menos dano~Vérité : moins de dégâts~Verità: meno danni~Wahrheit: weniger Schaden~Правда: меньше урона~真実：被ダメージ減~真理：受伤更少~진실: 피해 감소~सच: कम क्षति
sp_caos~Caos: pegas más duro~Chaos: hit harder~Caos: mais dano~Chaos : plus de dégâts~Caos: più danni~Chaos: mehr Schaden~Хаос: сильнее удар~混沌：攻撃力~混沌：伤害更高~혼돈: 공격력~अराजकता: ज़्यादा वार
puntos~{n} puntos por repartir~{n} points to spend~{n} pontos para usar~{n} points à répartir~{n} punti da spendere~{n} Punkte zu verteilen~Очков: {n}~残り{n}ポイント~剩余{n}点~남은 점수 {n}~{n} अंक बाकी
vsia~Contra el juego~Versus CPU~Contra o jogo~Contre l'ordinateur~Contro il computer~Gegen den Computer~Против игры~コンピューターと~对战电脑~컴퓨터와~कंप्यूटर से
vs2~Dos personas~Two players~Duas pessoas~Deux joueurs~Due giocatori~Zwei Spieler~Два игрока~二人で~双人~두 명~दो खिलाड़ी
lugar~Lugar~Place~Lugar~Lieu~Luogo~Ort~Место~場所~地点~장소~स्थान
azar~Al azar~Random~Aleatório~Au hasard~A caso~Zufall~Случайно~ランダム~随机~무작위~यादृच्छिक
nueva_cronica~Empezar otra crónica~Start a new chronicle~Começar outra crônica~Nouvelle chronique~Nuova cronaca~Neue Chronik~Новая хроника~新しい年代記~开始新编年史~새 연대기~नया इतिवृत्त
elige_rel~Elige una reliquia~Choose a relic~Escolha uma relíquia~Choisis une relique~Scegli una reliquia~Wähle ein Relikt~Выбери реликвию~聖遺物を選べ~选择一件圣物~성물을 고르라~एक अवशेष चुनें
elige_camino~Elige a quién enfrentar~Choose who to face~Escolha quem enfrentar~Choisis ton adversaire~Scegli chi affrontare~Wähle deinen Gegner~Выбери противника~戦う相手を選べ~选择对手~상대를 고르라~किससे लड़ना है चुनें
retar~Retar a {n}~Challenge {n}~Desafiar {n}~Défier {n}~Sfida {n}~{n} herausfordern~Вызвать: {n}~{n}に挑む~挑战{n}~{n}에게 도전~{n} को ललकारें
leer~Leer el altar~Read the altar~Ler o altar~Lire l'autel~Leggi l'altare~Altar lesen~Прочесть алтарь~祭壇を読む~阅读祭坛~제단 읽기~वेदी पढ़ें
abrir~Abrir~Open~Abrir~Ouvrir~Apri~Öffnen~Открыть~開ける~打开~열기~खोलें
hablar~Hablar~Talk~Falar~Parler~Parla~Reden~Говорить~話す~交谈~대화~बात करें
creyentes~Creyentes~Believers~Fiéis~Fidèles~Fedeli~Gläubige~Верующие~信者~信众~신자~अनुयायी
nombre~Nombre~Name~Nome~Nom~Nome~Name~Имя~名前~名字~이름~नाम
guardar~Guardar~Save~Salvar~Enregistrer~Salva~Speichern~Сохранить~保存~保存~저장~सहेजें
logros~Logros~Achievements~Conquistas~Succès~Obiettivi~Erfolge~Достижения~実績~成就~업적~उपलब्धियाँ
creditos~Créditos y avisos~Credits and notices~Créditos e avisos~Crédits et mentions~Crediti e note~Credits und Hinweise~Авторы и примечания~クレジット~制作与声明~제작진과 고지~श्रेय और सूचनाएँ
donar~Donar~Donate~Doar~Faire un don~Dona~Spenden~Поддержать~寄付~捐赠~후원~दान करें
descanso~Un respiro entre niveles~A breather between levels~Uma pausa entre níveis~Une pause entre les niveaux~Una pausa tra i livelli~Kurze Pause zwischen den Stufen~Передышка между уровнями~レベルの合間のひと息~升级小憩~레벨 사이의 휴식~स्तरों के बीच विराम
toca~Toca para empezar~Press to start~Toque para começar~Appuie pour commencer~Tocca per iniziare~Zum Starten drücken~Нажми, чтобы начать~押してスタート~点击开始~눌러서 시작~शुरू करने के लिए दबाएँ
bloqueado~Vence a esta figura para sumarla~Defeat this figure to recruit it~Vença esta figura para tê-la~Bats cette figure pour l'obtenir~Sconfiggila per ottenerla~Besiegen, um freizuschalten~Победи, чтобы открыть~倒すと使えるようになる~击败后解锁~이기면 해금~पाने के लिए इसे हराएँ
pelea~¡Que se decida!~Let it be decided!~Que se decida!~Que cela se décide !~Che si decida!~Es entscheide sich!~Да решится!~決着の時！~一决胜负！~결판을 내라!~अब फ़ैसला हो!
aceptar~Aceptar~Accept~Aceitar~Accepter~Accetta~Annehmen~Принять~はい~确定~확인~स्वीकार
cancelar~Cancelar~Cancel~Cancelar~Annuler~Annulla~Abbrechen~Отмена~いいえ~取消~취소~रद्द करें
`;
const D = {}; for (const l of T.trim().split('\n')) { const c = l.split('~'); if (c.length !== 12) throw Error('idiomas.js: ' + c[0] + ' tiene ' + c.length); D[c[0]] = c.slice(1); }
let i = 0, cod = 'es';
export function ponIdioma(c) { i = Math.max(0, IDIOMAS.findIndex(x => x[0] === c)); cod = IDIOMAS[i][0]; if (typeof document !== 'undefined') document.documentElement.lang = cod; }
export const idioma = () => cod;
export const detecta = () => { const n = (navigator.language || 'es').slice(0, 2); return IDIOMAS.some(x => x[0] === n) ? n : 'en'; };
export const t = (k, v) => { let s = D[k]?.[i] ?? k; if (v) for (const q in v) s = s.replace('{' + q + '}', v[q]); return s; };
// Textos largos: P('español|inglés'). Los demás idiomas completos viven en su archivo, por la huella del texto en español (tools/traducir.mjs dice cuáles faltan)
export const LARGOS = { pt: PT }, huella = (s) => { let h = 2166136261; for (let k = 0; k < s.length; k++) h = Math.imul(h ^ s.charCodeAt(k), 16777619); return (h >>> 0).toString(36); }, TODOS = new Map();
export const P = (s) => { const [es, en] = s.split('|'), o = { es, en: en || es }, h = huella(es); TODOS.set(h, o); for (const c in LARGOS) if (LARGOS[c][h]) o[c] = LARGOS[c][h]; return o; };
export const cada = (f) => Object.fromEntries(['es', 'en', ...Object.keys(LARGOS)].map(c => [c, f(c)])); // arma un texto en todos los idiomas completos
export const L = (o) => o == null ? '' : typeof o === 'string' ? o : o[cod] || o[cod === 'es' ? 'es' : 'en'] || o.es;
export const CLAVES = Object.keys(D);
