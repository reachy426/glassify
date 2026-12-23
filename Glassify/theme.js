(() => {
  function syncWindowFocus() {
    const root = document.documentElement;
    root.toggleAttribute("data-glass-inactive", root.dataset.glassEffect !== "blur-all" && !document.hasFocus());
  }
  window.addEventListener("focus", syncWindowFocus);
  window.addEventListener("blur", syncWindowFocus);
  syncWindowFocus();

  // Spotify can replace a whole panel. Once mounted, watch only its ancestor
  // chain, not every mutation inside the panel.
  function watchSlot(root, selector, mount, direct = false, ignoreWithin) {
    let current, cleanup;
    const observer = new MutationObserver((records) => {
      if (current) {
        if (!root.contains(current)) bind(root.querySelector(selector));
        return;
      }
      let skipped;
      for (const record of records) {
        if (!record.addedNodes.length) continue;
        if (ignoreWithin) {
          if (skipped?.contains(record.target)) continue;
          skipped = record.target.closest(ignoreWithin);
          if (skipped) continue;
        }
        for (const node of record.addedNodes) {
          if (node.nodeType !== 1 || !root.contains(node)) continue;
          const match = node.matches(selector) ? node : !direct && node.querySelector(selector);
          if (match) return bind(match);
        }
      }
    });

    function bind(element) {
      observer.disconnect();
      cleanup?.();
      current = element;
      cleanup = null;
      if (!element) {
        observer.observe(root, { childList: true, subtree: !direct });
        return;
      }
      for (let node = element; node !== root; node = node.parentNode) {
        observer.observe(node.parentNode, { childList: true });
      }
      cleanup = mount(element);
    }

    bind(root.querySelector(selector));
    return () => {
      observer.disconnect();
      cleanup?.();
    };
  }

  // Spotify can omit lang and split one lyric across several inline words.
  // Keep the original and translation in separate blocks, even in the same row.
  // Detect the Chinese script when Spotify omits the language tag.
  const simplifiedOnly = new Set(
    "万与丑专业丛东丝丢两严丧个丰临为丽举么义乌乐乔习乡书买乱争于亏云亘亚产亩亲亵亸亿仅仆从仑仓仪们价众优会伛伞伟传伣伤伥伦伧伪伫体佣佥侠侣侥侦侧侨侩侪侬俣俦俨俩俪俫俭债倾偬偻偾偿傥傧储傩儿兑兖党兰关兴兹养" +
    "兽冁内冈册写军农冯冲决况冻净凄凉减凑凛几凤凫凭凯击凿刍刘则刚创删别刬刭刹刽刿剀剂剐剑剥剧劝办务劢动励劲劳势勋勚匀匦匮区医华协单卖占卢卤卧卫却厂厅历厉压厌厍厐厕厘厢厣厦厨厩厮县叁参叆叇双发变叙叠叶号叹叽" +
    "后吓吕吗吣吨听启吴呐呒呓呕呖呗员呙呛呜咏咙咛咝咤响哑哒哓哔哕哗哙哜哝哟唛唝唠唡唢唤啧啬啭啮啰啴啸喂喷喽喾嗫嗳嘘嘤嘱噜嚣团园囱围囵国图圆圣圹场坂坏块坚坛坜坝坞坟坠垄垅垆垒垦垩垫垭垯垱垲垴埘埙埚埯堑堕塆墙" +
    "壮声壳壶壸处备复够头夸夹夺奁奂奋奖奥妆妇妈妩妪妫姗姹娄娅娆娇娈娱娲娴婳婴婵婶媪媭嫒嫔嫱嬷孙学孪宁宝实宠审宪宫宽宾寝对寻导寿将尔尘尝尧尴尸尽层屃屉届属屡屦屿岁岂岖岗岘岙岚岛岭岽岿峃峄峡峣峤峥峦崂崃崄崭嵘" +
    "嵚嵝巅巩巯币帅师帏帐帘帜带帧帮帱帻帼幂干并广庄庆庐庑库应庙庞废庼廪开异弃弑张弥弪弯弹强归当录彟彦彷彻征径徕忆忏忧忾怀态怂怃怄怅怆怜总怼怿恋恒恳恶恸恹恺恻恼恽悦悫悬悭悮悯惊惧惨惩惫惬惭惮惯愠愤愦愿慑慭懑" +
    "懒懔戆戋戏戗战戬戯户扑执扩扪扫扬扰抚抛抟抠抡抢护报担拟拢拣拥拦拧拨择挂挚挛挜挝挞挟挠挡挢挣挤挥挦捝捞损捡换捣据掳掴掷掸掺掼揽揾揿搀搁搂搅携摄摅摆摇摈摊撄撑撵撷撸撺擞攒敌敛敩数斋斓斗斩断无旧时旷旸昙昵" +
    "昼昽显晋晒晓晔晕晖暂暧术朴机杀杂权杆杠条来杨杩杰极构枞枢枣枥枧枨枪枫枭柜柠柽栀栅标栈栉栊栋栌栎栏树栖样栾桠桡桢档桤桥桦桧桨桩梦梼梾梿检棁棂棱椁椟椠椤椭楼榄榅榇榈榉槚槛槟槠横樯樱橥橱橹橼檩欢欤欧歼殁殇残" +
    "殒殓殚殡殴毁毂毕毙毡毵氇气氢氩氲汇汉汤汹沉沟没沣沤沥沦沧沨沩沪泄泞泪泶泷泸泺泻泼泽泾洁洒洼浃浅浆浇浈浉浊测浍济浏浐浑浒浓浔浕涂涌涛涝涞涟涠涡涢涣涤润涧涨涩淀渊渌渍渎渐渑渔渖渗温湾湿溁溃溅溆溇滗滚滞滟滠" +
    "满滢滤滥滦滨滩滪漓漤潆潇潋潍潜潴澛澜濑濒灏灭灯灵灾灿炀炉炖炜炝点炼炽烁烂烃烛烟烦烧烨烩烫烬热焕焖焘煴爱爷牍牦牵牺犊状犷犸犹狈狝狞独狭狮狯狰狱狲猃猎猕猡猪猫猬献獭玑玙玚玛玮环现玱玺珐珑珰珲琎琏琐琼瑶瑷璎" +
    "瓒瓮瓯电画畅畴疖疗疟疠疡疬疭疮疯疱疴痈痉痒痖痨痪痫瘅瘆瘗瘘瘪瘫瘾瘿癞癣癫皑皱皲盏盐监盖盗盘眍眦眬着睁睐睑睾瞆瞒瞩矫矶矾矿砀码砖砗砚砜砺砻砾础硁硕硖硗硙硚确硷碍碛碜碱礴礼祃祎祢祯祷祸禀禄禅离秃秆种积称秽" +
    "秾稆税稣稳穑穷窃窍窎窑窜窝窥窦窭竖竞笃笋笔笕笺笼笾筑筚筛筜筝筹筼签简箓箦箧箨箩箪箫篑篓篮篯篱簖籁籴类籼粜粝粤粪粮糁糇紧絷纟纠纡红纣纤纥约级纨纩纪纫纬纭纮纯纰纱纲纳纴纵纶纷纸纹纺纻纼纽纾线绀绁绂练组绅细" +
    "织终绉绊绋绌绍绎经绐绑绒结绔绕绖绗绘给绚绛络绝绞统绠绡绢绣绤绥绦继绨绩绪绫绬续绮绯绰绱绲绳维绵绶绷绸绹绺绻综绽绾绿缀缁缂缃缄缅缆缇缈缉缊缋缌缍缎缏缐缑缒缓缔缕编缗缘缙缚缛缜缝缞缟缠缡缢缣缤缥缦缧缨缩缪" +
    "缫缬缭缮缯缰缱缲缳缴缵罂网罗罚罢罴羁羟羡翘翙翚耢耧耸耻聂聋职聍联聩聪肃肠肤肮肾肿胀胁胆胜胧胨胪胫胶脉脍脏脐脑脓脔脚脱脶脸腊腌腘腭腻腽腾膑膻臜舆舍舣舰舱舻艰艳艺节芈芗芜芦苁苇苈苋苌苍苏苹范茎茏茑茔茕茧荆" +
    "荐荙荚荛荜荞荟荠荡荣荤荥荦荧荨荩荪荫荬荭荮药莅莱莲莳莴莶获莸莹莺莼萚萝萤营萦萧萨葱蒇蒉蒋蒌蓝蓟蓠蓣蓥蓦蔂蔷蔹蔺蔼蕰蕲蕴薮藓蘖虏虑虚虫虬虮虱虽虾虿蚀蚁蚂蚕蚝蚬蛊蛎蛏蛮蛰蛱蛲蛳蛴蜕蜗蜡蝇蝈蝉蝎蝼蝾螀螨蟏衅" +
    "衔补衬衮袄袅袆袜袭袯装裆裈裢裣裤裥褛褴襕见观觃规觅视觇览觉觊觋觌觍觎觏觐觑觞触觯訚詟誉誊讠计订讣认讥讦讧讨让讪讫讬训议讯记讱讲讳讴讵讶讷许讹论讻讼讽设访诀证诂诃评诅识诇诈诉诊诋诌词诎诏诐译诒诓诔试诖诗" +
    "诘诙诚诛诜话诞诟诠诡询诣诤该详诧诨诩诪诫诬语诮误诰诱诲诳说诵诶请诸诹诺读诼诽课诿谀谁谂调谄谅谆谇谈谊谋谌谍谎谏谐谑谒谓谔谕谖谗谘谙谚谛谜谝谞谟谠谡谢谣谤谥谦谧谨谩谪谫谬谭谮谯谰谱谲谳谴谵谶豮贝贞负贠贡" +
    "财责贤败账货质贩贪贫贬购贮贯贰贱贲贳贴贵贶贷贸费贺贻贼贽贾贿赀赁赂赃资赅赆赇赈赉赊赋赌赍赎赏赐赑赒赓赔赕赖赗赘赙赚赛赜赝赞赟赠赡赢赣赪赵赶趋趱趸跃跄跞践跶跷跸跹跻踊踌踪踬踯蹑蹒蹰蹿躏躜躯车轧轨轩轪轫转" +
    "轭轮软轰轱轲轳轴轵轶轷轸轹轺轻轼载轾轿辀辁辂较辄辅辆辇辈辉辊辋辌辍辎辏辐辑辒输辔辕辖辗辘辙辚辞辩辫边辽达迁过迈运还这进远违连迟迩迳迹适选逊递逦逻遗遥邓邝邬邮邹邺邻郏郐郑郓郦郧郸酂酝酦酱酽酾酿采释鉴銮錾" +
    "钅钆钇针钉钊钋钌钍钎钏钐钑钒钓钔钕钖钗钘钙钚钛钜钝钞钟钠钡钢钣钤钥钦钧钨钩钪钫钬钭钮钯钰钱钲钳钴钵钶钷钸钹钺钻钼钽钾钿铀铁铂铃铄铅铆铇铈铉铊铋铌铍铎铏铐铑铒铓铔铕铖铗铘铙铚铛铜铝铞铟铠铡铢铣铤铥铦铧铨" +
    "铩铪铫铬铭铮铯铰铱铲铳铴铵银铷铸铹铺铻铼铽链铿销锁锂锃锄锅锆锇锈锉锊锋锌锍锎锏锐锑锒锓锔锕锖锗锘错锚锛锜锝锞锟锠锡锢锣锤锥锦锧锨锩锪锫锬锭键锯锰锱锲锳锴锵锶锷锸锹锺锻锼锽锾锿镀镁镂镃镄镅镆镇镈镉镊镋镌" +
    "镍镎镏镐镑镒镓镔镕镖镗镘镙镚镛镜镝镞镟镠镡镢镣镤镥镦镧镨镩镪镫镬镭镮镯镰镱镲镳镴镵镶长门闩闪闫闬闭问闯闰闱闲闳间闵闶闷闸闹闺闻闼闽闾闿阀阁阂阃阄阅阆阇阈阉阊阋阌阍阎阏阐阑阒阓阔阕阖阗阘阙阚阛队阳阴阵阶" +
    "际陆陇陈陉陕陧陨险随隐隶隽难雏雠雳雾霁霡霭靓静靥鞑鞒鞯韦韧韨韩韪韫韬韵页顶顷顸项顺须顼顽顾顿颀颁颂颃预颅领颇颈颉颊颋颌颍颎颏颐频颒颓颔颕颖颗题颙颚颛颜额颞颟颠颡颢颤颥颦颧风飏飐飑飒飓飔飕飖飗飘飙飚飞飨" +
    "餍饣饤饥饦饧饨饩饪饫饬饭饮饯饰饱饲饳饴饵饶饷饸饹饺饻饼饽饾饿馀馁馂馃馄馅馆馇馈馉馊馋馌馍馎馏馐馑馒馓馔馕马驭驮驯驰驱驲驳驴驵驶驷驸驹驺驻驼驽驾驿骀骁骂骃骄骅骆骇骈骉骊骋验骍骎骏骐骑骒骓骔骕骖骗骘骙骚骛" +
    "骜骝骞骟骠骡骢骣骤骥骦骧髅髋髌鬓鬶魇魉鱼鱽鱾鱿鲀鲁鲂鲃鲄鲅鲆鲇鲈鲉鲊鲋鲌鲍鲎鲏鲐鲑鲒鲓鲔鲕鲖鲗鲘鲙鲚鲛鲜鲝鲞鲟鲠鲡鲢鲣鲤鲥鲦鲧鲨鲩鲪鲫鲬鲭鲮鲯鲰鲱鲲鲳鲴鲵鲶鲷鲸鲹鲺鲻鲼鲽鲾鲿鳀鳁鳂鳃鳄鳅鳆鳇鳈鳉鳊鳋鳌" +
    "鳍鳎鳏鳐鳑鳒鳓鳔鳕鳖鳗鳘鳙鳚鳛鳜鳝鳞鳟鳠鳡鳢鳣鳤鸟鸠鸡鸢鸣鸤鸥鸦鸧鸨鸩鸪鸫鸬鸭鸮鸯鸰鸱鸲鸳鸴鸵鸶鸷鸸鸹鸺鸻鸼鸽鸾鸿鹀鹁鹂鹃鹄鹅鹆鹇鹈鹉鹊鹋鹌鹍鹎鹏鹐鹑鹒鹓鹔鹕鹖鹗鹘鹙鹚鹛鹜鹝鹞鹟鹠鹡鹢鹣鹤鹥鹦鹧鹨鹩鹪" +
    "鹫鹬鹭鹮鹯鹰鹱鹲鹳鹴鹾麦麸麹黄黉黡黩黪黾鼋鼍鼗鼹齐齑齿龀龁龂龃龄龅龆龇龈龉龊龋龌龙龚龛龟鿎鿏鿔鿭",
  );
  const traditionalOnly = new Set(
    "丟並乾亂亙亞佇佈佔併來侖侶侷俁係俔俠俬俱倀倆倈倉個們倖倣倫偉側偵偽傑傖傘備傢傭傯傳傴債傷傾僂僅僇僉僑僕僞僤僥僨僱價儀儂億儈儉儐儔儕儘償優儲儷儸儺儻儼兇兌兒兗內兩冊冪凈凍凜凱別刪剄則剋剎剗剛剝剮剴創剷劃" +
    "劇劉劊劌劍劏劑劚勁動勗務勛勝勞勢勣勩勱勳勵勸勻匭匯匱區協卹卻厙厠厭厲厴參叄叢吒吢吳吶呂咷咼員唄唚唸問啓啞啟啢喎喚喨喪喫喬單喲嗆嗇嗊嗎嗚嗩嗶嘆嘍嘔嘖嘗嘜嘩嘮嘯嘰嘵嘸嘽噁噓噚噝噠噥噦噯噲噴噸噹嚀嚇嚌嚐嚕嚙" +
    "嚥嚦嚨嚮嚲嚳嚴嚶囀囁囂囅囈囉囍囑囓囪圇國圍園圓圖團垵埡埨埰執堅堊堖堝堯報場塊塋塏塒塗塚塢塤塵塸塹塿墊墜墠墮墳墶墻墾壇壋壎壓壘壙壚壜壞壟壠壢壩壪壯壺壼壽夠夢夥夾奐奧奩奪奬奮奼妝姊姍姦姪娙娛婁婦婭媧媯媼媽" +
    "嫋嫗嫵嫻嫿嬀嬃嬈嬋嬌嬙嬝嬡嬤嬪嬰嬸孃孌孫學孿宮寢實寧審寫寬寵寶尅將專尋對導尷屆屍屓屜屢層屨屬岡峴島峽崍崑崗崙崢崬嵐嵽嶁嶄嶇嶔嶗嶠嶢嶧嶨嶮嶴嶸嶺嶼巋巒巔巖巘巰帥師帳帶幀幃幗幘幟幣幫幬幹幾庫廁廂廄廈廎廚廝" +
    "廞廟廠廡廢廣廩廬廳廻弒弔弳張強彄彆彈彌彎彙彞彠彥彿後徑從徠復徬徵徹恆恥悅悞悳悵悶悽惡惱惲惻愛愜愨愴愷愾慄慇態慍慘慚慟慣慤慪慫慮慳慶慼慾憂憊憐憑憒憖憚憤憫憮憲憶懃懇應懌懍懞懟懣懨懮懲懶懷懸懺懼懾戀戇戔戧" +
    "戩戰戱戲戶拋挩挾捨捫捲掃掄掗掙掛採揀揚換揮搆損搖搗搥搧搨搵搶搾摀摑摜摟摯摳摶摺摻撈撏撐撓撚撝撟撢撣撥撫撲撳撻撾撿擁擄擇擊擋擓擔據擠擣擬擯擰擱擲擴擷擺擻擼擾攄攆攏攔攖攙攛攜攝攢攣攤攪攬敗敘敵數斂斃斆斕斬" +
    "斷於昇時晉晛晝暈暉暐暘暢暫暱曄曆曇曉曏曖曠曨曬書會朧東枒柵桿梔梘梜條梟梲棄棖棗棟棡棧棲棶椏楊楓楨業極榖榪榮榲榿構槍槓槖槤槧槨槳樁樂樅樑樓標樞樣樸樹樺橈橋機橢橫檁檉檔檜檝檟檢檣檮檯檳檸檻櫃櫍櫓櫚櫛櫝櫞櫟" +
    "櫥櫧櫨櫪櫫櫬櫱櫳櫸櫺櫻欄權欏欒欓欖欞欵欽歎歐歛歟歡歲歷歸歿殘殞殤殨殫殮殯殰殲殺殼毀毆毬毿氂氈氌氣氫氬氳氹氾汎汙決沍沒沖況洩洶浹浿涇涼淒淚淥淨淪淵淶淺渙減渢渦測渾湊湋湞湧湯溈準溝溫溮溳溼滄滅滌滎滬滯滲滷" +
    "滸滻滾滿漁漊漍漚漢漣漬漲漵漸漿潁潑潔潕潙潛潤潯潰潷潿澀澆澇澐澗澠澤澦澩澫澮澱濁濃濆濕濘濚濜濟濤濫濬濰濱濺濼濾瀂瀅瀆瀇瀉瀋瀏瀕瀘瀝瀟瀠瀦瀧瀨瀰瀲瀾灃灄灑灕灘灝灠灣灤灧災為烏烴無煉煒煙煢煥煩煬煱熅熒熗熰熱" +
    "熲熾燀燁燄燈燉燐燒燖燙燜營燦燬燭燴燶燻燼燾燿爍爐爛爭爲爺爾牀牆牋牘牽犖犢犧狀狹狽猙猶猻獁獃獄獅獎獨獪獫獮獰獱獲獵獷獸獺獻獼玀現琺琿瑋瑒瑣瑤瑩瑪瑯瑲璉璊璕璗璡璣璦璫環璵璽瓅瓊瓏瓔瓚瓛甌甕產産畝畢畫異當疇" +
    "疊痀痙痠痾瘂瘋瘍瘓瘞瘡瘧瘮瘲瘺瘻療癆癇癉癒癘癟癡癢癤癥癧癩癬癭癮癰癱癲發皁皚皰皸皺盃盜盞盡監盤盧盪眞眥眾睍睏睜睞睪瞇瞘瞜瞞瞭瞶瞼矓矚矯砲硏硜硤硨硯碩碭碸確碼磑磚磣磧磯磽磾礄礆礎礐礙礡礦礪礫礬礮礱祕祿禍" +
    "禎禕禡禦禪禮禰禱禿秈稅稈稏稜稟種稱穀穇穌積穎穠穡穢穩穫穭窩窪窮窯窵窶窺竄竅竇竈竊竪競筆筍筧筴箇箋箎箏箝節範築篋篔篢篤篩篳簀簆簍簞簡簣簫簷簹簽簾籃籌籐籙籛籜籟籠籤籩籪籬籮籲粧粵糝糞糧糰糲糴糶糹糾紀紂紃約" +
    "紅紆紇紈紉紋納紐紓純紕紖紗紘紙級紛紜紝紞紡紬紮細紱紲紳紵紹紺紼紿絀終絃組絅絆絎結絕絛絝絞絡絢給絨絪絰統絲絳絶絹絺綁綃綄綆綈綉綌綎綏綐綑經綖綜綝綞綠綡綢綣綧綪綫綬維綯綰綱網綳綴綵綸綹綺綻綽綾綿緄緇緊緋緑" +
    "緒緓緔緗緘緙線緝緞締緡緣緦編緩緬緯緱緲練緶緹緻縈縉縊縋縐縑縕縗縛縝縞縟縣縧縫縭縮縯縱縲縳縴縵縶縷縹總績繃繅繆繒織繕繚繞繡繢繩繪繫繭繮繯繰繳繶繸繹繻繼繽繾繿纁纆纈纊續纍纏纓纔纕纖纘纜缽罃罈罌罎罣罰罵罷羅" +
    "羆羈羋羣羥羨義羶習翫翬翹翺翽耬耮聖聞聯聰聲聳聵聶職聹聽聾肅脅脈脛脣脫脹腎腖腡腦腫腳腸膃膕膚膞膠膢膩膽膾膿臉臍臏臘臚臟臠臢臥臨臺與興舉舊舖艙艤艦艫艱艷芻茲荊荳莊莖莢莧菓華菸萇萊萬萵葉葒著葤葦葯葷蒍蒐蒓蒔" +
    "蒞蒼蓀蓆蓋蓮蓯蓽蔄蔔蔞蔣蔥蔦蔭蔴蔿蕁蕆蕎蕒蕓蕕蕘蕢蕩蕪蕭蕷薀薈薊薌薑薔薘薟薦薩薳薴薺藉藍藎藝藥藪藭藴藶藷藹藺蘀蘄蘆蘇蘊蘋蘚蘞蘢蘭蘺蘿虆虉處虛虜號虧虯蛺蛻蜆蝀蝕蝟蝦蝨蝸螄螞螢螮螻螿蟄蟈蟎蟣蟬蟯蟲蟶蟻蠅蠆" +
    "蠍蠐蠑蠔蠟蠣蠧蠨蠱蠶蠻衆衊術衚衛衝袞袴裊裏補裝裡製複褌褘褲褳褸褻襀襇襏襖襝襠襤襪襬襯襲襴覈見覎規覓視覘覡覥覦親覬覯覲覷覺覽覿觀觴觶觸訁訂訃計訊訌討訏訐訒訓訕訖託記訛訝訟訢訣訥訩訪設許訴訶診註証詁詆詎詐" +
    "詒詔評詖詗詘詛詝詞詠詡詢詣試詩詪詫詬詭詮詰話該詳詵詷詼詿誄誅誆誇誌認誑誒誕誘誚語誠誡誣誤誥誦誨說説誰課誶誹誼誾調諂諄談諉請諍諏諑諒諓論諗諛諜諝諞諟諡諢諤諦諧諫諭諮諱諲諳諴諶諷諸諺諼諾謀謁謂謄謅謊謎謏謐" +
    "謔謖謗謙謚講謝謠謡謨謫謬謭謳謹謾譁譅證譎譏譓譖識譙譚譜譞譟譫譯議譴護譸譽譾讀變讋讌讎讒讓讕讖讚讜讞豈豎豐豔豬豶貍貓貙貝貞貟負財貢貧貨販貪貫責貯貰貲貳貴貶買貸貺費貼貽貿賀賁賂賃賄賅資賈賊賑賒賓賕賙賚賜賞" +
    "賠賡賢賣賤賦賧質賫賬賭賰賴賵賸賺賻購賽賾贄贅贇贈贊贋贍贏贐贓贔贖贗贛贜赬趕趙趨趲跡跤跼踐踡踰踴蹌蹕蹟蹣蹤蹧蹺躂躉躊躋躍躑躒躓躕躚躡躥躦躪軀車軋軌軍軏軑軒軔軛軝軟軤軫軲軸軹軺軻軼軾較輄輅輇輈載輊輋輒輓輔" +
    "輕輗輛輜輝輞輟輥輦輩輪輬輮輯輳輶輸輻輾輿轀轂轄轅轆轉轍轎轔轝轟轡轢轤辦辭辮辯農迴逕這連週進遊運過達違遙遜遞遠適遯遲遷選遺遼邁還邇邊邏邐郟郵鄆鄉鄒鄔鄖鄧鄩鄭鄰鄲鄳鄴鄶鄺酇酈醃醖醜醞醫醬醱醲醼釀釁釃釅釋釐" +
    "釒釓釔釕釗釘釙針釣釤釦釧釩釴釵釷釹釺釿鈀鈁鈃鈄鈇鈈鈉鈍鈎鈐鈑鈒鈔鈕鈞鈣鈥鈦鈧鈮鈰鈳鈴鈷鈸鈹鈺鈽鈾鈿鉀鉅鉈鉉鉊鉋鉍鉑鉕鉗鉚鉛鉝鉞鉢鉤鉥鉦鉧鉨鉬鉭鉮鉶鉷鉸鉺鉻鉿銀銃銅銈銍銑銓銖銘銚銛銜銠銣銥銦銨銩銪銫銬銱" +
    "銲銳銶銷銹銻銼鋁鋃鋅鋇鋌鋏鋐鋒鋗鋙鋝鋟鋣鋤鋥鋦鋨鋩鋪鋭鋮鋯鋰鋱鋶鋸鋹鋼錀錁錄錆錇錈錏錐錒錕錘錙錚錛錞錟錠錡錢錤錦錨錩錫錮錯録錳錶錸鍀鍁鍃鍆鍇鍈鍊鍋鍍鍔鍘鍚鍛鍠鍤鍥鍩鍬鍭鍰鍵鍶鍺鍾鎂鎄鎇鎊鎓鎔鎖鎗鎘鎚鎛" +
    "鎝鎡鎢鎣鎦鎧鎩鎪鎬鎮鎰鎲鎳鎵鎶鎸鎿鏃鏇鏈鏌鏍鏏鏐鏑鏗鏘鏜鏝鏞鏟鏡鏢鏤鏨鏰鏵鏷鏹鏺鏻鏽鐃鐄鐇鐋鐍鐏鐐鐒鐓鐔鐘鐙鐝鐠鐦鐧鐨鐩鐫鐮鐯鐲鐳鐵鐶鐸鐺鐽鐿鑄鑈鑊鑌鑑鑒鑔鑕鑞鑠鑣鑥鑪鑭鑰鑱鑲鑷鑹鑼鑽鑾鑿钁長門閂閃閆" +
    "閈閉開閌閎閏閑閒間閔閘閡関閣閥閧閨閩閫閬閭閱閲閶閹閻閼閽閾閿闃闆闇闈闉闊闋闌闍闐闑闒闓闔闕闖闘關闞闠闡闢闤闥阨阪陘陝陞陣陰陳陸陽隄隉隊階隑隕際隤隨險隮隱隴隸隻雋雖雙雛雜雞離難雲電霑霢霧霽靂靄靆靈靉靚靜" +
    "靦靨靷鞀鞏鞝鞽韁韃韉韋韌韍韓韙韜韞韡韮韻響頁頂頃項順頇須頊頌頍頎頏預頑頒頓頔頗領頜頠頡頤頦頫頭頮頰頲頴頵頷頸頹頻頽顆題額顎顏顒顓顔顗願顙顛類顢顥顧顫顬顯顰顱顳顴風颭颮颯颱颳颶颸颺颻颼飀飄飆飈飛飠飢飣飥" +
    "飩飪飫飭飯飲飴飼飽飾飿餃餄餅餉養餌餎餏餑餒餓餕餖餗餘餚餛餜餞餡館餬餱餳餵餶餷餺餼餽餾餿饁饃饅饈饉饊饋饌饑饒饗饘饜饞饢馬馭馮馱馳馴馹馼駁駃駉駐駑駒駓駔駕駘駙駛駝駟駡駢駪駭駰駱駸駼駿騁騂騄騅騊騌騍騎騏騑騖" +
    "騙騞騠騤騧騫騭騮騰騱騵騶騷騸騾驀驁驂驃驄驅驊驌驍驎驏驕驗驚驛驟驢驤驥驦驪驫骯髏髒體髕髖髮鬀鬆鬍鬚鬢鬥鬧鬨鬩鬭鬮鬱鬹魎魘魚魛魢魨魯魴魷魺鮀鮁鮃鮆鮈鮊鮋鮍鮎鮐鮑鮒鮓鮚鮜鮝鮞鮟鮠鮡鮣鮦鮪鮫鮭鮮鮳鮶鮸鮺鯀鯁鯇" +
    "鯉鯊鯒鯔鯕鯖鯛鯝鯡鯢鯤鯧鯨鯪鯫鯰鯴鯷鯻鯽鯿鰁鰂鰃鰆鰈鰉鰊鰍鰏鰐鰒鰓鰜鰟鰠鰣鰤鰥鰧鰨鰩鰭鰮鰱鰲鰳鰵鰶鰷鰹鰺鰻鰼鰾鱀鱂鱅鱇鱈鱉鱒鱔鱖鱗鱘鱚鱝鱟鱠鱣鱤鱧鱨鱭鱯鱲鱷鱸鱺鳥鳧鳩鳬鳲鳳鳴鳶鳾鴆鴇鴉鴒鴕鴛鴝鴞鴟鴣鴦" +
    "鴨鴯鴰鴴鴷鴻鴿鵁鵂鵃鵏鵐鵑鵒鵓鵜鵝鵟鵠鵡鵪鵬鵮鵯鵲鵷鵾鶄鶇鶉鶊鶓鶖鶘鶚鶠鶡鶥鶩鶪鶬鶯鶱鶲鶴鶹鶺鶻鶼鷀鷁鷂鷄鷈鷊鷓鷖鷗鷙鷚鷟鷥鷦鷫鷭鷯鷲鷳鷸鷹鷺鷽鷿鸂鸇鸌鸏鸑鸕鸘鸚鸛鸝鸞鹵鹹鹺鹼鹽麗麤麥麩麯麴麵麼麽黃黌" +
    "點黨黲黴黶黷黽黿鼇鼈鼉鼕鼴齊齋齎齏齒齔齕齗齘齙齜齟齠齡齣齦齧齩齪齬齮齯齲齶齷齼龍龎龐龑龔龕龜",
  );
  const kana = /[\p{Script=Hiragana}\p{Script=Katakana}]/u;
  const lyricRoots = '[data-testid="lyrics-container"], [data-testid="lyrics-npv-section"], #lyrics-cinema';
  const lyricRow = ".MFEBmMwUCW5Qmg8VwGim";
  const lyricColors = '[style*="--lyrics-color-background:"][style*="--lyrics-color-active:"]';

  // Cinema can mount beside the main view, with its scroller and lyrics in separate branches.
  const mountedLyrics = new Map();
  let syncMiniRoots;
  function watchLyrics(shell) {
    const selector = `${lyricRoots}, ${lyricColors}`;
    const ignored = `[role="grid"], [role="menu"], #context-menu, ${lyricRow}`;
    function attach(root) {
      if (mountedLyrics.has(root)) return;
      if (!root.matches(lyricRoots) && root.parentElement.closest(`${lyricRoots}, ${lyricColors}`)) return;
      const stopLanguage = watchLyricLanguage(root);
      const stopTranslation = translations.mount(root);
      mountedLyrics.set(root, () => {
        stopLanguage();
        stopTranslation?.();
      });
      syncMiniRoots?.();
    }
    function observePanels() {
      observer.disconnect();
      observer.observe(document.body, { childList: true });
      observer.observe(shell, { childList: true });
      for (const panel of shell.children) {
        if (!panel.matches(`.Root__globalNav, .Root__nav-bar, .Root__now-playing-bar, [role="grid"], [role="menu"], ${lyricRoots}`)) {
          observer.observe(panel, { childList: true, subtree: true });
        }
      }
    }
    const observer = new MutationObserver((records) => {
      if (records.some((record) => record.target === shell)) observePanels();
      let checkRoots = false, skipped;
      for (const record of records) {
        // Spotify recycles many rows under the same grid in one delivery.
        if (skipped?.contains(record.target)) continue;
        skipped = record.target.closest(ignored);
        if (skipped) continue;
        if (record.removedNodes.length) checkRoots = true;
        for (const node of record.addedNodes) {
          if (node.nodeType !== 1 || !node.isConnected) continue;
          if (node.matches(selector)) attach(node);
          if (node.firstElementChild && !node.matches(ignored)) node.querySelectorAll(selector).forEach(attach);
        }
      }
      if (!checkRoots) return;
      for (const [root, stop] of mountedLyrics) {
        if (document.body.contains(root)) continue;
        stop();
        mountedLyrics.delete(root);
        syncMiniRoots?.();
      }
    });
    observePanels();
    document.body.querySelectorAll(selector).forEach(attach);
    return () => {
      observer.disconnect();
      for (const stop of mountedLyrics.values()) stop();
      mountedLyrics.clear();
      syncMiniRoots?.();
    };
  }

  function watchLyricLanguage(root) {
    const owners = new WeakMap();
    const lines = new Map();
    const dirty = new Set();
    const shared = new Set();
    let balance = 0, sharedScript = null;

    function block(line) {
      // Spotify can set dir on each highlighted word, not just on the line.
      while (line !== root && line.parentElement !== root && line.matches("span:not([lang])")) {
        line = line.parentElement;
      }
      return line;
    }

    function classify(line) {
      const content = line.textContent;
      if (kana.test(content)) return "ja";
      const language = line.closest("[lang]");
      const local = language && root.contains(language);
      if (local && language.matches(":lang(ja)")) return "ja";
      if (!/\p{Script=Han}/u.test(content)) return null;
      let score = 0;
      for (const char of content) {
        if (traditionalOnly.has(char)) score++;
        else if (simplifiedOnly.has(char)) score--;
      }
      if (score) return score > 0 ? "hant" : "hans";
      return local && language.matches(":lang(zh)") ? null : "shared";
    }

    function mark(line, script) {
      if (script) {
        if (line.dataset.glassLyricScript !== script) line.dataset.glassLyricScript = script;
      } else if (line.hasAttribute("data-glass-lyric-script")) {
        line.removeAttribute("data-glass-lyric-script");
      }
    }

    function update(line) {
      const state = lines.get(line);
      const script = state.words ? classify(line) : null;
      const old = state.script;
      if (!state.words) lines.delete(line);
      if (script === old) return;
      if (old === "shared") shared.delete(line);
      if (old === "hant") balance--;
      if (old === "hans") balance++;
      state.script = script;
      if (script === "hant") balance++;
      if (script === "hans") balance--;
      if (script === "shared") {
        shared.add(line);
        mark(line, sharedScript);
      } else mark(line, script);
    }

    // A word can move between blocks or disappear before the observer runs.
    // Count its final owner once, even when both removal and insertion were reported.
    function visit(text) {
      if (text.parentElement?.hasAttribute("data-glass-translation")) return;
      const old = owners.get(text);
      const line = root.contains(text) && /\S/.test(text.data) ? block(text.parentElement) : null;
      if (old && old !== line) {
        lines.get(old).words--;
        owners.delete(text);
        dirty.add(old);
      }
      if (!line) return;
      if (old !== line) {
        owners.set(text, line);
        if (!lines.has(line)) lines.set(line, { words: 0, script: undefined });
        lines.get(line).words++;
      }
      dirty.add(line);
    }

    function scan(node) {
      if (node.nodeType === 3) return visit(node);
      if (!node.firstChild) return;
      const nodes = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
      while (nodes.nextNode()) visit(nodes.currentNode);
    }

    function sync(records) {
      for (const record of records) {
        if (record.type === "childList") {
          record.removedNodes.forEach(scan);
          record.addedNodes.forEach(scan);
        } else scan(record.target);
        // A parent with its own words also classifies nested text.
        let parent = record.target.nodeType === 3 ? record.target.parentElement : record.target;
        while (parent) {
          if (lines.has(parent)) dirty.add(parent);
          if (parent === root) break;
          parent = parent.parentElement;
        }
      }
      dirty.forEach(update);
      dirty.clear();
      // Shared Han and ties follow this lyric block, not the Spotify interface locale.
      const script = balance > 0 ? "hant" : balance < 0 ? "hans" : null;
      if (script === sharedScript) return;
      sharedScript = script;
      for (const line of shared) mark(line, script);
    }

    scan(root);
    sync([]);
    const observer = new MutationObserver(sync);
    observer.observe(root, { childList: true, characterData: true, subtree: true, attributeFilter: ["lang"] });
    return () => {
      observer.disconnect();
      for (const line of lines.keys()) mark(line, null);
    };
  }

  let colorProbe;
  function parseColor(value) {
    if (!value) return null;
    if (!colorProbe) {
      colorProbe = document.createElement("span");
      colorProbe.hidden = true;
      document.documentElement.append(colorProbe);
    }
    colorProbe.style.color = "";
    colorProbe.style.color = value;
    if (!colorProbe.style.color) return null;
    const match = getComputedStyle(colorProbe).color.match(
      /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+%?))?\s*\)$/,
    );
    if (!match) return null;
    const alpha =
      match[4] === undefined ? 1 : match[4].endsWith("%") ? parseFloat(match[4]) / 100 : Number(match[4]);
    return [Number(match[1]), Number(match[2]), Number(match[3]), alpha];
  }

  function luminance([red, green, blue]) {
    const [r, g, b] = [red, green, blue].map((value) => {
      const channel = value / 255;
      return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  function hslOf(hex) {
    const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
    const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
    const l = (max + min) / 2;
    if (!d) return [0, 0, l];
    const s = d / (1 - Math.abs(2 * l - 1));
    let h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h = (h * 60 + 360) % 360;
    return [h, s, l];
  }

  function hexOf(h, s, l) {
    const c = (1 - Math.abs(2 * l - 1)) * s;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = l - c / 2;
    const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x]
      : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
    return [r, g, b].map((v) => Math.round((v + m) * 255).toString(16).padStart(2, "0")).join("");
  }

  const isDynamic = (name) => name === "dynamic dark" || name === "dynamic light";

  // One album hue, stepped lightness: surfaces rise away from the page so hierarchy reads.
  function dynamicPalette(seed, light) {
    const [h, seedS] = hslOf(seed);
    const s = Math.min(0.6, Math.max(0.16, seedS));
    const tone = (l, sat = s * 0.5) => hexOf(h, sat, l);
    const accent = hexOf(h, Math.max(s, 0.55), light ? 0.38 : 0.62);
    const text = tone(light ? 0.1 : 0.97, s * 0.12);
    const main = tone(light ? 0.97 : 0.06);
    const card = tone(light ? 0.93 : 0.1);
    return {
      main, sidebar: main, player: card, card, shadow: light ? text : "000000",
      "main-elevated": tone(light ? 0.9 : 0.14), highlight: tone(light ? 0.9 : 0.14),
      "highlight-elevated": tone(light ? 0.86 : 0.18), notification: card,
      "notification-error": hexOf(0, 0.6, light ? 0.4 : 0.6),
      text, subtext: tone(light ? 0.3 : 0.78, s * 0.2), "sidebar-text": text,
      accent, accent_inactive: tone(light ? 0.6 : 0.4), button: accent, "button-text": main,
      "button-active": accent, "button-disabled": tone(light ? 0.6 : 0.4), "header-play": accent,
      "text-light": text, "selected-row": tone(light ? 0.82 : 0.22), "tab-active": tone(light ? 0.82 : 0.22),
      misc: tone(light ? 0.3 : 0.78, s * 0.2), border: tone(light ? 0.6 : 0.4),
      subdued: tone(light ? 0.45 : 0.65, s * 0.2),
    };
  }

  // Spotify doesn't always serve spicetify-config.json. Bundle the color.ini rows in token order.
  const colorTokens = "main sidebar player card shadow main-elevated highlight highlight-elevated notification notification-error text subtext sidebar-text accent accent_inactive button button-text button-active button-disabled header-play text-light selected-row tab-active misc border subdued".split(" ");
  const palettes = {
    "oled black": ["OLED Black", "000000 000000 000000 101010 000000 191919 202020 303030 191919 bbbbbb ffffff c8c8c8 ffffff ffffff 666666 ffffff 000000 ffffff 666666 ffffff ffffff 343434 343434 c8c8c8 666666 a6a6a6"],
    "pure white": ["Pure White", "ffffff ffffff ffffff ffffff 000000 ffffff f0f0f0 e6e6e6 ffffff 444444 000000 444444 000000 000000 999999 000000 ffffff 000000 999999 000000 000000 dedede dedede 444444 999999 666666"],
    "grok day": ["Grok Day", "f5f5f5 f5f5f5 ffffff ffffff 262626 ffffff eaeaea e2e2e2 dedede cd3048 262626 444444 262626 2f64d2 bbbbbb 2f64d2 f5f5f5 378e23 767676 7d4bc6 262626 dedede dedede 444444 767676 767676"],
    "github": ["GitHub", "f4f4f4 f4f4f4 ffffff ffffff 3e3e3e ffffff e6edf6 d5e2f3 ffffff 970b16 3e3e3e 535353 3e3e3e 003e8a b2b2b2 003e8a f4f4f4 2e6cba b2b2b2 970b16 3e3e3e e6edf6 e6edf6 535353 b2b2b2 666666"],
    "nord light": ["Nord Light", "e5e9f0 e5e9f0 eceff4 eceff4 3b4252 eceff4 d8dee9 cdd5e2 eceff4 bf616a 414858 4c566a 414858 4c566a a5abb6 4c566a e5e9f0 3b4252 a5abb6 416c80 414858 d8dee9 d8dee9 4c566a a5abb6 58657a"],
    "glass-dark": ["Glass Dark", "000000 000000 000000 0a0a0c 000000 242424 1a1a1a 2a2a2a cccccc c93939 ffffff f0f0f0 f0f0f0 ffffff f0f0f0 1c1c1c 1c1c1c 1ed760 535353 b64058 ffffff 343434 343434 bfbfbf ffffff ffffff"],
    "solarized-dark": ["Solarized Dark", "002b36 002b36 073642 073642 001f28 073642 0a4a57 0d5262 073642 dc322f 93a1a1 839496 93a1a1 268bd2 586e75 268bd2 002b36 859900 586e75 2aa198 93a1a1 073642 073642 839496 586e75 657b83"],
    "urple": ["Urple", "1b1b23 1b1b23 24242e 24242e 0b0b10 24242e 2b2b37 333342 24242e ff6388 877a9b 87799c 87799c a063eb 443f52 a05eee 1b1b23 37a415 443f52 867aed 877a9b 24242e 24242e 808080 443f52 6a3f32"],
    "hardcore": ["Hardcore", "121212 121212 1b1d1e 1b1d1e 000000 1b1d1e 252829 2e3233 1b1d1e f92672 ccccc6 a0a0a0 ccccc6 66d9ef 505354 66d9ef 121212 a6e22e 505354 f92672 ccccc6 1b1d1e 1b1d1e a0a0a0 505354 505354"],
    "cyberpunk": ["Cyberpunk", "332a57 332a57 403664 403664 000000 403664 4c4174 564a80 403664 ff7092 e5e5e5 d8cfe9 e5e5e5 00bfff 796d97 00bfff 332a57 00fbac 796d97 21f6bc e5e5e5 4c4174 4c4174 d8cfe9 796d97 b1a6cf"],
    "adventure time": ["Adventure Time", "1f1d45 1f1d45 292751 292751 050404 292751 353263 403c71 292751 fc5f5a f8dcc0 f3d9c4 f8dcc0 c8faf4 4e7cbf c8faf4 1f1d45 9eff6e 4e7cbf efbf38 f8dcc0 353263 353263 f3d9c4 4e7cbf 70a598"],
    "alien blood": ["Alien Blood", "0f1610 0f1610 112616 112616 000000 112616 17331e 1d4125 112616 e08009 73fa91 a2b6ad 73fa91 18e000 3c6145 18e000 0f1610 bde000 3c6145 00e0c4 73fa91 17331e 17331e a2b6ad 3c6145 829e90"],
    "black metal": ["Black Metal", "000000 000000 121212 121212 000000 121212 202020 292929 121212 dd9999 c1c1c1 aaaaaa c1c1c1 aaaaaa 404040 aaaaaa 000000 c1c1c1 404040 dd9999 c1c1c1 202020 202020 aaaaaa 404040 999999"],
    "c64": ["C64", "40318d 40318d 4a3b98 4a3b98 090300 4a3b98 5142a0 594aaa 4a3b98 a2524c f7f7f7 e0dbfa f7f7f7 bfce72 7869c4 bfce72 40318d ffffff 7869c4 67b6bd f7f7f7 5142a0 5142a0 e0dbfa 7869c4 c6beed"],
    "django": ["Django", "0b2f20 0b2f20 123d29 123d29 000000 123d29 1a4730 245032 123d29 fd6209 f8f8f8 cfffd1 f8f8f8 73da70 336442 73da70 0b2f20 9df39f 336442 ff943b f8f8f8 1a4730 1a4730 cfffd1 336442 9fbcaa"],
    "catppuccin mocha": ["Catppuccin Mocha", "1e1e2e 1e1e2e 282837 282837 0c0c12 282837 2d2e3f 353648 282837 f38ba8 cdd6f4 a7aec8 cdd6f4 89b4fa 616479 89b4fa 1e1e2e a6e3a1 616479 f5c2e7 cdd6f4 3c3946 3c3946 a7aec8 616479 9096af"],
    "catppuccin latte": ["Catppuccin Latte", "eff1f5 eff1f5 f8f9fb f8f9fb 4c4f69 f8f9fb e1e3e9 dadce3 f8f9fb d20f39 4c4f69 616476 4c4f69 1d63ee b1b3c0 1d63ee eff1f5 3f9e2b b1b3c0 cc67b1 4c4f69 ece3e4 ece3e4 616476 b1b3c0 6a6d7b"],
    "catppuccin frappe": ["Catppuccin Frappe", "303446 303446 393d4e 393d4e 13151c 393d4e 3d4155 44485d 393d4e e78284 c6d0f5 a5aecf c6d0f5 8caaee 696f89 8caaee 303446 a6d189 696f89 f4b8e4 c6d0f5 4b4b59 4b4b59 a5aecf 696f89 a1a7c2"],
    "tokyonight night": ["TokyoNight Night", "1a1b26 1a1b26 242530 242530 0a0b0f 242530 282a38 303241 242530 f7768e c0caf5 9ba4c7 c0caf5 7aa2f7 595e75 7aa2f7 1a1b26 9ece6a 595e75 bb9af7 c0caf5 283457 283457 9ba4c7 595e75 868dad"],
    "tokyonight": ["TokyoNight", "1a1b26 1a1b26 242530 242530 0a0b0f 242530 282a38 303241 242530 f7768e c0caf5 9ba4c7 c0caf5 7aa2f7 595e75 7aa2f7 1a1b26 9ece6a 595e75 bb9af7 c0caf5 33467c 33467c 9ba4c7 595e75 868dad"],
    "gruvbox dark": ["Gruvbox Dark", "282828 282828 323232 323232 101010 323232 393734 413f3a 323232 d54b46 ebdbb2 c0b494 ebdbb2 72a2a5 726c5c 72a2a5 282828 98971a 726c5c b16286 ebdbb2 312f2e 312f2e c0b494 726c5c a79c82"],
    "catppuccin macchiato": ["Catppuccin Macchiato", "24273a 24273a 2e3143 2e3143 0e1017 2e3143 32364a 3a3d52 2e3143 ed8796 cad3f5 a5adcc cad3f5 8aadf4 636881 8aadf4 24273a a6da95 636881 f5bde6 cad3f5 414050 414050 a5adcc 636881 9299b6"],
    "dracula": ["Dracula", "282a36 282a36 32343f 32343f 101116 32343f 3a3c46 43454e 32343f ff5555 f8f8f2 cacbc9 f8f8f2 bd93f9 77787d bd93f9 282a36 50fa7b 77787d ff79c6 f8f8f2 44475a 44475a cacbc9 77787d afb0b0"],
    "rose pine": ["Rose Pine", "191724 191724 23212e 23212e 0a090e 23212e 2a2836 33313f 23212e eb6f92 e0def4 b4b2c6 e0def4 9ccfd8 656373 9ccfd8 191724 31748f 656373 c4a7e7 e0def4 403d52 403d52 b4b2c6 656373 9a98ab"],
    "nord": ["Nord", "2e3440 2e3440 373d49 373d49 12151a 373d49 3c424e 444a56 373d49 c46e76 d8dee9 b3b9c4 d8dee9 8eaac7 6f7580 8eaac7 2e3440 a3be8c 6f7580 b48ead d8dee9 494e59 494e59 b3b9c4 6f7580 a1a7b1"],
    "tokyonight moon": ["TokyoNight Moon", "222436 222436 2c2e3f 2c2e3f 0e0e16 2c2e3f 303346 383b4f 2c2e3f ff757f c8d3f5 a3adcb c8d3f5 82aaff 61677f 82aaff 222436 c3e88d 61677f c099ff c8d3f5 2d3f76 2d3f76 a3adcb 61677f 8e96b2"],
    "ayu": ["Ayu", "0b0e14 0b0e14 16191f 16191f 040608 16191f 1a1d22 222529 16191f ea6c73 bfbdb6 979792 bfbdb6 53bdfa 4f5152 53bdfa 0b0e14 7fd962 4f5152 cda1fa bfbdb6 122235 122235 979792 4f5152 81817e"],
    "atom one dark": ["Atom One Dark", "21252b 21252b 2b2f35 2b2f35 0d0f11 2b2f35 2d3138 33373e 2b2f35 e06c75 abb2bf 9398a3 abb2bf 61afef 555b63 61afef 21252b 98c379 555b63 c678dd abb2bf 323844 323844 9398a3 555b63 91969f"],
    "gruvbox dark hard": ["Gruvbox Dark Hard", "1d2021 1d2021 272a2b 272a2b 0c0d0d 272a2b 2f302d 383834 272a2b d13a34 ebdbb2 beb292 ebdbb2 63999b 6b6758 63999b 1d2021 98971a 6b6758 b16286 ebdbb2 272828 272828 beb292 6b6758 a39a7f"],
    "kanagawa wave": ["Kanagawa Wave", "1f1f28 1f1f28 292932 292932 0c0c10 292932 2f2f34 38373b 292932 c5484b dcd7ba b2af9a dcd7ba 7e9cd8 67655f 7e9cd8 1f1f28 76946a 67655f 957fb8 dcd7ba 39393c 39393c b2af9a 67655f 9a9787"],
    "tokyonight storm": ["TokyoNight Storm", "24283b 24283b 2e3244 2e3244 0e1018 2e3244 31364b 383d53 2e3244 f7768e c0caf5 9ea6cc c0caf5 7aa2f7 5f6682 7aa2f7 24283b 9ece6a 5f6682 bb9af7 c0caf5 364a82 364a82 9ea6cc 5f6682 9199b9"],
    "rose pine dawn": ["Rose Pine Dawn", "faf4ed faf4ed fdfaf7 fdfaf7 575279 fdfaf7 ece6e3 e5dfde fdfaf7 b4637a 575279 6a657e 575279 467881 bcb6c1 467881 faf4ed 286983 bcb6c1 907aa9 575279 dfdad9 dfdad9 6a657e bcb6c1 726e80"],
    "github dark": ["GitHub Dark", "101216 101216 1b1d20 1b1d20 060709 1b1d20 1a1d22 202328 1b1d20 f78166 8b949e 7e858d 8b949e 6ca4f8 3f434a 6ca4f8 101216 56d364 3f434a db61a2 8b949e 161b23 161b23 7e858d 3f434a 80858b"],
    "everforest dark hard": ["Everforest Dark Hard", "1e2326 1e2326 282d30 282d30 0c0e0f 282d30 2d3131 363837 282d30 e67e80 d3c6aa aba28d d3c6aa 7fbbb3 636158 7fbbb3 1e2326 a7c080 636158 d699b6 d3c6aa 4c3743 4c3743 aba28d 636158 999383"],
    "rose pine moon": ["Rose Pine Moon", "232136 232136 2d2b3f 2d2b3f 0e0d16 2d2b3f 333146 3c3a4f 2d2b3f eb6f92 e0def4 b6b4ca e0def4 9ccfd8 6b697e 9ccfd8 232136 3e8fb0 6b697e c4a7e7 e0def4 44415a 44415a b6b4ca 6b697e 9e9cb2"],
    "adwaita dark": ["Adwaita Dark", "1c1c1f 1c1c1f 262629 262629 0b0b0c 262629 2f2f32 3a3a3c 262629 c93c46 ffffff cdcdce ffffff 428ee8 727274 428ee8 1c1c1f 2ec27e 727274 9d4bbe ffffff 3c3c3e 3c3c3e cdcdce 727274 b0b0b1"],
    "github dark default": ["GitHub Dark Default", "0d1117 0d1117 181c21 181c21 050709 181c21 1f242a 292e34 181c21 ff7b72 e6edf3 b6bdc3 e6edf3 58a6ff 5f656b 58a6ff 0d1117 3fb950 5f656b bc8cff e6edf3 2b3036 2b3036 b6bdc3 5f656b 9aa0a6"],
    "iterm2 solarized dark": ["iTerm2 Solarized Dark", "002b36 002b36 0b353f 0b353f 001116 0b353f 0b343e 113942 0b353f de3c39 8f9fa1 8a9b9e 8f9fa1 4b9fda 36575f 4b9fda 002b36 859900 36575f d43c86 8f9fa1 073642 073642 8a9b9e 36575f 899b9f"],
    "dracula+": ["Dracula+", "212121 212121 2b2b2b 2b2b2b 0d0d0d 2b2b2b 333333 3d3d3c 2b2b2b ff5555 f8f8f2 c9c9c4 f8f8f2 82aaff 737370 82aaff 212121 50fa7b 737370 c792ea f8f8f2 3f3f3e 3f3f3e c9c9c4 737370 adada9"],
    "apple system colors": ["Apple System Colors", "1e1e1e 1e1e1e 282828 282828 0c0c0c 282828 313131 3b3b3b 282828 ce3d34 ffffff cecece ffffff 4b92d9 747474 4b92d9 1e1e1e 26a439 747474 9b50c2 ffffff 23282d 23282d cecece 747474 b0b0b0"],
    "apple system colors light": ["Apple System Colors Light", "feffff feffff ffffff ffffff 000000 ffffff e8e9e9 dddede ffffff cc372e 000000 383838 000000 0869cb 9d9e9e 0869cb feffff 26a439 9d9e9e 9647bf 000000 abd8ff abd8ff 383838 9d9e9e 595959"],
    "kanagawa dragon": ["Kanagawa Dragon", "181616 181616 222020 222020 0a0909 222020 272525 2e2d2d 222020 c4746e c5c9c5 9fa29f c5c9c5 8ba4b0 5a5a59 8ba4b0 181616 8a9a7b 5a5a59 a292a3 c5c9c5 302f2f 302f2f 9fa29f 5a5a59 888a88"],
    "0x96f": ["0x96f", "262427 262427 302e31 302e31 0f0e10 302e31 383639 424042 302e31 ff666d fcfcfa cdcccc fcfcfa 00cde8 777677 00cde8 262427 b3e03a 777677 a392e8 fcfcfa 444245 444245 cdcccc 777677 b1b0b0"],
    "atom one light": ["Atom One Light", "f9f9f9 f9f9f9 fcfcfc fcfcfc 2a2c33 fcfcfc e7e8e8 dededf fcfcfc de3e35 2a2c33 58595f 2a2c33 2f5af3 aaabae 2f5af3 f9f9f9 3f953a aaabae 950095 2a2c33 d0dffc d0dffc 58595f aaabae 717377"],
    "github light default": ["GitHub Light Default", "ffffff ffffff ffffff ffffff 1f2328 ffffff ececed e2e2e3 ffffff cf222e 1f2328 505357 1f2328 0969da aaabad 0969da ffffff 116329 aaabad 8250df 1f2328 e0e0e1 e0e0e1 505357 aaabad 6d7073"],
    "gruvbox material dark": ["Gruvbox Material Dark", "282828 282828 323232 323232 101010 323232 373532 3e3c37 323232 ea6962 d4be98 ae9d7f d4be98 7daea3 696153 7daea3 282828 a9b665 696153 d3869b d4be98 403d38 403d38 ae9d7f 696153 a49882"],
    "one half dark": ["One Half Dark", "282c34 282c34 32353d 32353d 101215 32353d 373b43 3f434b 32353d e06c75 dcdfe4 b4b8bd dcdfe4 61afef 6c7077 61afef 282c34 98c379 6c7077 c678dd dcdfe4 474e5d 474e5d b4b8bd 6c7077 9da0a6"],
    "dark+": ["Dark+", "1e1e1e 1e1e1e 282828 282828 0c0c0c 282828 2d2d2d 353535 282828 cf3939 cccccc a6a6a6 cccccc 5692d5 606060 5692d5 1e1e1e 0dbc79 606060 bc3fbc cccccc 3a3d41 3a3d41 a6a6a6 606060 8f8f8f"],
    "flexoki light": ["Flexoki Light", "fffcf0 fffcf0 fffef8 fffef8 100f0f fffef8 ebe8dd e0ddd3 fffef8 af3029 100f0f 454341 100f0f 205ea6 a4a29b 205ea6 fffcf0 66800b a4a29b a02f6f 100f0f cecdc3 cecdc3 454341 a4a29b 64625e"],
    "github dark dimmed": ["GitHub Dark Dimmed", "22272e 22272e 2c3137 2c3137 0e1012 2c3137 2e333b 343a42 2c3137 f47067 adbac7 909ca7 adbac7 539bf5 575f68 539bf5 22272e 57ab5a 575f68 b083f0 adbac7 353c43 353c43 909ca7 575f68 9099a2"],
    "aura": ["Aura", "15141b 15141b 201f25 201f25 08080b 201f25 27262d 313036 201f25 ff6767 edecee bdbcc0 edecee a277ff 67666b a277ff 15141b 61ffca 67666b a277ff edecee 29223b 29223b bdbcc0 67666b a1a0a4"],
    "github dark high contrast": ["GitHub Dark High Contrast", "0a0c10 0a0c10 15171b 15171b 040506 15171b 1e2024 282a2e 15171b ff9492 f0f3f6 bdc0c3 f0f3f6 71b7ff 616467 71b7ff 0a0c10 26cd4d 616467 cb9eff f0f3f6 2a2c30 2a2c30 bdc0c3 616467 a0a2a6"],
    "gruvbox light": ["Gruvbox Light", "fbf1c7 fbf1c7 fdf9e6 fdf9e6 3c3836 fdf9e6 ebe1bb e2d9b4 fdf9e6 cc241d 3c3836 666156 3c3836 3d7679 b2ab90 3d7679 fbf1c7 908f19 b2ab90 b16286 3c3836 e0d7b3 e0d7b3 666156 b2ab90 726d5f"],
    "gruvbox material": ["Gruvbox Material", "1d2021 1d2021 272a2b 272a2b 0c0d0d 272a2b 2d2d2b 353530 272a2b ea6926 d4be98 ac9b7e d4be98 6da3ec 635c4e 6da3ec 1d2021 c1d041 635c4e fd9bc1 d4be98 2b2c3f 2b2c3f ac9b7e 635c4e 9b8f78"],
    "monokai pro spectrum": ["Monokai Pro Spectrum", "222222 222222 2c2c2c 2c2c2c 0e0e0e 2c2c2c 343435 3e3d3f 2c2c2c fc618d f7f1ff c8c3ce f7f1ff fd9353 737176 fd9353 222222 7bd88f 737176 948ae3 f7f1ff 525053 525053 c8c3ce 737176 aca9b2"],
    "snazzy": ["Snazzy", "1e1f29 1e1f29 282933 282933 0c0c10 282933 2f3039 393a42 282933 fc4346 ebece6 bebfbc ebece6 49baff 6c6d71 49baff 1e1f29 50fb7c 6c6d71 fc4cb4 ebece6 2c333f 2c333f bebfbc 6c6d71 a3a4a4"],
    "vague": ["Vague", "141415 141415 1f1f20 1f1f20 080808 1f1f20 242425 2c2c2d 1f1f20 d8647e cdcdcd a4a4a5 cdcdcd 6e94b2 5a5a5b 6e94b2 141415 7fa563 5a5a5b bb9dbd cdcdcd 252530 252530 a4a4a5 5a5a5b 8c8c8d"],
    "iterm2 solarized light": ["iTerm2 Solarized Light", "fdf6e3 fdf6e3 fefbf3 fefbf3 576a71 fefbf3 f0ecdb e9e6d7 fefbf3 dc322f 576a71 626c6d 576a71 2076b3 bec1b8 2076b3 fdf6e3 849700 bec1b8 d33682 576a71 eee8d5 eee8d5 626c6d bec1b8 6b7371"],
    "andromeda": ["Andromeda", "262a33 262a33 30343c 30343c 0f1114 30343c 363a42 3f424a 30343c d55050 e5e5e5 bbbcbe e5e5e5 6a9fda 6f7177 6a9fda 262a33 05bc79 6f7177 c14cc1 e5e5e5 2d313a 2d313a bbbcbe 6f7177 a2a4a7"],
    "argonaut": ["Argonaut", "0e1019 0e1019 191b23 191b23 06060a 191b23 22242c 2d2e35 191b23 ff000f fffaf4 cac7c4 fffaf4 008df8 6a696c 008df8 0e1019 8ce10b 6a696c 7a54ae fffaf4 002a3b 002a3b cac7c4 6a696c aba8a7"],
    "ayu mirage": ["Ayu Mirage", "1f2430 1f2430 292e39 292e39 0c0e13 292e39 2e323c 353a43 292e39 ed8274 cccac2 a6a5a2 cccac2 6dcbfa 616367 6dcbfa 1f2430 87d96c 616367 dabafa cccac2 24354d 24354d a6a5a2 616367 959695"],
    "carbonfox": ["Carbonfox", "161616 161616 202020 202020 090909 202020 292929 333333 202020 ee5396 f2f4f8 c2c3c6 f2f4f8 78a9ff 6a6a6c 78a9ff 161616 25be6a 6a6a6c be95ff f2f4f8 2a2a2a 2a2a2a c2c3c6 6a6a6c a5a6a9"],
    "flexoki dark": ["Flexoki Dark", "100f0f 100f0f 1b1a1a 1b1a1a 060606 1b1a1a 201f1e 292826 1b1a1a d14d41 cecdc3 a4a39b cecdc3 4787bf 585753 4787bf 100f0f 879a39 585753 ce5d97 cecdc3 403e3c 403e3c a4a39b 585753 8c8b84"],
    "monokai pro": ["Monokai Pro", "2d2a2e 2d2a2e 363437 363437 121112 363437 3f3c3f 484549 363437 ff6188 fcfcfa cececd fcfcfa fc9867 7c7a7c fc9867 2d2a2e a9dc76 7c7a7c ab9df2 fcfcfa 333134 333134 cececd 7c7a7c b4b3b3"],
    "iterm2 default": ["iTerm2 Default", "000000 000000 0b0b0b 0b0b0b 000000 0b0b0b 161616 212121 0b0b0b c91b00 ffffff c7c7c7 ffffff 6d6fd8 616161 6d6fd8 000000 00c200 616161 ca30c7 ffffff 1b1f24 1b1f24 c7c7c7 616161 a6a6a6"],
    "anuppuccin material mint": ["AnuPpuccin Material Mint", "bdd6db bdd6db e2edef e2edef 05090a e2edef adc5c9 a5bbc0 e2edef 923e56 05090a 2d3638 05090a 376068 77888c 376068 bdd6db 336b2e 77888c 903d7a 05090a adc5c9 adc5c9 2d3638 77888c 455153"],
    "ayu light": ["Ayu Light", "ffe294 ffe294 fff2d0 fff2d0 5d5841 fff2d0 f1d68d ead089 fff2d0 d15d5e 5d5841 675e42 5d5841 8f590e c1ae74 8f590e ffe294 529133 c1ae74 1c8ac2 5d5841 d9ce9e d9ce9e 675e42 c1ae74 6f6546"],
    "bamboo light": ["Bamboo Light", "fafae0 fafae0 fdfdf1 fdfdf1 3a4238 fdfdf1 eaead2 e1e2ca fdfdf1 c72a3c 3a4238 646a5d 3a4238 167c8e b1b4a0 167c8e fafae0 27850b b1b4a0 8a4adf 3a4238 eeeed7 eeeed7 646a5d b1b4a0 6f7466"],
    "bearded milkshake blueberry": ["Bearded Milkshake Blueberry", "dad9eb dad9eb efeef6 efeef6 07060c efeef6 c8c7d8 bfbece efeef6 d12525 07060c 35343d 07060c 422eb0 8a8996 422eb0 dad9eb 008b17 8a8996 c121a4 07060c bcb7df bcb7df 35343d 8a8996 51505a"],
    "bearded milkshake raspberry": ["Bearded Milkshake Raspberry", "f1e8eb f1e8eb f9f5f6 f9f5f6 15070b f9f5f6 ded5d8 d4cbce f9f5f6 d12525 15070b 45383c 15070b cd174d 9d9396 cd174d f1e8eb 008b17 9d9396 7522d3 15070b ebbecc ebbecc 45383c 9d9396 625659"],
    "blue topaz lilac": ["Blue Topaz Lilac", "d7c4f2 d7c4f2 ede5f9 ede5f9 0e0e0e ede5f9 c6b5df bdacd4 ede5f9 c4483b 0e0e0e 3a3640 0e0e0e 6203a2 8b7f9b 6203a2 d7c4f2 85668f 8b7f9b ab43c0 0e0e0e bca3df bca3df 3a3640 8b7f9b 544e5e"],
    "border mint": ["Border Mint", "8de0a6 8de0a6 cdf1d8 cdf1d8 222222 cdf1d8 84d09b 7fc795 cdf1d8 ae5959 222222 3a4c3f 222222 196350 649874 196350 8de0a6 178417 649874 bf4778 222222 84d09b 84d09b 3a4c3f 649874 425e4a"],
    "bubble space cotton candy pink": ["Bubble Space Cotton Candy Pink", "f8dcfa f8dcfa fcf0fd fcf0fd 7b517b fcf0fd f3d4f5 f0cff2 fcf0fd ce6060 7b517b 775877 7b517b 8f508b c9a7ca 8f508b f8dcfa 4b924a c9a7ca 438ba6 7b517b f3d4f5 f3d4f5 775877 c9a7ca 785e78"],
    "dayfox": ["Dayfox", "dbd1dd dbd1dd efebf0 efebf0 3d2b5a efebf0 cec3d2 c6bbcc efebf0 a5222f 3d2b5a 5b4c71 3d2b5a 6e33ce 9f92ab 6e33ce dbd1dd 396847 9f92ab ac5402 3d2b5a e7d2be e7d2be 5b4c71 9f92ab 635674"],
    "dune 1": ["Dune 1", "eae6c3 eae6c3 f6f4e5 f6f4e5 000000 f6f4e5 d6d2b2 ccc8aa f6f4e5 cc3333 000000 33332b 000000 3c6a8e 918f79 3c6a8e eae6c3 4d9108 918f79 b33b00 000000 eed58c eed58c 33332b 918f79 525144"],
    "edge light": ["Edge Light", "e5eee4 e5eee4 f4f8f3 f4f8f3 4b505b f4f8f3 d8e1d8 d1d9d2 f4f8f3 d05858 4b505b 5e6368 4b505b 31756f aab2b0 31756f e5eee4 608e32 aab2b0 b05ccc 4b505b d8e1d8 d8e1d8 5e6368 aab2b0 666b6e"],
    "everforest light soft": ["Everforest Light Soft", "e5e6c5 e5e6c5 f4f4e5 f4f4e5 515d64 f4f4e5 d9dbbe d3d6ba f4f4e5 e24d4b 515d64 59605e 515d64 247254 adb2a0 247254 e5e6c5 798a01 adb2a0 c45ca4 515d64 e1e4bd e1e4bd 59605e adb2a0 616762"],
    "evergarden summer": ["Evergarden Summer", "e6e1d3 e6e1d3 f4f2ec f4f2ec 2b3034 f4f2ec d6d2c5 cecabe f4f2ec a77273 2b3034 545757 2b3034 4b6963 9f9e97 4b6963 e6e1d3 748662 9f9e97 97768e 2b3034 ceccbd ceccbd 545757 9f9e97 636563"],
    "fancy-a-story art deco": ["Fancy-a-Story Art Deco", "d8d7cb d8d7cb eeede8 eeede8 060a24 eeede8 c6c6bd bdbcb5 eeede8 9a304b 060a24 343749 060a24 1f38ad 88898c 1f38ad d8d7cb 0b5a2c 88898c 8c7819 060a24 c6c6bd c6c6bd 343749 88898c 50525e"],
    "horizon bright": ["Horizon Bright", "fadad1 fadad1 fdefeb fdefeb 333333 fdefeb e9ccc4 e0c4bc fdefeb ea3c58 333333 5f5856 333333 c60f39 ae9b95 c60f39 fadad1 1c8f67 ae9b95 1d8991 333333 f9cbbe f9cbbe 5f5856 ae9b95 6c615e"],
    "iceberg light": ["Iceberg Light", "dcdfe7 dcdfe7 f0f1f4 f0f1f4 33374c f0f1f4 ced1da c6c9d3 f0f1f4 cc517a 33374c 55596b 33374c 2d539e 9c9fac 2d539e dcdfe7 638a3b 9c9fac 7759b4 33374c c9cdd7 c9cdd7 55596b 9c9fac 5f6270"],
    "its dnd": ["ITS DnD", "dfefe6 dfefe6 f1f8f4 f1f8f4 525b64 f1f8f4 d5e5dd d0dfd9 f1f8f4 772d2d 525b64 5c6468 525b64 49725c a9b7b5 49725c dfefe6 599049 a9b7b5 a5823e 525b64 e1cec8 e1cec8 5c6468 a9b7b5 626b6e"],
    "kanagawa lotus": ["Kanagawa Lotus", "f2ecbc f2ecbc f9f7e2 f9f7e2 525262 f9f7e2 e5dfb5 ddd8b1 f9f7e2 c84053 525262 626163 525262 624c83 b5b19a 624c83 f2ecbc 6f894e b5b19a b35b79 525262 b5cbd2 b5cbd2 626163 b5b19a 6c6a65"],
    "light owl": ["Light Owl", "d3e8f8 d3e8f8 ecf5fc ecf5fc 403f53 ecf5fc c7daea c0d2e3 ecf5fc de3d3b 403f53 595d6f 403f53 1d716a 9ba8b9 1d716a d3e8f8 08916a 9ba8b9 d6438a 403f53 b3d9f6 b3d9f6 595d6f 9ba8b9 616676"],
    "maple light": ["Maple Light", "e1e7db e1e7db f2f4ef f2f4ef 475569 f2f4ef d4dbd1 cdd4cc f2f4ef bd5151 475569 56606b 475569 11744c a6b0b0 11744c e1e7db 547000 a6b0b0 b26b1f 475569 c5cfbe c5cfbe 56606b a6b0b0 5f676e"],
    "melange light": ["Melange Light", "e9e1db e9e1db f5f2ef f5f2ef 54433a f5f2ef dcd4cd d6ccc6 f5f2ef bf0021 54433a 675a52 54433a a04e00 b0a59e a04e00 e9e1db 3a684a b0a59e 904180 54433a d9d3ce d9d3ce 675a52 b0a59e 6e635c"],
    "mini spring": ["Mini Spring", "e0e4de e0e4de f1f3f0 f1f3f0 2c2e33 f1f3f0 d1d5cf c9ccc8 f1f3f0 700015 2c2e33 545659 2c2e33 2e5e00 9c9f9d 2e5e00 e0e4de 006d3f 9c9f9d 600051 2c2e33 c0c4be c0c4be 545659 9c9f9d 626566"],
    "modus operandi tinted": ["Modus Operandi Tinted", "f8e6f5 f8e6f5 fcf4fb fcf4fb 000000 fcf4fb e3d2e0 d8c8d5 fcf4fb a60000 000000 373336 000000 721045 9a8f98 721045 f8e6f5 006300 9a8f98 0031a9 000000 e3d2e0 e3d2e0 373336 9a8f98 575156"],
    "no clown fiesta light": ["No Clown Fiesta Light", "c6d5de c6d5de e6edf0 e6edf0 151515 e6edf0 b7c5cd afbcc4 e6edf0 984936 151515 3c3f41 151515 3e5f66 838c92 3e5f66 c6d5de 677940 838c92 96678c 151515 b7c5cd b7c5cd 3c3f41 838c92 53585b"],
    "noctis hibernus": ["Noctis Hibernus", "caedf2 caedf2 e8f7f9 e8f7f9 005661 e8f7f9 b9e0e6 b0d9df e8f7f9 e34e1c 005661 266870 005661 007474 7db4bb 007474 caedf2 009858 7db4bb e04d80 005661 b6e1e7 b6e1e7 266870 7db4bb 396f76"],
    "noctis lilac": ["Noctis Lilac", "e2dff6 e2dff6 f2f1fb f2f1fb 0c006b f2f1fb d0ccea c6c2e4 f2f1fb e34e1c 0c006b 3b318a 0c006b 5f52c8 918ac1 5f52c8 e2dff6 009355 918ac1 db4b7e 0c006b bcb6e7 bcb6e7 3b318a 918ac1 574e9c"],
    "onenord light": ["OneNord Light", "dde6ee dde6ee f0f4f8 f0f4f8 2e3440 f0f4f8 ced7df c6cfd7 f0f4f8 cb4f53 2e3440 555b66 2e3440 1b40a6 9ba2ac 1b40a6 dde6ee 409336 9ba2ac e44675 2e3440 dcdee1 dcdee1 555b66 9ba2ac 606771"],
    "ono sendai": ["Ono Sendai", "eeb157 eeb157 f8ddb5 f8ddb5 2e3338 f8ddb5 dea654 d5a153 f8ddb5 915555 2e3338 4a4235 2e3338 3e4b71 a5814b 3e4b71 eeb157 4d6d5c a5814b 912771 2e3338 f7dca1 f7dca1 4a4235 a5814b 584a34"],
    "origami umbra": ["Origami Umbra", "dbc7db dbc7db efe6ef efe6ef 0b090a efe6ef c9b7c9 c0aec0 efe6ef 9a453c 0b090a 393338 0b090a 5f5170 8c7f8c 5f5170 dbc7db 61715b 8c7f8c 33538a 0b090a c9b7c9 c9b7c9 393338 8c7f8c 544b53"],
    "primary": ["Primary", "eee7dd eee7dd f8f4f0 f8f4f0 593e22 f8f4f0 e1d9cd dbd1c5 f8f4f0 cd4242 593e22 715c46 593e22 7a644c b5a796 7a644c eee7dd 449366 b5a796 3079b0 593e22 e9e0d2 e9e0d2 715c46 b5a796 766653"],
    "prism periwinkle": ["Prism Periwinkle", "dfe6f6 dfe6f6 f1f4fb f1f4fb 111f3b f1f4fb cdd5e6 c4ccde f1f4fb e04138 111f3b 3e4b64 111f3b 3462c6 919aaf 3462c6 dfe6f6 408f00 919aaf d83ba1 111f3b bcd1fa bcd1fa 3e4b64 919aaf 59657c"],
    "rainglow gloom": ["Rainglow Gloom", "d8ebe5 d8ebe5 eef6f4 eef6f4 2a332b eef6f4 c9dbd5 c1d3cd eef6f4 ba0e2e 2a332b 505b54 2a332b b34127 96a59e b34127 d8ebe5 219292 96a59e 219292 2a332b e0cfc2 e0cfc2 505b54 96a59e 5f6a63"],
    "rainglow hyrule": ["Rainglow Hyrule", "c0d5c1 c0d5c1 e3ede4 e3ede4 2d2c2b e3ede4 b4c7b4 adbfae e3ede4 ba0e2e 2d2c2b 4d514c 2d2c2b 36640d 889588 36640d c0d5c1 5a7e28 889588 8b7109 2d2c2b abca9f abca9f 4d514c 889588 545b54"],
    "rainglow rebellion": ["Rainglow Rebellion", "ede8de ede8de f7f5f0 f7f5f0 443a27 f7f5f0 dfd9ce d7d1c6 f7f5f0 ba0e2e 443a27 675e4d 443a27 b44300 ada698 b44300 ede8de 8f8627 ada698 8f8627 443a27 f0cdb2 f0cdb2 675e4d ada698 6e685a"],
    "soft era": ["Soft Era", "e4bcbf e4bcbf f3e2e3 f3e2e3 57425a f3e2e3 dab3b9 d5afb5 f3e2e3 915f6e 57425a 5a4755 57425a 534d6e ae8e99 534d6e e4bcbf 547171 ae8e99 547171 57425a eceafa eceafa 5a4755 ae8e99 614d59"],
    "tokyonight day": ["TokyoNight Day", "d0d5e3 d0d5e3 eaedf3 eaedf3 2b4c97 eaedf3 c3cbe0 bcc6de eaedf3 c64343 2b4c97 3f5586 2b4c97 225baa 91a1c6 225baa d0d5e3 587539 91a1c6 9552ec 2b4c97 b7c1e3 b7c1e3 3f5586 91a1c6 4b5c84"],
    "typomagical ficus ruby": ["Typomagical Ficus Ruby", "b0c6c2 b0c6c2 dce6e4 dce6e4 333834 dce6e4 a5bab6 a0b4b0 dce6e4 990000 333834 424946 333834 8b2f3d 81908c 8b2f3d b0c6c2 507160 81908c 834fc3 333834 dcbeb8 dcbeb8 424946 81908c 48514e"],
    "ukiyo": ["Ukiyo", "e1c4a6 e1c4a6 f2e5d8 f2e5d8 564742 f2e5d8 d6ba9e d0b59a f2e5d8 cf1e33 564742 594b43 564742 800000 ac9580 800000 e1c4a6 018035 ac9580 5f38d6 564742 d4b596 d4b596 594b43 ac9580 605248"],
    "vitesse light": ["Vitesse Light", "d4e3dd d4e3dd ecf3f0 ecf3f0 393a34 ecf3f0 c7d5cf c0cdc7 ecf3f0 ab5959 393a34 575b55 393a34 1c6b48 99a39d 1c6b48 d4e3dd 1e754f 99a39d a13865 393a34 c3d1cb c3d1cb 575b55 99a39d 5f655f"],
    "wyrd": ["Wyrd", "c6c0cb c6c0cb e6e3e8 e6e3e8 48424e e6e3e8 bdb7c2 b8b2bd e6e3e8 cf1050 48424e 4d4852 48424e 673996 96909c 673996 c6c0cb 2d7a07 96909c 006f85 48424e bcaace bcaace 4d4852 96909c 524e57"],
    "lyt mode": ["LYT Mode", "2d3039 2d3039 363942 363942 121317 363942 393c47 3f434f 363942 fc5f8e b9c3df 9da6bc b9c3df ff80b7 626878 ff80b7 2d3039 129377 626878 0dc8f2 b9c3df 3a4250 3a4250 9da6bc 626878 9ba2b3"],
    "miasma": ["Miasma", "222222 222222 2c2c2c 2c2c2c 0e0e0e 2c2c2c 31302a 3a372f 2c2c2c b36d43 d7c483 afa06e d7c483 c28557 676047 c28557 222222 78824b 676047 78834b d7c483 2e2f28 2e2f28 afa06e 676047 9e926a"],
    "noctis bordo": ["Noctis Bordo", "322a2d 322a2d 3b3436 3b3436 141112 3b3436 3f373a 463d40 3b3436 e66533 cbbec2 ab9fa3 cbbec2 f18eb0 6c6266 f18eb0 322a2d 49e9a6 6c6266 e4b781 cbbec2 544349 544349 ab9fa3 6c6266 a59c9f"],
    "poimandres": ["Poimandres", "1b1e28 1b1e28 252832 252832 0b0c10 252832 2c303a 353943 252832 d0679d e4f0fb b8c2cd e4f0fb 5de4c7 676e78 5de4c7 1b1e28 5fb3a1 676e78 fcc5e9 e4f0fb 303340 303340 b8c2cd 676e78 9ea7b1"],
    "synthwave 84": ["SynthWave 84", "262335 262335 302d3e 302d3e 0f0e15 302d3e 383646 42404f 302d3e fe4450 ffffff cfcfd3 ffffff ff7edb 787782 ff7edb 262335 72f1b8 787782 03edf9 ffffff 413f4e 413f4e cfcfd3 787782 b3b2b8"],
  };

  function isLightPalette(name) {
    if (name === "dynamic light") return true;
    if (name === "dynamic dark") return false;
    const main = parseInt(palettes[name][1].slice(0, 6), 16);
    return luminance([main >> 16, (main >> 8) & 255, main & 255]) > 0.5;
  }

  let syncMiniTheme;
  function createFontsMenu(Branch, Choice) {
    const families = (names) => Object.fromEntries(names.map((name) => [name, `"${name}"`]));
    const latin = {
      "SF Pro": "system-ui",
      "Neue Montreal": '"Neue Montreal", "PP Neue Montreal"',
      "New York": "var(--glass-serif)",
      "SF Mono": '"SF Mono", Menlo',
      ...families(["Big Caslon", "Geist", "Inter Display", "Helvetica Neue", "Georgia", "Menlo"]),
      "IBM Plex Sans": '"IBM Plex Sans", "IBM Plex Sans Var", "IBM Plex Sans Variable"',
      "Sarasa UI": '"Glassify Sarasa UI"',
      "IBM Plex Serif": '"IBM Plex Serif", "IBM Plex Serif Var", "IBM Plex Serif Variable"',
      "IBM Plex Mono": '"IBM Plex Mono", "IBM Plex Mono Var", "IBM Plex Mono Variable"',
      ...families([
        "IBM Plex Sans Condensed", "IBM Plex Math", "IBM Plex Sans Arabic", "IBM Plex Sans Devanagari",
        "IBM Plex Sans Hebrew", "IBM Plex Sans KR", "IBM Plex Sans Thai", "IBM Plex Sans Thai Looped",
      ]),
    };
    // Named faces, not family matches: otherwise Spotify's weight wins over the chosen cut.
    const faces = new Map();
    function face(label, postscript) {
      const alias = `Glassify ${label}`;
      faces.set(label, [alias, postscript]);
      return `"${alias}"`;
    }
    for (const cut of ["Regular", "Italic", "Semibold", "Semibold Italic", "Bold", "Bold Italic"]) {
      const label = `Adobe Caslon Pro ${cut}`;
      latin[label] = face(label, `ACaslonPro-${cut.replace(" ", "")}`);
    }

    const han = {
      ...families(["Microsoft YaHei UI", "Microsoft YaHei", "STKaiti"]),
      "BabelStone Han": '"BabelStone Han", "BabelStone Han PUA"',
    };
    const hans = {
      ...families(["PingFang SC", "Songti SC", "IBM Plex Sans SC", "Kaiti SC", "Kai", "Xingkai SC", "Yuppy SC"]),
      ...han,
    };
    const hant = {
      ...families(["PingFang TC", "PingFang HK", "PingFang MO", "Songti TC", "Kaiti TC", "BiauKaiTC",
        "BiauKaiHK", "Xingkai TC", "Yuppy TC", "IBM Plex Sans TC"]),
      "TW-Kai": '"TW-Kai", "TW-Kai-Ext-B", "TW-Kai-Plus"',
      ...han,
    };
    const japanese = families(["Hiragino Sans", "Hiragino Mincho ProN", "YuMincho", "Noto Serif CJK JP", "IBM Plex Sans JP"]);
    for (const [region, fonts] of [["JP", japanese], ["PJP", japanese], ["TC", hant], ["TW", hant]]) {
      const family = `GenRyuMin2 ${region}`;
      fonts[family] = `"${family}"`;
      for (const [code, weight] of Object.entries({
        EL: "ExtraLight", L: "Light", R: "Regular", M: "Medium", SB: "Semibold", B: "Bold", H: "Heavy", X: "ExtraHeavy",
      })) {
        const label = `${family} ${weight}`;
        fonts[label] = face(label, `GenRyuMin2${region}-${code}`);
      }
    }
    for (const [region, fonts] of [["J", japanese], ["SC", hans], ["TC", hant], ["HC", hant], ["CL", hant]]) {
      const family = `Sarasa UI ${region}`;
      fonts[family] = `"${family}"`;
      for (const weight of ["ExtraLight", "Light", "Regular", "SemiBold", "Bold"]) {
        for (const italic of [false, true]) {
          const cut = italic ? (weight === "Regular" ? "Italic" : `${weight}-Italic`) : weight;
          const label = `${family} ${cut.replace("-", " ")}`;
          fonts[label] = face(label, `Sarasa-UI-${region}-${cut}`);
        }
      }
    }
    // GB faces lack traditional characters. Only share the full GBK families.
    const gbk = families([
      "FZYaSong-B-GBK", "FZYaSong-DB-GBK", "FZYaSong-H-GBK", "FZYaSong-M-GBK",
      "FZJiChuXiangSuS-R-GB", "FZLanTingYuan-H-GBK", "FZLanTingKanHei-R-GBK", "FZLanTingKanSongK",
      "FZLanTingHei-B-GBK", "FZLanTingHei-DB-GBK", "FZLanTingHei-EB-GBK", "FZLanTingHei-L-GBK",
      "FZLanTingHei-M-GBK", "FZLanTingHei-R-GBK", "FZLanTingHeiS-DB1-GBK",
      "FZZhunYuan-M02", "FZCuYuan-M03", "FZZongYi-M05",
    ]);
    Object.assign(hans, gbk, families([
      "FZGongYHS-R-GB", "FZHei-B01S", "FZLangKuFangTiS", "FZLiYaHeiS", "FZShangKuS", "FZShangKuS-R-GB",
      ...["B", "EL", "H", "HC", "HN", "R", "RC", "RN", "UL"].map((cut) => `FZLanTingHeiS-${cut}-GB`),
    ]));
    Object.assign(hant, gbk);
    for (const [region, fonts] of [["SC", hans], ["TC", hant]]) {
      for (const [cut, code] of [["Light", "XH"], ["Demibold", "ZH"], ["Heavy", "TH"]]) {
        const label = `Lantinghei ${region} ${cut}`;
        fonts[label] = face(label, `FZLT${code}${region === "SC" ? "K--GBK1-0" : "B--B51-0"}`);
      }
    }

    const previousNames = {
      "苹方 SC": "PingFang SC", "苹方 TC": "PingFang TC", "苹方 HK": "PingFang HK", "苹方 MO": "PingFang MO",
      "宋体 SC": "Songti SC", "宋体 TC": "Songti TC", "方正兰亭纤黑": "FZLanTingHeiS-EL-GB",
      "方正兰亭刊宋": "FZLanTingKanSongK", "源流明朝 TC": "GenRyuMin2 TC", "源流明朝 JP": "GenRyuMin2 JP",
      "Yu Mincho": "YuMincho",
    };
    const groups = [
      ["ui", "Interface · English", latin],
      ["ui-hans", "Interface · Simplified Chinese", hans],
      ["ui-hant", "Interface · Traditional Chinese", hant],
      ["ui-ja", "Interface · Japanese", japanese],
      ["title", "Album & Playlist Titles", latin],
      ["mono", "Times & Track Numbers", {
        ...latin,
        "Geist Mono": '"Geist Mono", "GeistMono Nerd Font Mono", "GeistMono Nerd Font"',
      }],
      ["lyrics", "Lyrics · English", latin],
      ["lyrics-hans", "Lyrics · Simplified Chinese", hans],
      ["lyrics-hant", "Lyrics · Traditional Chinese", hant],
      ["lyrics-ja", "Lyrics · Japanese", japanese],
    ];
    const uiOverrides = new Set();
    const presets = { "IBM Plex Sans": [], "Sarasa UI": [], "Spotify Default": [] };
    let sarasaLoaded = false;
    const menus = groups.map(([id, label, fonts]) => {
      const key = `glassify:font:${id}`;
      const property = `--glass-font-${id}`;
      const lyrics = id.startsWith("lyrics");
      const names = Object.keys(fonts);
      if (lyrics) names.unshift("Spotify Default");
      const stored = localStorage.getItem(key);
      const saved = previousNames[stored] ?? stored;
      const selected = names.includes(saved) ? saved : "";
      const style = document.documentElement.style;
      const plex = fonts === hans ? "IBM Plex Sans SC" : fonts === hant ? "IBM Plex Sans TC"
        : fonts === japanese ? "IBM Plex Sans JP" : "IBM Plex Sans";
      const sarasa = fonts === hans ? "Sarasa UI SC" : fonts === hant ? "Sarasa UI TC"
        : fonts === japanese ? "Sarasa UI J" : "Sarasa UI";
      function apply(name) {
        document.documentElement.toggleAttribute(`data-plex-${id}`, name === plex);
        // Keep SC's Han glyphs out of the Latin slot so TC and J can win.
        if (name === "Sarasa UI" && !sarasaLoaded) {
          sarasaLoaded = true;
          for (const [weight, cut] of [[200, "ExtraLight"], [300, "Light"], [400, "Regular"], [600, "SemiBold"], [700, "Bold"]]) {
            document.fonts.add(new FontFace("Glassify Sarasa UI", `local("Sarasa-UI-SC-${cut}")`, {
              weight: String(weight), unicodeRange: "U+0000-024F, U+1E00-1EFF, U+2000-206F",
            }));
          }
        }
        if (id.startsWith("ui")) {
          if (name) uiOverrides.add(id);
          else uiOverrides.delete(id);
          document.documentElement.toggleAttribute("data-glass-ui-font", uiOverrides.size > 0);
        } else if (id === "title" || id === "mono") {
          document.documentElement.toggleAttribute(`data-glass-${id}-font`, Boolean(name));
        }
        if (faces.has(name)) {
          const [alias, postscript] = faces.get(name);
          document.fonts.add(new FontFace(alias, `local("${postscript}")`, { weight: "100 900" }));
          faces.delete(name);
        }
        if (name === "Spotify Default") style.setProperty(property, "var(--blackout-stock-body, system-ui)");
        else if (name) style.setProperty(property, fonts[name]);
        else style.removeProperty(property);
        if (lyrics || id.startsWith("ui")) syncMiniTheme?.(property);
      }
      if (selected) apply(selected);
      let current;
      names.unshift("");
      const items = names.map((name) => {
        function select() {
          if (current === item) return;
          apply(name);
          if (name) localStorage.setItem(key, name);
          else localStorage.removeItem(key);
          current.setState(false);
          item.setState(true);
          current = item;
        }
        const item = new Choice(name || "Reset to Default", selected === name, select);
        if (name === plex) presets["IBM Plex Sans"].push(select);
        if (name === sarasa) presets["Sarasa UI"].push(select);
        if (name === (lyrics ? "Spotify Default" : "")) presets["Spotify Default"].push(select);
        if (selected === name) current = item;
        if (!name) item.divider = true;
        return item;
      });
      return new Branch(label, items);
    });
    const actions = Object.entries(presets).map(([label, choices]) => new Choice(`${label} · All Sections`, false, () => {
      for (const select of choices) select();
    }));
    actions.at(-1).divider = true;
    return new Branch("Fonts", [...actions, ...menus]);
  }

  // Only the local companion can open the settings file or use model credentials.
  function createLyricTranslation() {
    const key = "glassify:lyrics:translation";
    const pairing = "glassify:lyrics:pairing";
    const roots = new Set();
    const panels = new Map();
    const visibility = new ResizeObserver(entries => {
      for (const { target } of entries) syncPanel(target);
    });
    const rowSelector = `${lyricRow}:not(.JraMqx9ZQax6C3ZIaMn2)`;
    const original = ".tUO1WBVA3vpkKoCsTCU_";
    const native = ".ULuul4Syvtoi_fq4QdBs";
    const generated = "[data-glass-translation]";
    const translated = "[data-glass-native-translation]";
    const sidebar = '[data-testid="lyrics-npv-section"]';
    const cinema = '#lyrics-cinema, .over-cinema-scroll, [style*="--cinema-mode-bg-color-from"]';
    let enabled = localStorage.getItem(key) === "on";
    let choice, current, connecting = false;
    const track = () => Spicetify.Player.data?.item?.uri;
    const notify = message => Spicetify.showNotification(message, true);

    async function call(action, data, signal, token = localStorage.getItem(pairing)) {
      const health = action === "health";
      const timeout = AbortSignal.timeout(action === "translate" ? 65000 : 10000);
      const response = await fetch(`http://127.0.0.1:43827/v1/${action}`, {
        method: health ? "GET" : "POST",
        headers: health ? { "X-Glassify": "1" } : { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: health ? undefined : JSON.stringify(data),
        credentials: "omit", redirect: "error", targetAddressSpace: "loopback",
        signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
      });
      const result = await response.json();
      if (response.status === 401) localStorage.removeItem(pairing);
      if (!response.ok) throw new Error(result.code);
      return result;
    }

    function report(error) {
      const messages = {
        PAIR: "Pair again with npm run pair in companion.",
        CONFIG_INVALID: "Check translation.jsonc in Open Translation Settings…",
        SETTINGS_CHANGED: "Settings changed. Turn Chinese Translation off and on again.",
        OPEN_FAILED: "Could not open translation.jsonc. Restart the companion.",
        MISSING_KEY: "Set the provider key in the companion environment or Keychain.",
        PROVIDER_AUTH: "Check the model API key.",
        PROVIDER_ERROR: "Check the model and endpoint in translation.jsonc.",
        RATE_LIMIT: "Translation request limit reached.",
        INVALID_RESPONSE: "The model returned an invalid translation.",
        TIMEOUT: "Translation timed out.",
        ARCHIVE_ERROR: "无法读写 Translations 目录中的歌曲存档，已暂停补译以免重复计费。",
        UPDATE_HELPER: "请在 companion 目录停止旧助手并重新运行 npm start，以启用整曲翻译。",
      };
      notify(`Glassify Lyrics: ${messages[error.message] ?? "Run npm start in companion and allow local connections."}`);
    }

    function pair(action) {
      const form = document.createElement("form");
      form.className = "glass-lyrics-pair";
      const label = document.createElement("label");
      label.textContent = "Run npm run pair in the companion folder. Paste the local pairing token, not your API key.";
      const input = document.createElement("input");
      input.type = "password";
      input.autocomplete = "off";
      input.required = true;
      input.pattern = "[A-Za-z0-9_\\-]{43}";
      input.placeholder = "Pairing token";
      label.append(input);
      const submit = document.createElement("button");
      submit.textContent = "Pair";
      form.append(label, submit);
      form.onsubmit = event => {
        event.preventDefault();
        const token = input.value;
        input.value = "";
        Spicetify.PopupModal.hide();
        connect(action, token);
      };
      Spicetify.PopupModal.display({ title: "Pair Glassify Lyrics", content: form });
    }

    async function connect(action, token = localStorage.getItem(pairing)) {
      if (connecting) return;
      connecting = true;
      try {
        if (!(await call("health")).ok) throw new Error("Unavailable");
        if (!token) return pair(action);
        const result = await call(action, {}, null, token);
        localStorage.setItem(pairing, token);
        if (action === "settings") {
          enabled = true;
          choice.setState(true);
          localStorage.setItem(key, "on");
          for (const root of panels.keys()) observePanel(root);
          if (!result.songLimits) report(new Error("UPDATE_HELPER"));
          else Spicetify.showNotification(`中文翻译已开启 · ${result.preferNative ? "Spotify 原译 → " : ""}本机存档${result.onlineEnabled ? ` → ${result.provider}` : "（离线）"}`);
        }
      } catch (error) {
        report(error);
      } finally {
        connecting = false;
      }
    }

    function toggle() {
      if (!enabled) return connect("settings");
      enabled = false;
      choice.setState(false);
      localStorage.removeItem(key);
      visibility.disconnect();
      for (const observer of panels.values()) observer?.disconnect();
      stopSession();
      roots.clear();
    }

    function clear(root) {
      root.querySelectorAll(generated).forEach(node => node.remove());
      root.querySelectorAll(translated).forEach(node => node.removeAttribute("data-glass-native-translation"));
      for (const name of ["size", "weight", "opacity", "align", "gap", "height", "tracking"]) {
        root.style.removeProperty(`--glass-translation-${name}`);
      }
    }

    function stopSession() {
      if (!current) return;
      current.observer.disconnect();
      current.abort.abort();
      clearTimeout(current.timer);
      Spicetify.Player.removeEventListener("songchange", changeTrack);
      document.removeEventListener("visibilitychange", schedule);
      current = null;
      roots.forEach(clear);
    }

    function changeTrack() {
      if (track() === current.uri) return;
      // Spotify can report the new track before replacing the old lyric rows.
      const stale = current.seen;
      for (const root of roots) {
        for (const node of root.querySelectorAll(original)) {
          if (current.stale?.get(node) === node.textContent.trim().normalize()) stale.set(node, current.stale.get(node));
        }
      }
      stopSession();
      startSession(stale);
    }

    function schedule() {
      if (!current || current.timer || document.hidden) return;
      if (current.running) {
        current.dirty = true;
        return;
      }
      const session = current;
      session.timer = setTimeout(() => {
        session.timer = 0;
        run(session);
      }, 0);
    }

    function observe(root) {
      current.observer.observe(root, { childList: true, subtree: true, characterData: true, attributeFilter: ["lang"] });
    }

    function startSession(stale) {
      const observer = new MutationObserver(records => {
        for (const record of records) {
          if (record.type === "childList" && !record.removedNodes.length &&
              record.addedNodes.length === 1 && record.addedNodes[0].matches?.(generated)) continue;
          // Do not leave a previous translation attached to a recycled Spotify row
          // while another request is pending.
          const parent = record.target.nodeType === 3 ? record.target.parentElement : record.target;
          const row = parent?.closest(rowSelector);
          if (parent?.matches(generated)) continue;
          if (row) current.changed?.add(row);
          else if (record.type === "childList") current.changed = null;
          else continue;
          if (row && current.running) {
            const source = row.querySelector(original);
            const alt = row.querySelector(native);
            if (!source || current.seen.get(source) !== source.textContent.trim().normalize() ||
                (current.settings?.preferNative && hasChinese(alt))) display(row, alt, null);
          }
          schedule();
        }
      });
      current = {
        uri: track(), id: crypto.randomUUID(), abort: new AbortController(), observer,
        seen: new WeakMap(), stale, changed: null, results: new Map(), misses: new Map(), readyAt: 0,
      };
      roots.forEach(observe);
      Spicetify.Player.addEventListener("songchange", changeTrack);
      document.addEventListener("visibilitychange", schedule);
      schedule();
    }

    // Spotify keeps an empty, hidden #lyrics-cinema mounted even when the
    // actual rows live in a separate panel. Only visible panels own a session.
    function syncPanel(root) {
      if (!enabled || !panels.has(root)) return;
      const visible = root.isConnected && root.checkVisibility() && root.closest(cinema);
      if (!visible) return detach(root);
      if (roots.has(root)) return;
      for (const parent of roots) if (parent.contains(root)) return;
      roots.add(root);
      if (current) {
        current.changed = null;
        observe(root);
        schedule();
      } else startSession();
    }

    function detach(root) {
      if (!roots.delete(root)) return;
      clear(root);
      if (!roots.size) return stopSession();
      current.changed = null;
      current.observer.disconnect();
      roots.forEach(observe);
      schedule();
    }

    function observePanel(root) {
      visibility.observe(root);
      // Spotify applies the cinema background to the parent after first layout
      // without resizing the lyric grid. Watch that parent, not the document.
      panels.get(root)?.observe(root.parentElement, { attributeFilter: ["style"] });
    }

    function mount(root) {
      if (root.closest(sidebar) || !(root.matches(lyricColors) || root.closest(cinema))) return;
      const parentStyle = root.matches(lyricColors) ? new MutationObserver(() => syncPanel(root)) : null;
      panels.set(root, parentStyle);
      if (enabled) observePanel(root);
      return () => {
        parentStyle?.disconnect();
        panels.delete(root);
        visibility.unobserve(root);
        detach(root);
      };
    }

    function styleRoot(root, style) {
      const css = root.style;
      css.setProperty("--glass-translation-size", `${style.sizeEm}em`);
      css.setProperty("--glass-translation-weight", style.weight);
      css.setProperty("--glass-translation-opacity", style.opacity);
      css.setProperty("--glass-translation-align", style.align);
      css.setProperty("--glass-translation-gap", `${style.gapEm}em`);
      css.setProperty("--glass-translation-height", style.lineHeight);
      css.setProperty("--glass-translation-tracking", `${style.letterSpacingEm}em`);
    }

    function hasChinese(node) {
      if (!node?.textContent.trim()) return false;
      if (node.lang) return /^zh(?:-|$)/i.test(node.lang);
      const text = node.textContent;
      return /\p{Script=Han}/u.test(text) && !kana.test(text) && !/\p{Script=Hangul}/u.test(text);
    }

    function display(row, alt, result) {
      alt?.toggleAttribute("data-glass-native-translation", result === true);
      let node = row.querySelector(generated);
      if (!result?.text) return node?.remove();
      if (!node) {
        node = document.createElement("div");
        node.dataset.glassTranslation = result.archived ? "archive" : "online";
        node.lang = "zh-Hans";
        node.dir = "ltr";
      }
      if (node.textContent !== result.text) node.textContent = result.text;
      if (!node.parentNode) row.append(node);
    }

    // Keep unsettled rows in the batch through archive and online replies.
    // A structural change invalidates the subset and restores document order.
    function collect(session) {
      const { settings, results, changed } = session;
      const rows = changed && changed.size > 1
        ? [...changed].sort((a, b) => a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1)
        : changed;
      const pending = new Map();
      for (const root of roots) {
        if (!root.isConnected || !root.checkVisibility({ visibilityProperty: true })) continue;
        if (!root.style.getPropertyValue("--glass-translation-size")) styleRoot(root, settings.style);
        for (const row of rows ?? root.querySelectorAll(rowSelector)) {
          if (rows && (!root.contains(row) || !row.matches(rowSelector))) continue;
          if (row.closest(sidebar)) continue;
          const source = row.querySelector(original);
          const alt = row.querySelector(native);
          const text = source?.textContent.trim().normalize();
          if (!text || text.length > settings.songLimits.chars || !/\p{Letter}/u.test(text) || session.stale?.get(source) === text) {
            display(row, alt, null);
            continue;
          }
          session.seen.set(source, text);
          const nativeAvailable = settings.preferNative && hasChinese(alt);
          const lang = (source.lang || row.lang).toLowerCase().match(/^[a-z]{2}(?=-|$)/)?.[0] ?? "";
          const key = `${nativeAvailable}:${lang}:${text}`;
          display(row, alt, results.get(key));
          if (results.has(key) || pending.has(key)) continue;
          const detected = session.misses.get(key);
          if (detected && session.providerFailed) continue;
          pending.set(key, { key, nativeAvailable, lang: detected ?? lang, text, online: !!detected });
        }
      }
      return [...pending.values()];
    }

    async function run(session) {
      if (session !== current || session.running || document.hidden) return;
      if (track() !== session.uri) return changeTrack();
      if (!session.uri?.startsWith("spotify:track:") || session.failed) return;
      if (session.changed?.size === 0) return;
      if (!session.settings && ![...roots].some(root => root.querySelector(rowSelector))) return;
      session.running = true;
      const { signal } = session.abort;
      try {
        if (!session.settings) {
          const permission = await navigator.permissions?.query({ name: "loopback-network" }).catch(() => null);
          if (permission && permission.state !== "granted") throw new Error("Permission denied");
          if (!localStorage.getItem(pairing) || signal.aborted) return;
          session.settings = await call("settings", {}, signal);
          if (!session.settings.songLimits) throw new Error("UPDATE_HELPER");
        }
        while (!signal.aborted && session.uri === track() && !document.hidden) {
          session.dirty = false;
          const pending = collect(session);
          if (!pending.length) {
            if (session.changed) session.changed.clear();
            else session.changed = new Set();
            return;
          }
          // Finish all local lookups before packing only eligible misses in song order.
          const online = pending.every(line => line.online);
          if (online && performance.now() < session.readyAt) {
            session.timer = setTimeout(() => {
              session.timer = 0;
              schedule();
            }, session.readyAt - performance.now());
            return;
          }
          const batch = [];
          let size = 0;
          const { songLimits } = session.settings;
          const candidates = online ? pending : pending.filter(line => !line.online);
          for (const { key, text, lang, nativeAvailable } of candidates) {
            size += text.length;
            if (size > songLimits.chars || batch.length === songLimits.lines) break;
            const id = batch.length + 1;
            batch.push({ id, text, lang, nativeAvailable });
            session.results.set(key, null);
          }
          let result;
          try {
            result = await call("translate", {
              revision: session.settings.revision, session: session.id, lines: batch,
              trackId: session.uri.slice("spotify:track:".length), archiveOnly: !online,
            }, signal);
          } catch (error) {
            if (signal.aborted) return;
            if (!online || !["MISSING_KEY", "PROVIDER_AUTH", "RATE_LIMIT", "PROVIDER_ERROR", "INVALID_RESPONSE", "TIMEOUT"].includes(error.message)) {
              throw error;
            }
            session.providerFailed = true;
            report(error);
            continue;
          }
          if (signal.aborted) return;
          for (const id of result.nativeIds) session.results.set(candidates[id - 1].key, true);
          for (const item of result.translations) session.results.set(candidates[item.id - 1].key, item);
          if (!online && result.missing.length) {
            // Allow late Spotify rows/alternatives to settle before a paid request.
            session.readyAt = performance.now() + 600;
            for (const { id, lang } of result.missing) {
              const key = candidates[id - 1].key;
              session.misses.set(key, lang);
              session.results.delete(key);
            }
          }
        }
      } catch (error) {
        if (!signal.aborted) {
          session.failed = true;
          roots.forEach(clear);
          report(error);
        }
      } finally {
        session.running = false;
        if (!signal.aborted && session.dirty) schedule();
      }
    }

    async function testTranslation() {
      const content = document.createElement("div");
      content.setAttribute("role", "status");
      content.style.lineHeight = "1.6";
      const add = text => {
        const line = document.createElement("p");
        line.textContent = text;
        content.append(line);
      };
      add(`全屏中文翻译：${enabled ? "已开启" : "已关闭"}`);
      const progress = document.createElement("p");
      progress.textContent = "正在连接本机助手…";
      content.append(progress);
      Spicetify.PopupModal.display({ title: "翻译自检", content });
      try {
        if (!(await call("health")).ok) throw new Error("Unavailable");
        if (!localStorage.getItem(pairing)) {
          add("助手在线，尚未配对。请点击 Chinese Translation，按提示运行 npm run pair。");
          return;
        }
        const settings = await call("settings", {});
        add("本机助手：连接和配对正常");
        add(`原生中文：${settings.preferNative ? "优先" : "不使用"} · 联网补译：${settings.onlineEnabled ? settings.provider : "关闭"}`);
        // Existing companions can classify these samples locally. Never send a
        // sample if the current revision would route native lines to a model.
        if (settings.preferNative) {
          const samples = [["ko", "비가 그쳤어요", "韩文"], ["ja", "雨がやんだ", "日文"],
            ["en", "The rain has stopped", "英文"], ["fr", "La pluie a cessé", "法文"]];
          const { nativeIds } = await call("translate", {
            revision: settings.revision, session: current?.id ?? crypto.randomUUID(), archiveOnly: true,
            lines: samples.map(([lang, text], i) => ({ id: i + 1, lang, text, nativeAvailable: true })),
          });
          add(samples.map(([, , label], i) => `${label}：${nativeIds.includes(i + 1) ? "允许" : "跳过"}`).join(" · "));
        }
        if (!settings.songLimits) add("助手版本不支持整曲翻译，请停止旧助手并重新运行 npm start。");
        let total = 0, reused = 0, archived = 0, added = 0;
        for (const root of roots) {
          if (!root.checkVisibility({ visibilityProperty: true })) continue;
          for (const row of root.querySelectorAll(rowSelector)) {
            if (!row.querySelector(original) || row.closest(sidebar)) continue;
            total++;
            if (row.querySelector(translated)) reused++;
            const translation = row.querySelector(generated);
            if (translation?.dataset.glassTranslation === "archive") archived++;
            else if (translation) added++;
          }
        }
        add(total ? `当前全屏：原文 ${total} 行，已采用原译 ${reused} 行，存档 ${archived} 行，联网补译 ${added} 行。` : "未检测到全屏歌词。请打开有歌词的歌曲并进入全屏。");
        if (current?.failed || current?.settings && current.settings.revision !== settings.revision) {
          add("当前会话已中断或配置已更改，请关闭再开启 Chinese Translation。");
        } else if (!settings.onlineEnabled) {
          add("联网已关闭。没有原译或存档时保留原文。需要补译请在设置中将 online.enabled 改为 true，保存后重新开启翻译。");
        }
        add("本次自检不调用模型，不验证 API 密钥。");
      } catch (error) {
        if (error.message === "PAIR") add("配对已失效，请重新运行 npm run pair 并配对。");
        else if (error.message === "CONFIG_INVALID") add("配置无效，请打开 Open Translation Settings… 修正。");
        else if (error.message === "RATE_LIMIT") add("助手正在处理歌词，请稍后再试。");
        else add("无法完成自检。请确认 companion 中的 npm start 正在运行，且 Spotify 允许本机连接。");
      } finally {
        progress.remove();
      }
    }

    function menu(Menu, Choice) {
      choice = new Choice("Chinese Translation", enabled, toggle);
      return [choice, new Menu.Item("Open Translation Settings…", false, () => connect("open-settings")),
        new Menu.Item("Test Translation…", false, testTranslation)];
    }
    return { mount, menu };
  }

  function setupAppearance() {
    const base = (globalThis.Spicetify?.Config?.color_scheme || "Glass-dark").toLowerCase();
    const key = base === "glass-dark" ? "glassify:appearance" : `glassify:appearance:${base}`;
    const saved = localStorage.getItem(key);
    const preference = saved === "light" ? "grok day" : saved === "dark" ? "glass-dark" : saved;
    const fallback = base === "glass-dark" || !Object.hasOwn(palettes, base) ? "system" : base;
    const known = (name) => name === "system" || isDynamic(name) || Object.hasOwn(palettes, name);
    let mode = known(preference) ? preference : fallback;
    const systemLight = matchMedia("(prefers-color-scheme: light)");
    const root = document.documentElement;

    let previousColors;
    function writeTokens(colors) {
      colorTokens.forEach((token, index) => {
        if (previousColors !== undefined && previousColors?.[index] === colors?.[index]) return;
        const property = `--spice-${token}`;
        const rgbProperty = `--spice-rgb-${token}`;
        if (!colors) {
          root.style.removeProperty(property);
          root.style.removeProperty(rgbProperty);
          return;
        }
        const value = parseInt(colors[index], 16);
        root.style.setProperty(property, "#" + colors[index]);
        root.style.setProperty(rgbProperty, `${value >> 16},${(value >> 8) & 255},${value & 255}`);
      });
      previousColors = colors;
      syncMiniTheme?.();
    }

    const seedCache = new Map();
    let dynamicSeq = 0, lastSeed, lastMode;
    async function extractSeed(uri) {
      try {
        const presets = await Spicetify.colorExtractor(uri);
        return presets?.DARK_VIBRANT || presets?.VIBRANT || presets?.PROMINENT || presets?.DESATURATED;
      } catch {
        return null;
      }
    }

    async function albumSeed() {
      const uri = globalThis.Spicetify?.Player?.data?.item?.uri;
      if (uri && typeof Spicetify.colorExtractor === "function") {
        // Share pending requests, but never pin a temporary fallback to the track.
        const request = seedCache.get(uri) ?? extractSeed(uri);
        seedCache.delete(uri);
        seedCache.set(uri, request);
        if (seedCache.size > 64) seedCache.delete(seedCache.keys().next().value);
        const seed = await request;
        if (seed) return seed.replace("#", "");
        if (seedCache.get(uri) === request) seedCache.delete(uri);
      }
      const native = document.querySelector('[style*="--lyrics-color-background"], [style*="--background-base"]');
      const raw = native?.style.getPropertyValue("--lyrics-color-background") || native?.style.getPropertyValue("--background-base");
      const parsed = raw && parseColor(raw.trim());
      return parsed ? parsed.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, "0")).join("") : "808080";
    }

    async function applyDynamic(name) {
      const seq = ++dynamicSeq;
      const seed = await albumSeed();
      if (seq !== dynamicSeq || mode !== name || (seed === lastSeed && name === lastMode)) return;
      lastSeed = seed;
      lastMode = name;
      const palette = dynamicPalette(seed, name === "dynamic light");
      writeTokens(colorTokens.map((token) => palette[token]));
    }

    function applyAppearance() {
      const name = mode === "system" ? (systemLight.matches ? "grok day" : "glass-dark") : mode;
      if (name === "glass-dark") root.removeAttribute("data-glass-palette");
      else root.setAttribute("data-glass-palette", name);
      root.toggleAttribute("data-glass-light", isLightPalette(name));
      root.toggleAttribute("data-glass-monochrome", name === "oled black" || name === "pure white");
      if (isDynamic(name)) {
        root.setAttribute("data-glass-dynamic", name === "dynamic light" ? "light" : "dark");
        applyDynamic(name);
      } else {
        root.removeAttribute("data-glass-dynamic");
        lastMode = null;
        // Inline overrides survive colors.css being reloaded after theme initialization.
        writeTokens(name === base ? null : palettes[name][1].split(" "));
      }
    }

    function refreshDynamic() {
      if (isDynamic(mode)) applyDynamic(mode);
    }

    function syncAppearance() {
      if (mode === "system") systemLight.addEventListener("change", applyAppearance);
      else systemLight.removeEventListener("change", applyAppearance);
      applyAppearance();
    }
    syncAppearance();

    const effects = new Map([["standard", "Standard"], ["blur", "Blur"], ["blur-all", "Blur All"]]);
    const effectKey = "glassify:effect";
    const storedEffect = localStorage.getItem(effectKey);
    let effect = effects.has(storedEffect) ? storedEffect : "standard";
    function applyEffect() {
      if (effect === "standard") delete root.dataset.glassEffect;
      else root.dataset.glassEffect = effect;
      syncWindowFocus();
    }
    applyEffect();

    function registerMenu(attempt = 0) {
      const Menu = globalThis.Spicetify?.Menu;
      if (!Menu) {
        if (attempt < 100) setTimeout(registerMenu, 300, attempt + 1);
        return;
      }
      // Spicetify doesn't expose Spotify's autoClose option on Menu.Item.
      class Choice extends Menu.Item {
        _render(context) {
          return Spicetify.React.cloneElement(super._render(context), { autoClose: false });
        }
      }
      // Spicetify normally renders the entire tree on every profile click.
      // Mount only the open list, with no DOM wrapper around Spotify's menu items.
      class Branch extends Menu.SubMenu {
        constructor(label, items) {
          super(label, []);
          this.Contents = ({ context, depth }) => items.map((item) => item._render(context, depth + 1));
        }
        _render(context, depth = 1) {
          const { React } = Spicetify;
          return React.cloneElement(super._render(context, depth), {}, React.createElement(this.Contents, { context, depth }));
        }
      }
      const items = new Map();
      function themeChoice(name, label) {
        const item = new Choice(label, mode === name, () => {
          if (name === mode) return;
          const previous = mode;
          mode = name;
          syncAppearance();
          localStorage.setItem(key, mode);
          items.get(previous).setState(false);
          item.setState(true);
        });
        if (name === "system" || name === "dynamic light") item.divider = true;
        items.set(name, item);
        return item;
      }
      const light = [], dark = [];
      for (const name in palettes) {
        (isLightPalette(name) ? light : dark).push(themeChoice(name, palettes[name][0]));
      }
      const effectItems = new Map();
      for (const [name, label] of effects) {
        const item = new Choice(label, effect === name, () => {
          if (effect === name) return;
          effectItems.get(effect).setState(false);
          effect = name;
          applyEffect();
          localStorage.setItem(effectKey, name);
          item.setState(true);
        });
        effectItems.set(name, item);
      }
      const spacing = new Map([["default", "Default (0.6em)"], ["medium", "Medium (0.3em)"], ["compact", "Compact (0.25em)"]]);
      function lyricSpacing(label, area) {
        const key = `glassify:lyric-spacing:${area}`;
        const attribute = `data-glass-${area}-spacing`;
        const saved = localStorage.getItem(key);
        const selected = spacing.has(saved) ? saved : "default";
        if (selected !== "default") root.setAttribute(attribute, selected);
        let current;
        const options = [];
        for (const [value, text] of spacing) {
          const item = new Choice(text, selected === value, () => {
            if (current === item) return;
            if (value === "default") {
              root.removeAttribute(attribute);
              localStorage.removeItem(key);
            } else {
              root.setAttribute(attribute, value);
              localStorage.setItem(key, value);
            }
            current.setState(false);
            item.setState(true);
            current = item;
          });
          if (selected === value) current = item;
          options.push(item);
        }
        return new Branch(label, options);
      }
      const sidebarSpacing = lyricSpacing("Sidebar Lyrics", "sidebar");
      sidebarSpacing.divider = true;
      new Branch("Appearance", [
        new Branch("Themes", [
          themeChoice("system", "Follow System"),
          themeChoice("dynamic dark", "Dynamic Dark"),
          themeChoice("dynamic light", "Dynamic Light"),
          new Branch("Light", light),
          new Branch("Dark", dark),
        ]),
        new Branch("Effects", [...effectItems.values()]),
        createFontsMenu(Branch, Choice),
        new Branch("Lyrics", [
          lyricSpacing("Fullscreen Lyrics", "fullscreen"),
          sidebarSpacing,
          ...translations.menu(Menu, Choice),
        ]),
      ]).register();
    }
    registerMenu();
    return refreshDynamic;
  }

  function start(attempt = 0) {
    const api = globalThis.Spicetify;
    const routes = api?.Platform?.History;
    const player = api?.Player;
    if (
      !routes?.location ||
      !routes.listen ||
      !api.Platform.PlayerAPI?.getState ||
      !player?.formatTime ||
      !player.addEventListener ||
      !player.removeEventListener
    ) {
      if (attempt < 100) setTimeout(start, 300, attempt + 1);
      else console.warn("Glassify: Spotify APIs unavailable after 30 seconds");
      return;
    }

    watchCanvas();
    const pip = window.documentPictureInPicture;
    if (pip) {
      pip.addEventListener("enter", ({ window }) => watchMiniPlayer(window, player));
      if (pip.window) watchMiniPlayer(pip.window, player);
    }
    player.addEventListener("songchange", dynamicRefresh);
    if (attempt) dynamicRefresh();
    document.addEventListener(
      "click",
      (event) => {
        const artwork = event.target.closest('button[value="artwork"][role="radio"][aria-checked="true"]');
        if (!artwork) return;
        // Spotify groups More, Full screen and Minimize together in the cinema header.
        const header = artwork.closest('[style*="--header-text-color"]');
        const minimize = header?.querySelector('button[aria-haspopup="menu"] + button + button:last-child');
        if (minimize) {
          event.stopPropagation();
          minimize.click();
        }
      },
      true,
    );
    watchSlot(document.documentElement, ".Root__top-container", (shell) => {
      const stopLyrics = watchLyrics(shell);
      const stopLibrary = watchSlot(
        shell,
        ".Root__nav-bar",
        (sidebar) => {
          const attach = (history) => setupLibrary(shell, sidebar, history, routes);
          return watchSlot(
            shell,
            ".Root__globalNav",
            (nav) => watchSlot(nav, ".main-globalNav-historyButtons", attach),
            true,
          );
        },
        true,
      );
      const stopArtwork = watchSlot(
        shell,
        ".Root__main-view",
        (main) => watchSlot(main, '.main-view-container [data-testid="entity-header"]', watchArtwork, false, '[role="grid"]'),
        true,
      );
      const stopRight = watchSlot(
        shell,
        ".Root__right-sidebar",
        (sidebar) =>
          watchSlot(
            sidebar,
            ".Root__right-sidebar > .LayoutResizer__inline-start input[type=range]",
            maximizePanel,
          ),
        true,
      );
      const stopPlayer = watchSlot(
        shell,
        ".Root__now-playing-bar",
        (bar) =>
          watchSlot(bar, ".main-nowPlayingBar-nowPlayingBar", (player) => setupPlayerMode(player, shell)),
        true,
      );
      return () => {
        stopLyrics();
        stopLibrary();
        stopArtwork();
        stopRight();
        stopPlayer();
      };
    });
  }

  function watchArtwork(header) {
    const view = header.closest(".main-view-container");
    // Albums render the bar beside the header; playlists wrap it with the track list.
    const bars = '[data-testid="entity-header"] ~ .main-actionBar-ActionBarContainer, ' +
      '[data-testid="entity-header"] + div > .main-actionBar-ActionBarContainer';
    return watchSlot(header.parentElement, bars, (actions) => {
      // The action row can wrap or change height when the sidebars resize.
      let headerHeight = 0, actionHeight = 0;
      const size = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const height = entry.borderBoxSize[0].blockSize;
          if (entry.target === header) headerHeight = height;
          else actionHeight = height;
        }
        view.style.setProperty("--artwork-actions", actionHeight + "px");
        view.style.setProperty("--artwork-height", headerHeight + actionHeight + "px");
      });
      size.observe(header, { box: "border-box" });
      size.observe(actions, { box: "border-box" });
      return () => {
        size.disconnect();
        view.style.removeProperty("--artwork-actions");
        view.style.removeProperty("--artwork-height");
      };
    }, false, '[role="grid"]');
  }

  function maximizePanel(range) {
    if (!range.max || range.value === range.max) return;
    // Notify Spotify through its controlled slider so the layout and drag handle agree.
    range.valueAsNumber = Number(range.max);
    range.dispatchEvent(new Event("input", { bubbles: true }));
  }

  function setupLibrary(shell, sidebar, history, routes) {
    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "glass-library-toggle";
    if (sidebar.id) toggle.setAttribute("aria-controls", sidebar.id);
    toggle.innerHTML = `<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
        <rect x="3" y="4" width="18" height="16" rx="3"/><path fill="currentColor" stroke="none"/>
      </svg>`;
    const panel = toggle.querySelector("path");
    const zh = document.documentElement.lang.startsWith("zh");
    function updateToggle() {
      const width = sidebar.offsetWidth;
      const wide = width >= 121;
      shell.toggleAttribute("data-library-open", wide);
      shell.style.setProperty("--library-width", `${width}px`);
      panel.setAttribute("d", !width ? "" : wide ? "M6 6h7v12H6z" : "M6 6h3v12H6z");
      toggle.setAttribute("aria-expanded", String(!sidebar.hidden));
      toggle.title = zh
        ? `左击${width && !wide ? "隐藏" : "打开"}窄栏 · 右击${wide ? "隐藏" : "打开"}宽栏`
        : `Click to ${width && !wide ? "hide" : "show"} covers · Right-click to ${wide ? "hide" : "show"} library`;
      toggle.setAttribute("aria-label", toggle.title);
    }
    function selectLibrary(wide) {
      const collapsed = sidebar.querySelector(".main-yourLibraryX-headerIsCollapsed");
      const changeWidth = Boolean(collapsed) === wide;
      sidebar.hidden = !sidebar.hidden && !changeWidth;
      if (changeWidth) sidebar.querySelector(".main-yourLibraryX-collapseButton button")?.click();
      updateToggle();
    }
    toggle.addEventListener("click", (event) => selectLibrary(event.shiftKey));
    toggle.addEventListener("contextmenu", (event) => {
      event.preventDefault();
      event.stopPropagation();
      selectLibrary(true);
    });
    const size = new ResizeObserver(updateToggle);
    size.observe(sidebar, { box: "border-box" });
    history.prepend(toggle);
    updateToggle();

    let previousPath = routes.location.pathname;
    const unlisten = routes.listen(({ pathname }) => {
      if (pathname === previousPath) return;
      previousPath = pathname;
      if (!sidebar.hidden && /^\/(playlist|artist|album)\/[^/]+/.test(pathname)) {
        sidebar.hidden = true;
        updateToggle();
      }
    });
    return () => {
      unlisten();
      size.disconnect();
      toggle.remove();
      shell.removeAttribute("data-library-open");
      shell.style.removeProperty("--library-width");
    };
  }

  // Only Spotify's muted, looping Now Playing artwork belongs to the theme.
  function watchCanvas() {
    const selector = ".Root__right-sidebar [data-npv-root] video[loop][playsinline]";
    let canvas, suspendedSrc;
    let visible = true;
    const viewport = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.target !== canvas) continue;
        visible = entry.isIntersecting;
        sync();
      }
    });
    const panel = new MutationObserver(sync);

    function sync() {
      if (!canvas) return;
      if (!canvas.isConnected || !canvas.matches(selector)) {
        viewport.disconnect();
        panel.disconnect();
        canvas = suspendedSrc = null;
        return;
      }
      if (!canvas.muted || canvas.controls || canvas === document.pictureInPictureElement) return;
      if (document.hidden || !visible || canvas.closest('[aria-hidden="true"]')) {
        if (!canvas.paused) {
          suspendedSrc = canvas.srcObject ?? canvas.currentSrc;
          canvas.pause();
        }
      } else if (suspendedSrc) {
        const resume =
          suspendedSrc === (canvas.srcObject ?? canvas.currentSrc) &&
          Spicetify.Platform.PlayerAPI.getState()?.isPaused === false;
        suspendedSrc = null;
        if (resume && canvas.paused) {
          canvas.play().catch((error) => {
            if (error.name !== "AbortError") console.warn("Canvas resume failed", error);
          });
        }
      }
    }

    function watch(video) {
      if (!video?.matches(selector) || !video.muted || video.controls) return;
      if (canvas !== video) {
        viewport.disconnect();
        panel.disconnect();
        canvas = video;
        suspendedSrc = null;
        visible = true;
        viewport.observe(video);
        const peek = video.closest(".Root__right-sidebar-peekContent");
        if (peek) panel.observe(peek, { attributeFilter: ["aria-hidden"] });
      }
      sync();
    }

    document.addEventListener("play", ({ target }) => watch(target), true);
    document.addEventListener("visibilitychange", sync);
    watch(document.querySelector(selector));
  }

  // Smart Shuffle renders Remove then Add, both without a checked state.
  const recommendationAdd = 'button[aria-label]:not([role], [aria-checked]) + button[aria-label]:not([role], [aria-checked])';

  // Spotify renders its mini player in a separate Document PiP grid. Keep the
  // native footer, transport, settings and drag targets in that document.
  function watchMiniPlayer(win, player) {
    const doc = win.document;
    const root = document.documentElement;
    const target = doc.documentElement;
    const style = doc.createElement("style");
    style.textContent = `
      body, .encore-dark-theme:has([data-testid="document-pip-hover-element"]) {
        background: var(--spice-main) !important;
        color: var(--spice-text);
        --extracted-background-color: var(--spice-main) !important;
        --extracted-text-base: var(--spice-text) !important;
        --extracted-text-subdued: var(--spice-subtext) !important;
        --extracted-text-bright-accent: var(--spice-accent) !important;
        --extracted-background-tinted: var(--spice-highlight) !important;
        --text-base: var(--spice-text) !important;
        --text-subdued: var(--spice-subtext) !important;
      }
      [style*="--cinema-mode-top-offset"] {
        --window-header-bg-color: var(--spice-main) !important;
      }
      [data-glass-mini] {
        --ink: var(--spice-text);
        --shade: var(--spice-main);
        --mini-fade: rgba(var(--spice-rgb-main), .72),
          rgba(var(--spice-rgb-main), .5) calc(100% - 32px), transparent;
        --text-base: var(--ink);
        --text-subdued: var(--ink);
        --essential-base: var(--ink);
        width: 100vw !important;
        height: 100vh !important;
        position: fixed !important;
        inset: 0;
        margin: 0 !important;
        padding: 0 !important;
        /* Keep the cover square while the OS processes a queue resize. */
        grid-template: "media" 100vmin "extra" minmax(0, 1fr) / 100% !important;
        overflow: hidden;
        isolation: isolate;
      }
      [data-glass-mini]::after,
      [data-glass-mini] > :is(.glass-mini-lyrics, .glass-mini-caption, .glass-mini-volume,
        [data-testid="document-pip-hover-element"]) {
        grid-area: media;
      }
      [data-glass-mini] > .ifkTarfmtxXGT9L5dUWL {
        grid-area: extra;
        display: block;
        position: relative;
        z-index: 3;
        height: auto;
        min-height: 0;
        overflow: hidden;
        background: var(--spice-main);
        color: var(--spice-text);
        --text-subdued: var(--spice-subtext);
      }
      [data-glass-mini] .rQqJzjRRsVniwWgNFEtY {
        display: flex;
        flex-direction: column;
        padding: 10px 8px 6px;
        box-sizing: border-box;
      }
      [data-glass-mini] .bV8it1_eiWt4hUBAOBVB {
        flex: 1;
        width: 100%;
        min-height: 0;
        overflow-y: auto;
        overscroll-behavior: contain;
        scrollbar-width: thin;
        scrollbar-color: rgba(var(--spice-rgb-text), .25) transparent;
        color: var(--spice-subtext);
      }
      [data-glass-mini] .bV8it1_eiWt4hUBAOBVB::after { display: none }
      [data-glass-mini] .ApXacwCrghgt7D_pON1F { color: var(--spice-text) }
      [data-glass-mini] .lIonJp2gonnPZGgboRRg {
        flex-shrink: 0;
        box-sizing: border-box;
        margin: 0;
        padding: 7px 8px;
      }
      [data-glass-mini] .lIonJp2gonnPZGgboRRg:is(:hover, :focus-within)::before {
        background: rgba(var(--spice-rgb-text), .09);
        opacity: 1;
        border-radius: 6px;
      }
      [data-glass-mini] :is([data-testid="pip-hover-element"], .bZbahvfcpU50g8Bgtnp7),
      [data-glass-mini] .SCaSogBVoxtfQ2MBmVk5,
      [data-glass-mini] .kE5TqNLSJBDg5PUxNsEu [role="button"],
      [data-glass-mini] .QvWLxeGYFYVlpgyk_B7D,
      [data-glass-mini] .kE5TqNLSJBDg5PUxNsEu,
      [data-glass-mini] [data-testid="document-pip-cover-art"],
      [data-glass-mini] [data-testid="document-pip-cover-art"] img,
      [data-glass-mini] .zP8RkaHAmFjjFP0aF9Uf:has(> .glass-mini-cover),
      [data-glass-mini] .glass-mini-cover {
        margin: 0 !important;
        padding: 0 !important;
        width: 100% !important;
        height: 100% !important;
        max-width: none !important;
        max-height: none !important;
        border-radius: 0 !important;
        object-fit: cover;
      }
      .zP8RkaHAmFjjFP0aF9Uf:has(> .glass-mini-cover) > svg { display: none }
      .glass-mini-cover { display: block; pointer-events: none }
      :has(> [data-glass-mini]) > [style*="--mini-player-drag-display"] {
        position: fixed;
        inset: 0 0 auto;
        padding: 2px 6px;
        margin: 0;
        opacity: 1;
        transform: none;
        color: var(--spice-text);
        z-index: 4;
      }
      :has(> [data-glass-mini]) > [style*="--mini-player-drag-display"] > :not(:first-child, :last-child) {
        visibility: hidden;
      }
      [data-glass-mini] > [data-testid="document-pip-hover-element"] {
        position: absolute;
        inset: auto 0 0;
        height: 80px;
        margin: 0;
        padding: 0;
        z-index: 2;
        background: transparent !important;
        transition: none !important;
        opacity: 1 !important;
        --text-base: var(--ink);
        --essential-base: var(--ink);
        --text-subdued: var(--ink);
      }
      [data-glass-mini] [data-testid="document-pip-player-controls"] {
        position: absolute;
        inset: auto auto 36px 50%;
        transform: translateX(-50%);
        margin: 0 !important;
        width: 128px;
        height: 44px;
        justify-content: center;
        align-items: center;
        gap: 6px !important;
      }
      [data-glass-mini] [data-testid="document-pip-player-controls"] > :has(
        [data-testid="control-button-playpause"], [data-testid^="control-button-skip-"]
      ) {
        display: grid !important;
        grid-template: 32px / 32px;
        place-items: center;
        flex: 0 0 32px;
        min-width: 0;
        margin: 0;
        padding: 0;
      }
      [data-glass-mini] [data-testid="document-pip-player-controls"] :is(
        button, [data-testid="control-button-playpause"] > :is(span, div)
      ) {
        box-sizing: border-box;
        border: 0;
        display: grid;
        place-items: center;
        grid-area: 1 / 1;
        width: 32px !important;
        height: 32px !important;
        min-width: 0 !important;
        min-height: 0 !important;
        margin: 0 !important;
        padding: 0 !important;
      }
      [data-glass-mini] [data-testid="document-pip-player-controls"] button svg {
        width: 16px;
        height: 16px;
      }
      [data-glass-mini] [data-testid="control-button-playpause"] {
        background: var(--ink) !important;
        border-radius: 50%;
        color: var(--shade) !important;
      }
      [data-glass-mini] [data-testid="control-button-playpause"] :is(span, div, svg) {
        background: transparent !important;
        color: var(--shade) !important;
      }
      [data-glass-mini] [data-testid="control-button-playpause"] :is(svg, path) {
        fill: currentColor !important;
      }
      [data-glass-mini] [data-testid="document-pip-player-controls"] > :not(:has(
        [data-testid="control-button-playpause"], [data-testid^="control-button-skip-"],
        button[aria-checked]:not([role]), .QvJJnJWhSbtXZfCLd5Ot > ${recommendationAdd}
      )) { display: none }
      [data-glass-mini] > :has([data-testid="context-item-info-title"]) {
        position: absolute;
        grid-area: media !important;
        inset: auto 8px 36px auto;
        display: flex;
        justify-content: center;
        width: 48px;
        align-items: center;
        padding: 0;
        height: 44px;
        margin: 0;
        z-index: 3;
      }
      [data-glass-mini] > :has([data-testid="context-item-info-title"]) > :not(:has(
        button[aria-checked]:not([role="switch"]), .QvJJnJWhSbtXZfCLd5Ot > ${recommendationAdd}
      )),
      [data-glass-mini] .QvJJnJWhSbtXZfCLd5Ot > button:not(${recommendationAdd}),
      [data-glass-mini] .aMYFDEFgs5t4R9snXvSZ button[role="switch"] { display: none }
      [data-glass-mini] [data-testid="document-pip-hover-element"] > [data-hold-to-double-speed-interactive] {
        display: flex;
        position: absolute;
        inset: auto 0 -7px;
        margin: 0;
        height: 16px;
        align-items: center;
        --progress-bar-height: 2px;
        --essential-bright-accent: var(--spice-accent);
      }
      [data-glass-mini] .playback-bar { width: 100%; max-width: none; gap: 0 }
      [data-glass-mini] .playback-bar__progress-time-elapsed,
      [data-glass-mini] .main-playbackBarRemainingTime-container { display: none }
      .glass-mini-caption, .glass-mini-lyrics {
        position: absolute;
        inset-inline: 0;
        z-index: 2;
        text-align: center;
        pointer-events: none;
        color: var(--ink);
        user-select: none;
      }
      [data-glass-mini]::after {
        content: "";
        position: absolute;
        inset: auto 0 0;
        height: 112px;
        z-index: 1;
        pointer-events: none;
        background: linear-gradient(to top, var(--mini-fade));
      }
      .glass-mini-caption {
        bottom: 11px;
        margin-inline: 16px;
        font: 500 13px/18px system-ui;
        text-shadow: 0 1px 2px rgba(var(--spice-rgb-shadow), .4);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      :root[data-plex-ui] .glass-mini-caption, :root[data-sarasa-ui] .glass-mini-caption {
        font-family: var(--glass-font-ui), var(--glass-font-ui-hans, "PingFang SC"),
          var(--glass-font-ui-hant, "PingFang TC"), var(--glass-font-ui-ja, "Hiragino Sans"), sans-serif;
      }
      .glass-mini-lyrics {
        top: 0;
        padding: 12px 6px 32px;
        background: linear-gradient(to bottom, var(--mini-fade));
        text-shadow: 0 1px 4px var(--shade);
        font: 700 clamp(14px, 4.8vmin, 21px)/1.18 var(--glass-font-lyrics, system-ui),
          var(--glass-font-lyrics-hans, "Songti SC"), "Songti TC", sans-serif;
        letter-spacing: -0.05em;
        text-wrap: wrap;
        overflow-wrap: anywhere;
      }
      /* Keep the full line width when the window controls appear. */
      body:is(:hover, :has(:focus-visible)) .glass-mini-lyrics { padding-top: 34px }
      :root[data-plex-lyrics] .glass-mini-lyrics:not([data-glass-lyric-script]),
      :root[data-plex-lyrics-hans] .glass-mini-lyrics[data-glass-lyric-script="hans"],
      :root[data-plex-lyrics-hant] .glass-mini-lyrics[data-glass-lyric-script="hant"],
      :root[data-plex-lyrics-ja] .glass-mini-lyrics[data-glass-lyric-script="ja"] {
        line-height: 1.1;
      }
      .glass-mini-lyrics:empty { display: none }
      .glass-mini-volume { display: none }
      [data-glass-mini] > .glass-mini-volume {
        position: absolute;
        inset: auto auto 36px 8px;
        z-index: 3;
        display: grid;
        place-items: center;
        width: 48px;
        height: 44px;
        padding: 0;
        border: 0;
        background: transparent;
        color: var(--ink);
        cursor: pointer;
      }
      .glass-mini-volume:disabled { opacity: .45; cursor: default }
      .glass-mini-volume svg { width: 22px; height: 22px; fill: currentColor }
      body:not(:hover, :has(:focus-visible)) {
        [data-glass-mini]::after { height: 64px }
        :has(> [data-glass-mini]) > [style*="--mini-player-drag-display"],
        [data-glass-mini] > :has([data-testid="context-item-info-title"]),
        [data-glass-mini] [data-testid="document-pip-player-controls"],
        .glass-mini-volume {
          opacity: 0 !important;
          pointer-events: none;
        }
      }
      .glass-mini-lyrics[data-glass-lyric-script="ja"] {
        font-family: var(--glass-font-lyrics-ja, "GenRyuMin2 JP"), "Hiragino Mincho ProN", "Yu Mincho", serif;
      }
      .glass-mini-lyrics[data-glass-lyric-script="hant"] {
        font-family: var(--glass-font-lyrics, system-ui), var(--glass-font-lyrics-hant, "Songti TC"), serif;
      }
    `;

    function copyProperty(source, name) {
      const value = source.getPropertyValue(name);
      if (target.style.getPropertyValue(name) !== value) target.style.setProperty(name, value);
    }
    function syncTheme(font) {
      if (!font) {
        const source = getComputedStyle(root);
        for (const token of colorTokens) {
          copyProperty(source, `--spice-${token}`);
          copyProperty(source, `--spice-rgb-${token}`);
        }
        return;
      }
      copyProperty(root.style, font);
      const flag = font.replace("--glass-font-", "data-plex-");
      target.toggleAttribute(flag, root.hasAttribute(flag));
      if (font === "--glass-font-ui") target.toggleAttribute("data-sarasa-ui", root.style.getPropertyValue(font) === '"Glassify Sarasa UI"');
      if (!root.style.getPropertyValue(font)) return;
      for (const face of document.fonts) {
        if (face.family.startsWith("Glassify ") && !doc.fonts.has(face)) doc.fonts.add(face);
      }
    }

    // Anchor to the artwork, not the transient hover controls or Player.data.
    const stop = watchSlot(doc, '.SCaSogBVoxtfQ2MBmVk5, [data-testid="document-pip-cover-art"]', (art) => {
      const frame = art.closest('[style*="--cinema-mode-top-offset"], .JQpolEIyZYKI45mcyx4H');
      if (!frame) return;
      const tall = win.matchMedia("(min-height: 171px)");
      function layout() {
        frame.toggleAttribute("data-glass-mini", tall.matches);
      }
      layout();
      tall.addEventListener("change", layout);
      frame.append(style);
      syncMiniTheme = syncTheme;
      syncTheme();
      for (const suffix of ["", "-hans", "-hant", "-ja"]) {
        syncTheme(`--glass-font-lyrics${suffix}`);
        syncTheme(`--glass-font-ui${suffix}`);
      }
      const stopLyrics = miniLyrics(frame, art, player, tall);
      const stopVolume = watchSlot(document, ".Root__now-playing-bar", bar =>
        watchSlot(bar, '.main-nowPlayingBar-right [data-testid="volume-bar-toggle-mute-button"]',
          source => miniVolume(frame, source, player)));
      // Settings live outside the frame. Observe the actual queue removal
      // while the switch's user activation still permits a PiP resize.
      const queue = ".ifkTarfmtxXGT9L5dUWL";
      function square() {
        if (!tall.matches || win.innerWidth === win.innerHeight || !win.navigator.userActivation.isActive ||
            frame.querySelector(queue)) return;
        win.resizeBy(0, win.innerWidth - win.innerHeight);
      }
      const queueChanges = new MutationObserver(records => {
        for (const record of records) {
          for (const node of record.removedNodes) {
            if (node.nodeType === 1 && node.matches(queue)) return square();
          }
        }
      });
      queueChanges.observe(frame, { childList: true });
      frame.addEventListener("click", square);
      return () => {
        queueChanges.disconnect();
        frame.removeEventListener("click", square);
        tall.removeEventListener("change", layout);
        frame.removeAttribute("data-glass-mini");
        stopVolume();
        stopLyrics();
        if (syncMiniTheme === syncTheme) syncMiniTheme = null;
        style.remove();
      };
    });
    win.addEventListener("pagehide", stop, { once: true });
  }

  function miniVolume(frame, source, player) {
    const button = frame.ownerDocument.createElement("button");
    button.type = "button";
    button.className = "glass-mini-volume";
    function sync() {
      button.disabled = source.matches(":disabled, [aria-disabled=true]");
      const label = source.getAttribute("aria-label") || source.title || "Mute";
      button.setAttribute("aria-label", label);
      button.title = label;
      const icon = source.querySelector("svg");
      if (icon && !icon.isEqualNode(button.firstElementChild)) button.replaceChildren(icon.cloneNode(true));
    }
    button.addEventListener("click", () => source.click());
    if (player.getVolume && player.setVolume) {
      button.addEventListener("wheel", event => {
        if (button.disabled || !event.deltaY || event.ctrlKey) return;
        event.preventDefault();
        const current = player.getVolume();
        if (!Number.isFinite(current)) return;
        const delta = event.deltaMode === 0 ? event.deltaY / 2000 : Math.sign(event.deltaY) * .05;
        const next = Math.max(0, Math.min(1, current - delta));
        if (next !== current) player.setVolume(next);
      }, { passive: false });
    }
    const observer = new MutationObserver(sync);
    observer.observe(source, { subtree: true, childList: true,
      attributeFilter: ["aria-label", "aria-disabled", "disabled", "d", "href"] });
    sync();
    frame.append(button);
    return () => {
      observer.disconnect();
      button.remove();
    };
  }

  function watchMissingCover(art, item) {
    // Spotify replaces the failed image with a 181px music-note tile.
    return watchSlot(art, ".zP8RkaHAmFjjFP0aF9Uf", tile => {
      const meta = item.metadata ?? {};
      const sources = new Set();
      for (const url of [meta.image_url, meta.image_large_url, meta.image_xlarge_url,
        ...item.images?.map(image => image.url) ?? [], meta.image_small_url]) {
        if (!url) continue;
        const src = url.replace(/^spotify:image:([a-f0-9]{40})$/i, "https://i.scdn.co/image/$1");
        if (src.startsWith("https://")) sources.add(src);
      }
      if (!sources.size) return;
      const img = tile.ownerDocument.createElement("img");
      img.className = "glass-mini-cover";
      img.alt = "";
      const urls = sources.values();
      function next() {
        const src = urls.next().value;
        if (src) img.src = src;
      }
      img.onerror = next;
      img.onload = () => tile.append(img);
      next();
      return () => {
        img.onload = img.onerror = null;
        img.remove();
      };
    });
  }

  function miniLyrics(frame, art, player, tall) {
    const doc = frame.ownerDocument;
    const line = doc.createElement("div");
    line.className = "glass-mini-lyrics";
    line.dir = "auto";
    const caption = doc.createElement("div");
    caption.className = "glass-mini-caption";
    caption.dir = "auto";
    const stopLanguage = watchLyricLanguage(line);
    let generation = 0, lines = [], current = -1, previous, previousText, stopCover;
    const activeRow = ".xp5WpqjB3u9hFHWKn2aE";
    function show(text) {
      if (line.textContent !== text) line.textContent = text;
    }
    function nativeLine() {
      for (const root of mountedLyrics.keys()) {
        const source = root.querySelector(`${activeRow} .tUO1WBVA3vpkKoCsTCU_`);
        if (source) return source;
      }
    }
    function syncNative() {
      const source = nativeLine();
      const text = source?.textContent.trim() ?? "";
      if (source && source === previous && text === previousText) return;
      previous = null;
      show(text);
    }
    // Paused players don't emit progress. Follow only mounted lyric panels
    // until the timed response arrives, including panels opened after PiP.
    const nativeChanges = new MutationObserver(records => {
      if (records.some(r => r.type !== "attributes" || r.target.matches(activeRow) ||
          r.oldValue?.includes("xp5WpqjB3u9hFHWKn2aE"))) syncNative();
    });
    function observeNative() {
      nativeChanges.disconnect();
      for (const root of mountedLyrics.keys()) {
        nativeChanges.observe(root, { subtree: true, childList: true, characterData: true,
          attributeFilter: ["class"], attributeOldValue: true });
      }
      syncNative();
    }
    function stopNative() {
      if (syncMiniRoots === observeNative) syncMiniRoots = null;
      nativeChanges.disconnect();
      previous = null;
    }
    function sync(event) {
      const ms = typeof event?.data === "number" ? event.data : player.getProgress();
      if (ms >= (lines[current]?.time ?? -Infinity) && ms < (lines[current + 1]?.time ?? Infinity)) return;
      current = lines.findLastIndex(row => row.time <= ms);
      show(lines[current]?.text ?? "");
    }
    function clear() {
      ++generation;
      player.removeEventListener("onprogress", sync);
      player.removeEventListener("onplaypause", sync);
      player.removeEventListener("onprogress", ready);
      player.removeEventListener("onplaypause", ready);
      stopNative();
      stopCover?.();
      stopCover = null;
      line.remove();
      caption.remove();
      show("");
      lines = [];
      current = -1;
    }
    function currentItem() {
      return player.data?.item ?? Spicetify.Platform.PlayerAPI.getState()?.item;
    }
    function ready() {
      if (currentItem()?.uri) load();
    }
    async function load(event) {
      clear();
      if (!tall.matches) return;
      const id = generation;
      const item = currentItem();
      const track = item?.uri?.match(/^spotify:track:([a-zA-Z0-9]{22})$/)?.[1];
      const metadata = item?.metadata ?? {};
      caption.textContent = [
        metadata.artist_name || item?.artists?.map(a => a.name).join(", ") ||
          frame.querySelector('[data-testid="context-item-info-subtitles"]')?.textContent,
        metadata.title || item?.name || frame.querySelector('[data-testid="context-item-info-title"]')?.textContent,
      ].filter(Boolean).join(" - ");
      frame.append(line, caption);
      if (event?.type === "songchange") {
        previous = nativeLine();
        previousText = previous?.textContent.trim();
      }
      syncMiniRoots = observeNative;
      observeNative();
      if (!item?.uri) {
        player.addEventListener("onprogress", ready);
        player.addEventListener("onplaypause", ready);
        return;
      }
      if (!track) return;
      stopCover = watchMissingCover(art, item);
      if (!Spicetify.CosmosAsync?.get) return;
      const image = item.images?.[0]?.url || metadata.image_xlarge_url || metadata.image_url;
      const path = image ? `/image/${encodeURIComponent(image)}` : "";
      let lyrics;
      try {
        const url = `https://spclient.wg.spotify.com/color-lyrics/v2/track/${track}${path}`;
        const response = await Spicetify.CosmosAsync.get(`${url}?format=json&vocalRemoval=false`);
        lyrics = response?.lyrics ?? response?.body?.lyrics;
      } catch {
        // Offline or no timed lyrics: keep following Spotify's highlighted row.
        return;
      }
      if (id !== generation || item.uri !== currentItem()?.uri || !Array.isArray(lyrics?.lines) ||
          !["LINE_SYNCED", "SYLLABLE_SYNCED"].includes(lyrics.syncType)) return;
      for (const row of lyrics.lines) {
        const time = Number(row.startTimeMs);
        if (Number.isFinite(time) && time >= (lines.at(-1)?.time ?? 0)) lines.push({ time, text: row.words?.trim() ?? "" });
      }
      if (!lines.some(row => row.text)) return;
      stopNative();
      player.addEventListener("onprogress", sync);
      player.addEventListener("onplaypause", sync);
      show("");
      sync();
    }
    tall.addEventListener("change", load);
    player.addEventListener("songchange", load);
    load();
    return () => {
      tall.removeEventListener("change", load);
      player.removeEventListener("songchange", load);
      stopLanguage();
      clear();
    };
  }

  function watchPreview(shell, player) {
    function attach(preview) {
      function syncColor() {
        const color = preview.style.getPropertyValue("--lyrics-color-background");
        if (player.style.getPropertyValue("--preview-color") !== color) player.style.setProperty("--preview-color", color);
      }
      const colors = new MutationObserver(syncColor);
      colors.observe(preview, { attributeFilter: ["style"] });
      syncColor();
      return () => {
        colors.disconnect();
        player.style.removeProperty("--preview-color");
      };
    }
    return watchSlot(
      shell,
      ".Root__right-sidebar",
      (sidebar) =>
        watchSlot(sidebar, "[data-npv-root]", (panel) =>
          watchSlot(panel, '[data-testid="lyrics-npv-section"]', attach),
        ),
      true,
    );
  }

  function watchCaption(player) {
    const caption = document.createElement("span");
    caption.className = "glass-track-caption";
    caption.setAttribute("aria-hidden", "true");
    player.append(caption);
    const playback = Spicetify.Player;
    let stop;
    function render(artist, title) {
      const text = [artist, title].filter(Boolean).join(" - ");
      if (caption.textContent !== text) caption.textContent = text;
    }
    function sync(event) {
      stop?.();
      stop = null;
      // Player data arrives before Spotify replaces the hidden now-playing widget.
      const item = (event?.data ?? playback.data)?.item;
      const title = item?.metadata?.title || item?.name;
      const artist = item?.artists?.map(a => a.name).join(", ") || item?.metadata?.artist_name;
      render(artist, title);
      if (title && artist) return;
      stop = watchSlot(player, ".main-nowPlayingBar-left", (left) => {
        function update() {
          const name = left.querySelector('[data-testid="context-item-link"]')?.textContent.trim();
          if (title && title !== name) return;
          render(left.querySelector('[data-testid="now-playing-widget-v2-byline"]')?.textContent.trim(), name);
        }
        const observer = new MutationObserver(update);
        observer.observe(left, { childList: true, subtree: true, characterData: true });
        update();
        return () => {
          observer.disconnect();
          if (!title) caption.textContent = "";
        };
      });
    }
    playback.addEventListener("songchange", sync);
    sync();
    return () => {
      playback.removeEventListener("songchange", sync);
      stop?.();
      caption.remove();
    };
  }

  // Keep the native buttons mounted: shuffle menus, library state, tooltips
  // and unavailable actions stay under Spotify's control.
  function watchCompactActions(player) {
    const corner = document.createElement("div");
    corner.className = "glass-compact-corner";
    const leftCorner = corner.cloneNode();
    leftCorner.classList.add("glass-shuffle-corner");
    player.append(corner, leftCorner);
    function action(group, selector, name) {
      return watchSlot(player, group, (area) => watchSlot(area, selector, (button) => {
        button.dataset.glassAction = name;
        return () => button.removeAttribute("data-glass-action");
      }));
    }
    const shuffle = action(".player-controls__left",
      'button[data-testid="control-button-shuffle"], button[aria-disabled]:not([data-testid])', "shuffle");
    const lyrics = action(".main-nowPlayingBar-right", 'button[data-testid="lyrics-button"]', "lyrics");
    const mini = action(".main-nowPlayingBar-right", 'button[data-testid="pip-toggle-button"]', "mini");
    // Hide is also aria-checked, but only gains data-feedback-curated after saving.
    const save = action(".main-nowPlayingBar-left",
      `button[data-testid="add-button"], button.main-addButton-button,
       .main-nowPlayingWidget-actionButtonWrapper button[aria-checked]:not([role="switch"], [data-feedback-curated]),
       .main-nowPlayingWidget-actionButtonWrapper > ${recommendationAdd}`, "save");
    return () => {
      shuffle();
      lyrics();
      mini();
      save();
      corner.remove();
      leftCorner.remove();
    };
  }

  // Spotify can switch its own slider to vertical dragging in narrow windows.
  function watchCompactVolume(player) {
    return watchSlot(player, ".main-nowPlayingBar-right .volume-bar__slider-container input[type=range]", (source) => {
      const group = source.closest(".volume-bar");
      if (!group) return;
      const control = document.createElement("div");
      control.className = "glass-compact-volume";
      control.dir = "ltr";
      const range = document.createElement("input");
      range.type = "range";
      range.min = "0";
      range.max = "100";
      range.step = "1";
      range.setAttribute("aria-label", document.documentElement.lang.startsWith("zh") ? "音量" : "Volume");
      const label = document.createElement("span");
      label.setAttribute("aria-hidden", "true");
      control.append(range, label);

      function render() {
        const percent = `${range.value}%`;
        control.style.setProperty("--glass-volume", percent);
        range.setAttribute("aria-valuetext", percent);
        label.textContent = percent;
      }

      function sync() {
        // Read the unrounded value, not the native slider's keyboard step.
        const value = parseFloat(source.getAttribute("value"));
        const max = Number(source.max);
        const unavailable = group.querySelector('[data-testid="volume-bar-toggle-mute-button"]:is(:disabled, [aria-disabled=true])');
        const disabled = source.matches(":disabled, [aria-disabled=true]") || Boolean(unavailable) ||
          !Number.isFinite(max) || max <= 0 || !Number.isFinite(value) || value < 0 || value > max;
        control.hidden = range.disabled = disabled;
        if (disabled) {
          control.removeAttribute("data-dragging");
          return;
        }
        if (!control.hasAttribute("data-dragging")) {
          range.value = Math.round(100 * value / max);
          render();
        }
      }

      range.addEventListener("input", () => {
        render();
        Spicetify.Player.setVolume(range.valueAsNumber / 100);
      });
      range.addEventListener("pointerdown", (event) => {
        if (event.button !== 0) return;
        range.setPointerCapture(event.pointerId);
        control.setAttribute("data-dragging", "");
      });
      function release(event) {
        control.removeAttribute("data-dragging");
        if (event.type === "pointercancel") sync();
      }
      range.addEventListener("pointerup", release);
      range.addEventListener("pointercancel", release);
      range.addEventListener("lostpointercapture", release);
      const observer = new MutationObserver(sync);
      observer.observe(group, { subtree: true, childList: true, attributeFilter: ["value", "max", "disabled", "aria-disabled"] });
      sync();
      player.append(control);
      return () => {
        observer.disconnect();
        control.remove();
      };
    });
  }

  function setupPlayerMode(player, shell) {
    const key = "glassify:player-mode";
    const modes = ["fixed", "auto", "compact"];
    const zh = document.documentElement.lang.startsWith("zh");
    const labels = zh ? ["固定", "自动隐藏", "收缩"] : ["Fixed", "Auto-hide", "Compact"];
    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "glass-player-mode";

    const stopProgress = watchSlot(player, ".playback-bar", (bar) => attachTooltip(player, bar));
    let stopPreview, stopCaption, stopVolume, stopActions, nextMode;
    function syncPreview() {
      const enabled = player.dataset.playerMode === "compact" && !document.documentElement.hasAttribute("data-glass-monochrome");
      if (enabled === Boolean(stopPreview)) return;
      stopPreview?.();
      stopPreview = enabled ? watchPreview(shell, player) : null;
    }
    function setMode(mode) {
      if (mode === player.dataset.playerMode && nextMode) return;
      const index = modes.indexOf(mode);
      const nextIndex = (index + 1) % modes.length;
      nextMode = modes[nextIndex];
      const next = labels[nextIndex];
      player.dataset.playerMode = mode;
      syncPreview();
      stopCaption?.();
      stopCaption = mode === "compact" ? watchCaption(player) : null;
      stopActions?.();
      stopActions = mode === "compact" ? watchCompactActions(player) : null;
      stopVolume?.();
      stopVolume = mode === "compact" && typeof Spicetify.Player.setVolume === "function"
        ? watchCompactVolume(player) : null;
      toggle.title = zh
        ? `播放栏：${labels[index]}。点击切换到${next}`
        : `Player: ${labels[index]}. Switch to ${next}`;
      toggle.setAttribute("aria-label", toggle.title);
      syncScroll();
    }

    function syncScroll() {
      if (!document.hidden && player.dataset.playerMode === "auto") {
        document.addEventListener("scroll", onScroll, { capture: true, passive: true });
      } else {
        document.removeEventListener("scroll", onScroll, true);
        clearTimeout(timer);
        player.removeAttribute("data-glass-scrolling");
      }
    }
    let timer;
    function onScroll({ target }) {
      if (!target.closest?.(".Root__main-view, .Root__right-sidebar, .Root__nav-bar, .over-cinema-scroll"))
        return;
      if (!player.hasAttribute("data-glass-scrolling")) player.setAttribute("data-glass-scrolling", "");
      clearTimeout(timer);
      timer = setTimeout(() => player.removeAttribute("data-glass-scrolling"), 180);
    }
    const saved = localStorage.getItem(key);
    let preferred = modes.includes(saved)
      ? saved
      : localStorage.getItem("glassify:player-auto-hide") === "true"
        ? "auto"
        : "fixed";
    function syncLibrary() {
      setMode(shell.hasAttribute("data-library-open") ? "compact" : preferred);
    }
    const library = new MutationObserver(syncLibrary);
    library.observe(shell, { attributeFilter: ["data-library-open"] });
    const palette = new MutationObserver(syncPreview);
    palette.observe(document.documentElement, { attributeFilter: ["data-glass-monochrome"] });
    toggle.addEventListener("click", () => {
      preferred = nextMode;
      setMode(preferred);
      localStorage.setItem(key, preferred);
    });
    document.addEventListener("visibilitychange", syncScroll);
    syncLibrary();
    player.append(toggle);
    return () => {
      library.disconnect();
      palette.disconnect();
      stopCaption?.();
      stopActions?.();
      stopVolume?.();
      stopPreview?.();
      stopProgress();
      clearTimeout(timer);
      document.removeEventListener("scroll", onScroll, true);
      document.removeEventListener("visibilitychange", syncScroll);
      toggle.remove();
    };
  }

  function attachTooltip(container, progBar) {
    const tooltip = document.createElement("div");
    tooltip.className = "prog-tooltip";
    progBar.append(tooltip);

    const stopTiming = watchSlot(progBar, 'input[type="range"]', (range) => {
      let width = 0, duration = Number(range.max);
      function updateTiming() {
        const steps = Math.ceil((2000 * width * devicePixelRatio) / duration);
        const timing = steps > 0 && steps < 30 ? `steps(${Math.max(8, steps)})` : "linear";
        if (progBar.style.getPropertyValue("--progress-timing") !== timing) {
          progBar.style.setProperty("--progress-timing", timing);
        }
      }

      // The native range stores milliseconds. Its value property rounds to
      // podcast seek steps, so read the unrounded attribute instead.
      let last = Number(range.getAttribute("value"));
      let time = performance.now();
      let hovered = false, shownSecond, durationText;

      function updateTooltip() {
        tooltip.style.setProperty("--progress", duration > 0 ? `${(last * 100) / duration}%` : "0%");
        const second = Math.floor(last / 1000);
        if (second === shownSecond && durationText !== undefined) return;
        const { formatTime } = Spicetify.Player;
        durationText ??= formatTime(duration);
        shownSecond = second;
        tooltip.textContent = `${formatTime(last)} / ${durationText}`;
      }
      function syncHover() {
        hovered = !document.hidden && progBar.matches(":hover");
        if (hovered) updateTooltip();
      }
      progBar.addEventListener("pointerenter", syncHover);
      progBar.addEventListener("pointerleave", syncHover);
      document.addEventListener("visibilitychange", syncHover);
      syncHover();

      function onTrackChange() {
        progBar.toggleAttribute("data-glass-jump", true);
      }
      Spicetify.Player.addEventListener("songchange", onTrackChange);
      const changes = new MutationObserver((records) => {
        const max = records.some((record) => record.attributeName === "max") ? Number(range.max) : duration;
        const durationChanged = max !== duration;
        const value = Number(range.getAttribute("value"));
        if (!durationChanged && value === last) return;
        if (durationChanged) {
          duration = max;
          durationText = undefined;
          updateTiming();
        }
        const now = performance.now();
        // Allow normal playback up to 3x, but not a seek after a long pause.
        const limit = Math.min(3500, (now - time) * 3 + 500);
        const jump = durationChanged || value < last || value - last > limit;
        progBar.toggleAttribute("data-glass-jump", jump);
        last = value;
        time = now;
        if (hovered) updateTooltip();
      });
      const size = new ResizeObserver(([entry]) => {
        width = Math.round(entry.borderBoxSize[0].inlineSize);
        updateTiming();
      });
      size.observe(progBar, { box: "border-box" });
      changes.observe(range, { attributeFilter: ["max", "value"] });
      return () => {
        size.disconnect();
        changes.disconnect();
        progBar.removeEventListener("pointerenter", syncHover);
        progBar.removeEventListener("pointerleave", syncHover);
        document.removeEventListener("visibilitychange", syncHover);
        Spicetify.Player.removeEventListener("songchange", onTrackChange);
        progBar.removeAttribute("data-glass-jump");
      };
    });

    function syncVisibility() {
      container.toggleAttribute("data-glass-hidden", document.hidden);
    }
    document.addEventListener("visibilitychange", syncVisibility);
    syncVisibility();
    return () => {
      stopTiming();
      document.removeEventListener("visibilitychange", syncVisibility);
      tooltip.remove();
    };
  }

  const translations = createLyricTranslation();
  const dynamicRefresh = setupAppearance();
  start();
})();
