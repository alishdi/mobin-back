import 'dotenv/config';
import mongoose, { Schema, type Model } from 'mongoose';
const uri=process.env.MONGO_URI;
const ContentSchema=new Schema({type:String,title:String,slug:String,excerpt:String,body:String,image:String,link:String,steps:[{title:String,description:String,order:Number}],category:String,status:String,metaTitle:String,metaDescription:String,canonicalUrl:String,keywords:[String],views:Number,publishedAt:Date},{timestamps:true,collection:'sitecontents'});
const samples: Array<Record<string, any>> = [
  {
    "type": "article",
    "title": "راهنمای جامع خرید اقساطی خودرو در سال ۱۴۰۵",
    "slug": "وام-خودرو-1405",
    "category": "راهنمای خرید خودرو",
    "excerpt": "نکات مهم انتخاب خودرو، بررسی توان مالی و مقایسه شرایط اقساط پیش از امضای قرارداد.",
    "body": "خرید اقساطی خودرو زمانی انتخاب مناسبی است که مبلغ پیش‌پرداخت، تعداد اقساط و هزینه نهایی را در کنار درآمد ماهانه بررسی کنید.\n\n۱. بودجه واقعی خود را مشخص کنید.\n۲. مبلغ پیش‌پرداخت و اقساط را با چند سناریو مقایسه کنید.\n۳. تمام هزینه‌های جانبی و شرایط تحویل را در قرارداد بخوانید.\n۴. مدارک، ضمانت‌ها و جریمه دیرکرد را پیش از امضا بررسی کنید.\n\nدر نهایت، طرحی را انتخاب کنید که فشار مالی غیرمنطقی به خانواده وارد نکند.",
    "image": "",
    "status": "published",
    "metaTitle": "راهنمای جامع خرید اقساطی خودرو در سال ۱۴۰۵ | مبین خودرو",
    "metaDescription": "نکات مهم انتخاب خودرو، بررسی توان مالی و مقایسه شرایط اقساط پیش از امضای قرارداد."
  },
  {
    "type": "article",
    "title": "چطور خودروی مناسب نیاز خانواده را انتخاب کنیم؟",
    "slug": "safe-car-buying",
    "category": "توصیه های خرید خودرو",
    "excerpt": "از تعداد سرنشینان تا هزینه نگهداری؛ معیارهای مهم برای انتخاب خودرو.",
    "body": "برای انتخاب خودروی مناسب ابتدا نیاز اصلی خود را مشخص کنید: استفاده شهری، سفرهای خانوادگی یا مسیرهای طولانی. سپس فضای کابین، ایمنی، مصرف سوخت، خدمات پس از فروش و هزینه قطعات را مقایسه کنید.\n\nفقط به قیمت خرید توجه نکنید؛ هزینه بیمه، سرویس‌های دوره‌ای و افت قیمت نیز بخشی از هزینه مالکیت هستند.",
    "image": "",
    "status": "published",
    "metaTitle": "چطور خودروی مناسب نیاز خانواده را انتخاب کنیم؟ | مبین خودرو",
    "metaDescription": "از تعداد سرنشینان تا هزینه نگهداری؛ معیارهای مهم برای انتخاب خودرو."
  },
  {
    "type": "article",
    "title": "خودروهای هیبریدی و برقی؛ تفاوت‌ها و نکات خرید",
    "slug": "hybrid-electric-car-guide",
    "category": "مقالات تکنولوژی خودروها",
    "excerpt": "نگاهی ساده به تفاوت خودروهای هیبریدی، پلاگین‌هیبرید و تمام‌برقی.",
    "body": "خودروی هیبریدی از ترکیب موتور احتراقی و برقی استفاده می‌کند. مدل پلاگین‌هیبرید امکان شارژ باتری از منبع بیرونی را نیز دارد؛ اما خودروی تمام‌برقی تنها با موتور الکتریکی حرکت می‌کند.\n\nهنگام انتخاب، دسترسی به شارژر، پیمایش واقعی، گارانتی باتری و هزینه تعمیرات را بررسی کنید.",
    "image": "",
    "status": "published",
    "metaTitle": "خودروهای هیبریدی و برقی؛ تفاوت‌ها و نکات خرید | مبین خودرو",
    "metaDescription": "نگاهی ساده به تفاوت خودروهای هیبریدی، پلاگین‌هیبرید و تمام‌برقی."
  },
  {
    "type": "article",
    "title": "برنامه منظم نگهداری خودرو برای کاهش هزینه‌ها",
    "slug": "car-maintenance-checklist",
    "category": "مقالات نگهداری خودرو",
    "excerpt": "چک‌لیستی کاربردی برای سرویس‌های دوره‌ای و افزایش عمر خودرو.",
    "body": "بررسی منظم روغن موتور، مایع خنک‌کننده، فشار باد لاستیک، ترمزها، باتری و چراغ‌ها از خرابی‌های پرهزینه جلوگیری می‌کند.\n\nزمان تعویض روغن و فیلترها را مطابق دفترچه سازنده انجام دهید و هر نشانه غیرعادی مانند لرزش، صدای تازه یا روشن شدن چراغ هشدار را جدی بگیرید.",
    "image": "",
    "status": "published",
    "metaTitle": "برنامه منظم نگهداری خودرو برای کاهش هزینه‌ها | مبین خودرو",
    "metaDescription": "چک‌لیستی کاربردی برای سرویس‌های دوره‌ای و افزایش عمر خودرو."
  },
  {
    "type": "article",
    "title": "آشنایی با سیستم مولتی‌پلکس خودرو",
    "slug": "آشنایی-با-سیستم-مولتی-پلکس-خودرو",
    "category": "مقالات آموزشی فنی",
    "excerpt": "سیستم مولتی‌پلکس چگونه ارتباط میان واحدهای الکترونیکی خودرو را ساده می‌کند؟",
    "body": "در خودروهای جدید تعداد واحدهای الکترونیکی افزایش یافته است. شبکه مولتی‌پلکس با استفاده از مسیرهای ارتباطی مشترک، تبادل داده میان واحدهای کنترل را مدیریت می‌کند و می‌تواند وزن سیم‌کشی را کاهش دهد.\n\nعیب‌یابی این سامانه به دستگاه دیاگ و دانش فنی نیاز دارد؛ بنابراین تعمیر آن باید طبق دستورالعمل سازنده انجام شود.",
    "image": "",
    "status": "published",
    "metaTitle": "آشنایی با سیستم مولتی‌پلکس خودرو | مبین خودرو",
    "metaDescription": "سیستم مولتی‌پلکس چگونه ارتباط میان واحدهای الکترونیکی خودرو را ساده می‌کند؟"
  },
  {
    "type": "news",
    "title": "شرایط وام خرید خودرو؛ نکاتی که متقاضیان باید بدانند",
    "slug": "وام-خرید-خودرو",
    "category": "اخبار روز خودرو",
    "excerpt": "پیش از انتخاب تسهیلات خرید خودرو، نرخ سود، مدت بازپرداخت و هزینه نهایی را بررسی کنید.",
    "body": "متقاضیان خرید خودرو با تسهیلات باید علاوه بر مبلغ وام، نرخ سود مؤثر، کارمزدها، زمان‌بندی پرداخت و شرایط تسویه زودتر از موعد را بررسی کنند. جزئیات هر طرح ممکن است تغییر کند و ملاک نهایی، قرارداد و اطلاعیه رسمی ارائه‌دهنده خدمت است.",
    "image": "",
    "status": "published",
    "metaTitle": "شرایط وام خرید خودرو؛ نکاتی که متقاضیان باید بدانند | مبین خودرو",
    "metaDescription": "پیش از انتخاب تسهیلات خرید خودرو، نرخ سود، مدت بازپرداخت و هزینه نهایی را بررسی کنید."
  },
  {
    "type": "news",
    "title": "رنو کولیوس؛ نگاهی به امکانات و جایگاه این شاسی‌بلند",
    "slug": "خصوصیات-رنو-کولیوس-جدید",
    "category": "اخبار روز خودرو",
    "excerpt": "بررسی کلی طراحی، فضای کابین و امکانات رفاهی رنو کولیوس.",
    "body": "رنو کولیوس در کلاس شاسی‌بلندهای خانوادگی قرار می‌گیرد. فضای کابین، تجهیزات ایمنی، کیفیت سواری و هزینه نگهداری از معیارهایی هستند که خریداران در ارزیابی این خودرو در نظر می‌گیرند. مشخصات هر نسخه با توجه به سال ساخت و بازار عرضه متفاوت است.",
    "image": "",
    "status": "published",
    "metaTitle": "رنو کولیوس؛ نگاهی به امکانات و جایگاه این شاسی‌بلند | مبین خودرو",
    "metaDescription": "بررسی کلی طراحی، فضای کابین و امکانات رفاهی رنو کولیوس."
  },
  {
    "type": "news",
    "title": "میتسوبیشی و احتمال بازگشت نام لنسر به دنیای خودرو",
    "slug": "میتسوبیشی-لنسر-بازگشت",
    "category": "اخبار روز خودرو",
    "excerpt": "مروری بر جایگاه نام لنسر و انتظارات علاقه‌مندان از محصولات آینده میتسوبیشی.",
    "body": "نام لنسر برای بسیاری از علاقه‌مندان خودرو یادآور یک سدان شناخته‌شده و سابقه حضور در مسابقات اتومبیل‌رانی است. هرگونه خبر درباره بازگشت این نام باید با اطلاعیه رسمی شرکت سازنده سنجیده شود و تا زمان اعلام مشخصات قطعی، جزئیات فنی را نمی‌توان قطعی دانست.",
    "image": "",
    "status": "published",
    "metaTitle": "میتسوبیشی و احتمال بازگشت نام لنسر به دنیای خودرو | مبین خودرو",
    "metaDescription": "مروری بر جایگاه نام لنسر و انتظارات علاقه‌مندان از محصولات آینده میتسوبیشی."
  },
  {
    "type": "news",
    "title": "آئودی Q7؛ بررسی جایگاه یک شاسی‌بلند لوکس",
    "slug": "خودرو-آئودی-Q7-مدل-۲۰۲۰",
    "category": "اخبار روز خودرو",
    "excerpt": "نگاهی به طراحی، امکانات و ویژگی‌های کلی آئودی Q7.",
    "body": "آئودی Q7 در گروه شاسی‌بلندهای لوکس و خانوادگی قرار می‌گیرد. فضای سه‌ردیفه در برخی نسخه‌ها، فناوری‌های کمک‌راننده و کیفیت کابین از ویژگی‌های شاخص این خانواده هستند. تجهیزات و پیشرانه با توجه به تیپ و بازار متفاوت است.",
    "image": "",
    "status": "published",
    "metaTitle": "آئودی Q7؛ بررسی جایگاه یک شاسی‌بلند لوکس | مبین خودرو",
    "metaDescription": "نگاهی به طراحی، امکانات و ویژگی‌های کلی آئودی Q7."
  },
  {
    "type": "news",
    "title": "روند فروش جهانی تویوتا در بازارهای بین‌المللی",
    "slug": "بررسی-میزان-فروش-خودرو-تویوتا-در-بازارهای-جهانی",
    "category": "اخبار روز خودرو",
    "excerpt": "مروری بر عوامل اثرگذار بر فروش جهانی خودروسازان و جایگاه تویوتا.",
    "body": "فروش جهانی خودروسازان تحت تأثیر عرضه محصول، شرایط اقتصادی، زنجیره تأمین و تقاضای منطقه‌ای قرار دارد. برای مقایسه دقیق عملکرد برندها باید بازه زمانی، تعریف فروش و آمار رسمی هر بازار یکسان باشد.",
    "image": "",
    "status": "published",
    "metaTitle": "روند فروش جهانی تویوتا در بازارهای بین‌المللی | مبین خودرو",
    "metaDescription": "مروری بر عوامل اثرگذار بر فروش جهانی خودروسازان و جایگاه تویوتا."
  },
  {
    "type": "page",
    "title": "درباره مبین خودرو",
    "slug": "AboutUs",
    "category": "صفحات اصلی",
    "excerpt": "مبین خودرو همراه شما برای خرید خودرو با شرایط متنوع و تحویل فوری.",
    "body": "شرکت مبین خودرو با تمرکز بر ارائه راهکارهای خرید اقساطی خودرو، تلاش می‌کند مسیر انتخاب و تهیه خودرو را شفاف‌تر و ساده‌تر کند.\n\nهدف ما ارائه اطلاعات روشن درباره محصولات، شرایط فروش و مراحل خرید است تا مشتریان بتوانند با آگاهی تصمیم بگیرند.",
    "image": "",
    "status": "published",
    "metaTitle": "درباره مبین خودرو | مبین خودرو",
    "metaDescription": "مبین خودرو همراه شما برای خرید خودرو با شرایط متنوع و تحویل فوری."
  },
  {
    "type": "page",
    "title": "تماس با مبین خودرو",
    "slug": "Contact-Us",
    "category": "صفحات اصلی",
    "excerpt": "برای مشاوره خرید اقساطی خودرو با شعب مبین خودرو تماس بگیرید.",
    "body": "برای دریافت مشاوره خرید اقساطی خودرو، بررسی شرایط و هماهنگی مراجعه حضوری می‌توانید از طریق اطلاعات تماس شعب با کارشناسان مبین خودرو ارتباط بگیرید.\n\nشعبه قیطریه تهران: 021-781118\nشعبه پونک تهران: 021-48280\nشعبه استان البرز: 026-33113",
    "image": "",
    "status": "published",
    "metaTitle": "تماس با مبین خودرو | مبین خودرو",
    "metaDescription": "برای مشاوره خرید اقساطی خودرو با شعب مبین خودرو تماس بگیرید."
  },
  {
    "type": "page",
    "title": "شعبه مبین خودرو پونک",
    "slug": "mobin-khodro-pounak",
    "category": "شعب",
    "excerpt": "اطلاعات شعبه پونک مبین خودرو در تهران.",
    "body": "برای مراجعه حضوری به شعبه پونک، پیش از حرکت با کارشناسان تماس بگیرید و از ساعات کاری و شرایط دریافت مشاوره مطلع شوید.",
    "image": "",
    "status": "published",
    "metaTitle": "شعبه مبین خودرو پونک | مبین خودرو",
    "metaDescription": "اطلاعات شعبه پونک مبین خودرو در تهران."
  },
  {
    "type": "page",
    "title": "خرید اقساطی خودرو",
    "slug": "خرید-اقساطی-خودرو",
    "category": "خدمات",
    "excerpt": "شرایط و مراحل خرید اقساطی خودرو از مبین خودرو.",
    "body": "فرآیند خرید اقساطی با انتخاب خودرو و بررسی شرایط آغاز می‌شود. پس از دریافت مشاوره، مدارک و توان پرداخت بررسی شده و جزئیات قرارداد، پیش‌پرداخت، اقساط و زمان تحویل مشخص می‌شود.",
    "image": "",
    "status": "published",
    "metaTitle": "خرید اقساطی خودرو | مبین خودرو",
    "metaDescription": "شرایط و مراحل خرید اقساطی خودرو از مبین خودرو."
  },
  {
    "type": "page",
    "title": "لوکیشن شعبه قیطریه",
    "slug": "لوکیشن-شعبه-قیطریه",
    "category": "شعب",
    "excerpt": "نشانی و راهنمای مراجعه به شعبه قیطریه مبین خودرو.",
    "body": "تهران، ابتدای بلوار قیطریه، نبش خیابان تواضعی، پلاک ۱۵. برای اطمینان از ساعات حضور کارشناسان، پیش از مراجعه تماس بگیرید.",
    "image": "",
    "status": "published",
    "metaTitle": "لوکیشن شعبه قیطریه | مبین خودرو",
    "metaDescription": "نشانی و راهنمای مراجعه به شعبه قیطریه مبین خودرو."
  }
  ,
  {
    "type": "article",
    "title": "۵ نکته مهم برای بررسی خودرو پیش از خرید",
    "slug": "پنج-نکته-بررسی-خودرو-پیش-از-خرید",
    "category": "توصیه های خرید خودرو",
    "excerpt": "از بررسی بدنه و مدارک تا کارشناسی فنی؛ پیش از خرید خودرو این موارد را از قلم نیندازید.",
    "body": "پیش از خرید خودرو، ظاهر آن را به‌تنهایی ملاک تصمیم قرار ندهید. ابتدا مدارک مالکیت و سوابق سرویس را بررسی کنید. سپس بدنه، شاسی، رنگ‌شدگی و نشانه‌های تصادف را به کمک کارشناس ارزیابی کنید. در مرحله بعد، موتور، گیربکس، سیستم تعلیق، ترمزها و تجهیزات برقی باید بررسی شوند.\n\nدر نهایت خودرو را در شرایط رانندگی واقعی امتحان کنید و هزینه‌های بیمه، سرویس و قطعات مصرفی را نیز در بودجه خود لحاظ کنید.",
    "image": "",
    "status": "published",
    "metaTitle": "۵ نکته مهم برای بررسی خودرو پیش از خرید | مبین خودرو",
    "metaDescription": "چک‌لیست بررسی مدارک، بدنه و فنی خودرو پیش از خرید."
  },
  {
    "type": "article",
    "title": "سیستم ترمز خودرو چگونه کار می‌کند؟",
    "slug": "سیستم-ترمز-خودرو-چگونه-کار-میکند",
    "category": "مقالات آموزشی فنی",
    "excerpt": "با اجزای اصلی سیستم ترمز و نشانه‌هایی که نباید نادیده گرفته شوند آشنا شوید.",
    "body": "سیستم ترمز با تبدیل انرژی حرکتی خودرو به گرما، سرعت خودرو را کاهش می‌دهد. در ترمزهای دیسکی، لنت‌ها با فشردن دیسک موجب ایجاد اصطکاک می‌شوند. در کنار آن، روغن ترمز و اجزای هیدرولیکی نیروی واردشده از پدال را منتقل می‌کنند.\n\nصدای غیرعادی، لرزش پدال، کشیده‌شدن خودرو به یک سمت یا افزایش مسافت توقف از نشانه‌هایی هستند که بررسی تخصصی می‌طلبند.",
    "image": "",
    "status": "published",
    "metaTitle": "سیستم ترمز خودرو چگونه کار می‌کند؟ | مبین خودرو",
    "metaDescription": "آشنایی با عملکرد ترمز دیسکی، اجزای اصلی و علائم خرابی سیستم ترمز."
  },
  {
    "type": "article",
    "title": "روغن موتور مناسب خودرو را چگونه انتخاب کنیم؟",
    "slug": "انتخاب-روغن-موتور-مناسب-خودرو",
    "category": "مقالات نگهداری خودرو",
    "excerpt": "ویسکوزیته و استاندارد روغن موتور را مطابق دفترچه سازنده انتخاب کنید.",
    "body": "انتخاب روغن موتور باید بر اساس توصیه سازنده، شرایط آب‌وهوایی و نوع موتور انجام شود. گرانروی به‌تنهایی معیار کافی نیست و استانداردهای عملکردی درج‌شده روی بسته‌بندی نیز اهمیت دارند.\n\nاز ترکیب روغن‌های نامشخص یا تعویض خارج از برنامه خودداری کنید. زمان و نوع روغن مناسب را از دفترچه خودرو یا مرکز خدمات معتبر بررسی کنید.",
    "image": "",
    "status": "published",
    "metaTitle": "روغن موتور مناسب خودرو را چگونه انتخاب کنیم؟ | مبین خودرو",
    "metaDescription": "راهنمای انتخاب روغن موتور بر اساس توصیه سازنده و استانداردهای فنی."
  },
  {
    "type": "article",
    "title": "هنگام رانندگی در باران چه نکاتی را رعایت کنیم؟",
    "slug": "نکات-رانندگی-در-باران",
    "category": "مقالات مربوط به نحوه رانندگی",
    "excerpt": "کاهش سرعت، افزایش فاصله ایمن و توجه به وضعیت لاستیک‌ها در مسیر خیس ضروری است.",
    "body": "در مسیرهای بارانی، سطح اصطکاک لاستیک با جاده کاهش پیدا می‌کند. سرعت را متناسب با دید و وضعیت مسیر کم کنید و فاصله طولی بیشتری با خودروی جلویی نگه دارید.\n\nاز ترمز و فرمان ناگهانی پرهیز کنید، چراغ‌های مناسب را روشن نگه دارید و از عبور با سرعت از آب‌گرفتگی‌هایی که عمق آن‌ها مشخص نیست خودداری کنید.",
    "image": "",
    "status": "published",
    "metaTitle": "هنگام رانندگی در باران چه نکاتی را رعایت کنیم؟ | مبین خودرو",
    "metaDescription": "نکات ایمنی رانندگی در مسیر خیس و بارانی."
  },
  {
    "type": "article",
    "title": "گیربکس CVT چیست و چه تفاوتی با گیربکس اتوماتیک دارد؟",
    "slug": "گیربکس-cvt-چیست-و-چه-تفاوتی-دارد",
    "category": "مقالات تکنولوژی خودروها",
    "excerpt": "ساختار و ویژگی‌های گیربکس CVT را با گیربکس‌های دنده‌ای و اتوماتیک معمول مقایسه کنید.",
    "body": "گیربکس CVT به‌جای مجموعه‌ای از نسبت‌دنده‌های ثابت، نسبت انتقال را به‌صورت پیوسته تغییر می‌دهد. این ساختار می‌تواند دور موتور را در محدوده مناسب‌تری نگه دارد؛ بااین‌حال حس رانندگی و هزینه نگهداری آن با گیربکس‌های دیگر متفاوت است.\n\nبرای نگهداری صحیح، نوع روغن و بازه سرویس توصیه‌شده سازنده را رعایت کنید و از فشار غیرمتعارف به خودرو بپرهیزید.",
    "image": "",
    "status": "published",
    "metaTitle": "گیربکس CVT چیست و چه تفاوتی با گیربکس اتوماتیک دارد؟ | مبین خودرو",
    "metaDescription": "معرفی عملکرد گیربکس CVT و تفاوت آن با گیربکس‌های رایج."
  },
  {
    "type": "news",
    "title": "بررسی روند عرضه خودروهای وارداتی در بازار",
    "slug": "بررسی-روند-عرضه-خودروهای-وارداتی-در-بازار",
    "category": "اخبار روز خودرو",
    "excerpt": "عرضه خودروهای وارداتی به عواملی مانند ثبت سفارش، تخصیص ارز و روند ترخیص وابسته است.",
    "body": "بازار خودروهای وارداتی از مجموعه‌ای از عوامل اجرایی و اقتصادی تأثیر می‌گیرد. حجم عرضه، تنوع مدل‌ها، هزینه‌های واردات و زمان ترخیص می‌توانند بر قیمت و دسترسی خریداران اثر بگذارند.\n\nبرای اطلاع از وضعیت هر طرح فروش، اطلاعیه رسمی عرضه‌کننده و شرایط ثبت‌نام همان دوره را ملاک قرار دهید.",
    "image": "",
    "status": "published",
    "metaTitle": "بررسی روند عرضه خودروهای وارداتی در بازار | مبین خودرو",
    "metaDescription": "مروری بر عوامل مؤثر بر عرضه خودروهای وارداتی و دسترسی بازار."
  },
  {
    "type": "news",
    "title": "چرا خودروهای کم‌مصرف مورد توجه خریداران قرار گرفته‌اند؟",
    "slug": "افزایش-توجه-به-خودروهای-کم-مصرف",
    "category": "اخبار روز خودرو",
    "excerpt": "هزینه سوخت، فناوری پیشرانه و هزینه مالکیت از عوامل مؤثر بر انتخاب خودروهای کم‌مصرف هستند.",
    "body": "مصرف سوخت یکی از معیارهای مهم در ارزیابی هزینه مالکیت خودرو است. خریداران علاوه بر مصرف اعلام‌شده، شرایط واقعی رانندگی، ترافیک، نوع مسیر و هزینه سرویس را نیز در نظر می‌گیرند.\n\nمقایسه خودروها باید با توجه به کلاس بدنه، نوع پیشرانه و استاندارد آزمون مصرف انجام شود.",
    "image": "",
    "status": "published",
    "metaTitle": "چرا خودروهای کم‌مصرف مورد توجه خریداران قرار گرفته‌اند؟ | مبین خودرو",
    "metaDescription": "عوامل مؤثر بر انتخاب خودروهای کم‌مصرف در بازار."
  },
  {
    "type": "news",
    "title": "فناوری‌های کمک‌راننده چه نقشی در ایمنی خودرو دارند؟",
    "slug": "نقش-فناوری-های-کمک-راننده-در-ایمنی",
    "category": "اخبار روز خودرو",
    "excerpt": "سامانه‌هایی مانند هشدار خروج از خط و ترمز اضطراری می‌توانند به کاهش ریسک رانندگی کمک کنند.",
    "body": "فناوری‌های کمک‌راننده برای پشتیبانی از راننده طراحی شده‌اند. هشدار برخورد، ترمز اضطراری خودکار، پایش نقاط کور و دستیار حفظ مسیر از نمونه‌های رایج این سامانه‌ها هستند.\n\nعملکرد این تجهیزات به شرایط محیطی، کیفیت حسگرها و نسخه نرم‌افزاری خودرو وابسته است و جایگزین توجه و مسئولیت راننده نمی‌شود.",
    "image": "",
    "status": "published",
    "metaTitle": "فناوری‌های کمک‌راننده چه نقشی در ایمنی خودرو دارند؟ | مبین خودرو",
    "metaDescription": "آشنایی با سامانه‌های کمک‌راننده و نقش آن‌ها در ایمنی."
  },
  {
    "type": "news",
    "title": "بازار خودروهای برقی؛ زیرساخت شارژ چه اهمیتی دارد؟",
    "slug": "اهمیت-زیرساخت-شارژ-در-بازار-خودروهای-برقی",
    "category": "اخبار روز خودرو",
    "excerpt": "گسترش خودروهای برقی به دسترسی به شارژر، خدمات فنی و شبکه برق وابسته است.",
    "body": "در کنار قیمت و پیمایش خودروهای برقی، دسترسی به زیرساخت شارژ نقش مهمی در تجربه مالکیت دارد. محل زندگی، امکان شارژ خانگی، پراکندگی ایستگاه‌های عمومی و زمان شارژ از موارد مهم در تصمیم‌گیری هستند.\n\nخریدار باید پیش از انتخاب، نیاز روزانه و مسیرهای پرتردد خود را با ظرفیت باتری و شبکه شارژ موجود تطبیق دهد.",
    "image": "",
    "status": "published",
    "metaTitle": "بازار خودروهای برقی؛ زیرساخت شارژ چه اهمیتی دارد؟ | مبین خودرو",
    "metaDescription": "بررسی نقش زیرساخت شارژ در استفاده روزمره از خودروهای برقی."
  },
  {
    "type": "news",
    "title": "هزینه نگهداری خودرو؛ کدام موارد را باید در بودجه سالانه دید؟",
    "slug": "هزینه-نگهداری-خودرو-و-بودجه-سالانه",
    "category": "اخبار روز خودرو",
    "excerpt": "بیمه، سرویس‌های دوره‌ای، لاستیک و قطعات مصرفی بخشی از هزینه مالکیت خودرو هستند.",
    "body": "هزینه مالکیت خودرو تنها به قیمت خرید محدود نمی‌شود. بیمه، سرویس‌های دوره‌ای، تعویض قطعات مصرفی، سوخت، عوارض و هزینه‌های احتمالی تعمیر باید در برنامه مالی سالانه دیده شوند.\n\nبرای مقایسه دو خودرو، بهتر است هزینه‌های قابل پیش‌بینی را در یک بازه زمانی یکسان محاسبه کنید.",
    "image": "",
    "status": "published",
    "metaTitle": "هزینه نگهداری خودرو؛ کدام موارد را باید در بودجه سالانه دید؟ | مبین خودرو",
    "metaDescription": "مروری بر هزینه‌های اصلی نگهداری و مالکیت خودرو."
  }

];

// The homepage introduction is editable as a normal CMS page. Seed only when absent,
// so existing administrator edits are never overwritten by a later seed run.
samples.push({
  type: 'page', title: 'شرایط فروش اقساطی خودرو با تحویل فوری', slug: 'homepage-intro', category: 'صفحه اصلی',
  excerpt: 'بهترین شرایط فروش اقساطی خودرو با شرکت مبین خودرو',
  body: 'شرکت مبین خودرو به شماره ثبت ۵۳۷۶۷۱، با لطف و یاری خداوند متعال از سال ۱۳۸۸ فعالیت خود را آغاز کرده و از سال ۱۳۹۳ با سرمایه‌گذاری بیشتر، فعالیت خود را در زمینه کارگزاری فروش اقساطی خودرو و اخذ تسهیلات از بانک‌های مجاز گسترش داده است.\n\nیکی از مهم‌ترین تفاوت‌های مبین خودرو، فروش اقساطی خودرو با تحویل فوری است. در مبین خودرو فروش اقساطی با تحویل بلندمدت وجود ندارد و متقاضی قبل از تحویل خودرو نیازی به پرداخت وجه پیش‌پرداخت ندارد؛ پیش‌پرداخت همزمان با تحویل خودرو انجام می‌شود.\n\nبرای فروش اقساطی خودرو نیازی به معرفی ضامن یا مراجعه مستقیم به بانک ندارید و مراحل مربوط به دریافت تسهیلات از طریق بانک‌های مجاز توسط مبین خودرو انجام می‌شود. امکان انتخاب اقساط ۱۲، ۲۴، ۳۶، ۴۸، ۶۰ و تا ۷۲ ماهه وجود دارد و سود تسهیلات نیز براساس سود بانکی محاسبه می‌شود. سند خودرو از ابتدا به نام خریدار صادر شده و تا پایان تعهدات در رهن بانک قرار می‌گیرد.',
  image: '', status: 'published', metaTitle: 'فروش اقساطی خودرو | مبین خودرو',
  metaDescription: 'شرایط فروش اقساطی خودرو با تحویل فوری، بدون ضامن و اقساط تا ۷۲ ماه در مبین خودرو.'
});
samples.push({
  type: 'page', title: 'خرید اقساطی خودرو با تحویل فوری و اقساط تا ۷۲ ماهه', slug: 'homepage-seo-bottom', category: 'صفحه اصلی',
  excerpt: 'در مبین خودرو امکان انتخاب دوره‌های متنوع اقساط وجود دارد تا بتوانید شرایط را متناسب با بودجه خود مقایسه کنید.',
  body: 'در خرید اقساطی خودرو، با اقساط ۱۲، ۲۴، ۳۶، ۴۸، ۶۰ و ۷۲ ماهه با تحویل یک‌ساعته با شرایطی خاص که به‌ندرت می‌توان مشابه آن را در بازار ایران پیدا کرد. تمام مراحل خرید نیز بدون نیاز به مراجعه حضوری به بانک انجام می‌شود. در این طرح خرید اقساطی خودرو نیازی به معرفی ضامن نبوده و پیش‌پرداخت همزمان با تحویل خودرو انجام می‌شود.\n\nدر مبین خودرو امکان انتخاب دوره‌های متنوعی وجود دارد تا بتوانید شرایط را متناسب با بودجه خود مقایسه کنید. پیش از تصمیم نهایی، مبلغ پیش‌پرداخت، توان پرداخت اقساط و مدت بازپرداخت را کنار هم بررسی کنید.\n\nبرای انتخاب طرح مناسب، مبلغ کل بازپرداخت و جزئیات قرارداد را نیز در کنار مبلغ هر قسط در نظر بگیرید. شرایط هر خودرو و میزان پیش‌پرداخت با توجه به طرح فروش و ضوابط روز بررسی می‌شود.',
  image: '', link: '/content/خرید-اقساطی-خودرو',
  steps: [
    { title: 'انتخاب خودرو', description: 'قیمت و شرایط فروش خودروی موردنظر را بررسی کنید.', order: 1 },
    { title: 'بررسی بودجه', description: 'مبلغ اولیه و قسط ماهانه قابل پرداخت را مشخص کنید.', order: 2 },
    { title: 'انتخاب اقساط', description: 'مدت بازپرداخت و هزینه نهایی خرید را مقایسه کنید.', order: 3 },
  ],
  status: 'published', metaTitle: 'خرید اقساطی خودرو با تحویل فوری و اقساط تا ۷۲ ماه | مبین خودرو',
  metaDescription: 'شرایط خرید اقساطی خودرو با تحویل فوری، بدون ضامن و اقساط ۱۲ تا ۷۲ ماهه در مبین خودرو.'
});

async function main(): Promise<void> {
  if (!uri) {
    throw new Error('MONGO_URI is required');
  }

  await mongoose.connect(uri);

  // Reuse the registered model when running the seed more than once.
  // The explicit Model type avoids the incompatible union inferred from
  // mongoose.models.SiteContent || mongoose.model(...).
  const SiteContentModel: Model<any> =
    (mongoose.models.SiteContent as Model<any> | undefined) ??
    mongoose.model<any>('SiteContent', ContentSchema);

  for (const item of samples) {
    const now = new Date();
    // Use the native collection API for seeds: it bypasses Mongoose timestamp middleware,
    // preventing the updatedAt path conflict and keeping re-runs from overwriting CMS edits.
    await SiteContentModel.collection.updateOne(
      { type: item.type, slug: item.slug },
      { $setOnInsert: { ...item, publishedAt: item.status === 'published' ? now : null, views: 0, createdAt: now, updatedAt: now } },
      { upsert: true },
    );
  }

  // The standalone vehicle-loan service/page has been retired. Keep editorial
  // articles intact, but remove only the dedicated legacy service pages.
  await SiteContentModel.collection.deleteMany({
    type: 'page',
    slug: { $in: ['وام-خودرو', 'loan-calculator'] },
  });
  // Migrate only the untouched default homepage heading; preserve administrator edits.
  await SiteContentModel.collection.updateOne(
    { type: 'page', slug: 'homepage-intro', title: 'فروش اقساطی خودرو' },
    { $set: { title: 'شرایط فروش اقساطی خودرو با تحویل فوری', updatedAt: new Date() } },
  );
  // Backfill the homepage purchase-guide cards for databases that already had
  // the CMS page before structured steps were introduced.
  await SiteContentModel.collection.updateOne(
    { type: 'page', slug: 'homepage-seo-bottom', $or: [{ steps: { $exists: false } }, { steps: { $size: 0 } }] },
    { $set: { steps: [
      { title: 'انتخاب خودرو', description: 'قیمت و شرایط فروش خودروی موردنظر را بررسی کنید.', order: 1 },
      { title: 'بررسی بودجه', description: 'مبلغ اولیه و قسط ماهانه قابل پرداخت را مشخص کنید.', order: 2 },
      { title: 'انتخاب اقساط', description: 'مدت بازپرداخت و هزینه نهایی خرید را مقایسه کنید.', order: 3 },
    ], updatedAt: new Date() } },
  );
  await SiteContentModel.collection.updateOne(
    { type: 'page', slug: 'homepage-seo-bottom', $or: [{ link: { $exists: false } }, { link: '' }] },
    { $set: { link: '/content/خرید-اقساطی-خودرو', updatedAt: new Date() } },
  );


  // Expand only the untouched original Contact Us seed copy with the three full branch addresses.
  // A customized page body is never replaced by this migration.
  const contactIntroPrefix = 'برای دریافت مشاوره خرید اقساطی خودرو، بررسی شرایط و هماهنگی مراجعه حضوری می‌توانید از طریق اطلاعات تماس شعب با کارشناسان مبین خودرو ارتباط بگیرید.';
  const contactPageBody = `${contactIntroPrefix}

شعبه قیطریه تهران: تهران، ابتدای بلوار قیطریه (جنوب به شمال)، نبش خیابان تواضعی، پلاک ۱۵ — ۰۲۱-۷۸۱۱۸
شعبه پونک تهران: تهران، بزرگراه ستاری شمال، بلوار میرزابابایی، بعد از ایران زمین شمالی، پلاک ۱۶۸/۱ — ۰۲۱-۴۸۲۸۰
شعبه البرز: استان البرز، عظیمیه، بلوار ۴۵ متری کاج، پلاک ۱۹ — ۰۲۶-۳۳۱۱۳`;
  await SiteContentModel.collection.updateOne(
    { type: 'page', slug: 'Contact-Us', body: { $regex: '^' + contactIntroPrefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') } },
    { $set: { body: contactPageBody, updatedAt: new Date() } },
  );


  // نظرهای مشتریان صفحه اصلی؛ سه مورد نخست مطابق محتوای منتشرشده سایت مرجع هستند.
  // دو اسلاید رزرو به‌صورت غیرفعال درج شده‌اند تا پس از دریافت متن/تصویر واقعی از پنل تکمیل شوند.
  const TestimonialModel: Model<any> =
    (mongoose.models.HomeTestimonial as Model<any> | undefined) ??
    mongoose.model<any>(
      'HomeTestimonial',
      new Schema(
        {
          slug: { type: String, required: true, trim: true },
          name: String,
          location: String,
          quote: String,
          rating: Number,
          image: String,
          order: Number,
          isActive: Boolean,
          isDemo: Boolean,
        },
        { timestamps: true, collection: 'hometestimonials' },
      ),
    );

  const testimonials = [
    {
      slug: 'customer-review-1',
      name: 'دکتر محمدی',
      location: 'گنبد',
      quote: 'شرکت مبین خودرو طبق وعده‌ای که داد عمل کرد و این موضوع منو خیلی خوشحال کرد.',
      rating: 5,
      image: 'https://mobinkhodro.com/administrator/files/Services/Customer%20Reviews%20for%20Mobin%20Khodro%201.webp',
      order: 1,
      isActive: true,
      isDemo: false,
    },
    {
      slug: 'customer-review-2',
      name: 'دکتر نمازی',
      location: 'تهران',
      quote: 'مزیتی که شرکت مبین خودرو نسبت به دیگران داره دو مورد هست؛ یکی پیش‌پرداخت رو موقع تعویض پلاک پرداخت کردم و دیگری سند خودروی من در رهن شخص نیست بلکه در رهن بانکه و این خیالمو راحت می‌کنه.',
      rating: 5,
      image: 'https://mobinkhodro.com/administrator/files/Services/Customer%20Reviews%20for%20Mobin%20Khodro%202.webp',
      order: 2,
      isActive: true,
      isDemo: false,
    },
    {
      slug: 'customer-review-3',
      name: 'آقای حسینی',
      location: 'تهران',
      quote: 'مهم‌ترین دلیلی که من از مبین خودرو خرید کردم پیش‌پرداخت همزمان با تحویل خودرو بود که این موضوع باعث شد بدون هیچ‌گونه ریسکی اقدام به خرید خودروی مورد علاقه‌ام بکنم.',
      rating: 5,
      image: 'https://mobinkhodro.com/administrator/files/Services/Customer%20Reviews%20for%20Mobin%20Khodro%203.webp',
      order: 3,
      isActive: true,
      isDemo: false,
    },
    {
      slug: 'customer-review-4',
      name: 'نظر مشتری چهارم',
      location: '',
      quote: '',
      rating: 5,
      image: '',
      order: 4,
      isActive: false,
      isDemo: true,
    },
    {
      slug: 'customer-review-5',
      name: 'نظر مشتری پنجم',
      location: '',
      quote: '',
      rating: 5,
      image: '',
      order: 5,
      isActive: false,
      isDemo: true,
    },
  ];

  for (const item of testimonials) {
    const now = new Date();
    await TestimonialModel.collection.updateOne(
      { slug: item.slug },
      { $setOnInsert: { ...item, createdAt: now, updatedAt: now } },
      { upsert: true },
    );
  }

  // رسانه‌های صفحه اصلی؛ در پنل مدیریت قابل ویرایش، مرتب‌سازی و غیرفعال‌سازی هستند.
  const HomeMediaModel: Model<any> = (mongoose.models.HomeMedia as Model<any> | undefined) ?? mongoose.model<any>(
    'HomeMedia', new Schema({ slug: { type: String, required: true, unique: true }, name: String, logo: String, url: String, order: Number, isActive: Boolean }, { timestamps: true, collection: 'homemedia' }),
  );
  const homeMedia = [
    { slug: 'asr-iran', name: 'عصر ایران', logo: '/content/media/asr-iran.jpg', url: '', order: 1, isActive: true },
    { slug: 'ilna', name: 'ایلنا', logo: '/content/media/ilna.svg', url: '', order: 2, isActive: true },
    { slug: 'tabnak', name: 'تابناک', logo: '/content/media/tabnak.svg', url: '', order: 3, isActive: true },
  ];
  for (const item of homeMedia) {
    const now = new Date();
    // Backfill only the previous hard-coded default path. Never overwrite a
    // logo path that an administrator has customized in the CMS.
    if (item.slug === 'asr-iran') {
      await HomeMediaModel.collection.updateOne(
        { slug: item.slug, logo: '/content/media/asr-iran.svg' },
        { $set: { logo: item.logo, updatedAt: now } },
      );
    }
    await HomeMediaModel.collection.updateOne(
      { slug: item.slug },
      { $setOnInsert: { ...item, createdAt: now, updatedAt: now } },
      { upsert: true },
    );
  }

  // بنر اصلی و سکشن‌های زیر بنر؛ محتوای آن‌ها از API خوانده می‌شود و قابل ویرایش از پنل است.
  const HomeBannerModel: Model<any> = (mongoose.models.HomeBanner as Model<any> | undefined) ?? mongoose.model<any>(
    'HomeBanner', new Schema({ slug: { type: String, required: true, unique: true }, image: { type: String, default: '' }, desktopImage: { type: String, default: '' }, mobileImage: { type: String, default: '' }, alt: String, title: String, link: String, order: Number, isActive: Boolean }, { timestamps: true, collection: 'homebanners' }),
  );
  const bannerNow = new Date();
  const mobileBannerPath = '/uploads/homepage-main-banner-mobile.webp';
  const legacyDesktopBannerPath = '/mobin-home-hero.webp';
  await HomeBannerModel.collection.updateOne(
    { slug: 'homepage-main-banner' },
    { $setOnInsert: {
      slug: 'homepage-main-banner',
      // Keep the existing desktop asset for backward compatibility. The supplied
      // campaign artwork is the mobile variant and is included under /uploads.
      image: legacyDesktopBannerPath,
      desktopImage: legacyDesktopBannerPath,
      mobileImage: mobileBannerPath,
      alt: 'فروش اقساطی خودرو با تحویل فوری و اقساط تا ۷۲ ماه',
      title: 'فروش اقساطی خودرو با تحویل فوری',
      link: '/content/خرید-اقساطی-خودرو',
      order: 1,
      isActive: true,
      createdAt: bannerNow,
      updatedAt: bannerNow,
    } },
    { upsert: true },
  );
  // Backfill the new mobile asset for databases seeded before mobile/desktop
  // banner support. Do not overwrite an image selected later by an administrator.
  await HomeBannerModel.collection.updateOne(
    {
      slug: 'homepage-main-banner',
      $or: [
        { mobileImage: { $exists: false } },
        { mobileImage: null },
        { mobileImage: '' },
        { mobileImage: legacyDesktopBannerPath },
      ],
    },
    { $set: { mobileImage: mobileBannerPath, updatedAt: new Date() } },
  );
  // Ensure the old desktop slot is populated for clients that expect both URLs.
  // The legacy desktop artwork remains the fallback until a new desktop file is uploaded.
  await HomeBannerModel.collection.updateOne(
    {
      slug: 'homepage-main-banner',
      $or: [
        { desktopImage: { $exists: false } },
        { desktopImage: null },
        { desktopImage: '' },
      ],
    },
    { $set: { desktopImage: legacyDesktopBannerPath, image: legacyDesktopBannerPath, updatedAt: new Date() } },
  );

  const HomeFeatureModel: Model<any> = (mongoose.models.HomeFeature as Model<any> | undefined) ?? mongoose.model<any>(
    'HomeFeature', new Schema({ slug: { type: String, required: true, unique: true }, section: String, step: String, icon: String, subtitle: String, eyebrow: String, title: String, description: String, order: Number, isActive: Boolean }, { timestamps: true, collection: 'homefeatures' }),
  );
  const homeFeatures = [
    { slug: 'hero-delivery', section: 'hero', step: '01', icon: 'clock', subtitle: 'زمان شما ارزشمند است', eyebrow: 'تحویل یک‌ساعته', title: 'تحویل یک‌ساعته', description: 'فرآیند تحویل خودرو در کوتاه‌ترین زمان', order: 1, isActive: true },
    { slug: 'hero-installments', section: 'hero', step: '02', icon: 'calendar', subtitle: 'پرداخت بلندمدت', eyebrow: 'اقساط بلندمدت', title: 'اقساط تا ۷۲ ماه', description: 'شرایط متنوع پرداخت اقساط', order: 2, isActive: true },
    { slug: 'hero-guarantor', section: 'hero', step: '03', icon: 'shield', subtitle: 'فرآیند خرید آسان‌تر', eyebrow: 'بدون ضامن', title: 'بدون ضامن', description: 'فرآیند خرید آسان‌تر', order: 3, isActive: true },
    { slug: 'hero-payment', section: 'hero', step: '04', icon: 'wallet', subtitle: 'پرداخت در زمان دریافت خودرو', eyebrow: 'پیش‌پرداخت همزمان با تحویل', title: 'پیش‌پرداخت همزمان با تحویل', description: 'پرداخت در زمان دریافت خودرو', order: 4, isActive: true },
    { slug: 'hero-bank', section: 'hero', step: '05', icon: 'building', subtitle: 'مراحل ساده و سریع', eyebrow: 'بدون مراجعه به بانک', title: 'بدون مراجعه به بانک', description: 'مراحل ساده و سریع', order: 5, isActive: true },
    { slug: 'easy-72-months', section: 'easy', eyebrow: 'اقساط بلندمدت', title: 'اقساط ۷۲ ماهه', description: 'ماشین امروز، پرداخت تا ۶ سال بعد.', order: 1, isActive: true },
    { slug: 'easy-no-guarantor', section: 'easy', eyebrow: 'مالکیت خودرو', title: 'بدون ضامن', description: 'شرایط خرید آسان‌تر و شفاف‌تر.', order: 2, isActive: true },
    { slug: 'easy-one-hour', section: 'easy', eyebrow: 'تحویل فوری', title: 'تحویل یک‌ساعته', description: 'زمان شما ارزشمند است؛ مراحل تحویل سریع انجام می‌شود.', order: 3, isActive: true },
    { slug: 'easy-bank', section: 'easy', eyebrow: 'فرآیند ساده', title: 'بدون مراجعه به بانک', description: 'مراحل خرید را ساده و سریع پیگیری کنید.', order: 4, isActive: true },
  ];
  for (const feature of homeFeatures) {
    const now = new Date();
    await HomeFeatureModel.collection.updateOne({ slug: feature.slug }, { $setOnInsert: { ...feature, createdAt: now, updatedAt: now } }, { upsert: true });
  }

  const HomeBenefitModel: Model<any> = (mongoose.models.HomeBenefit as Model<any> | undefined) ?? mongoose.model<any>(
    'HomeBenefit', new Schema({ slug: { type: String, required: true, unique: true }, number: { type: Number, min: 1, max: 10 }, title: String, subtitle: String, description: String, order: Number, isActive: Boolean }, { timestamps: true, collection: 'homebenefits' }),
  );
  const benefits = [
    { slug: 'benefit-72-months', number: 1, title: 'اقساط ۷۲ ماهه', subtitle: 'اقساط بلندمدت', description: 'ماشین امروز، پرداخت تا ۶ سال بعد.', order: 1, isActive: true },
    { slug: 'benefit-one-hour-delivery', number: 2, title: 'تحویل یک‌ساعته', subtitle: 'تحویل فوری', description: 'انتخاب کن، یک ساعت بعد تحویل بگیر.', order: 2, isActive: true },
    { slug: 'benefit-payment-on-delivery', number: 3, title: 'پیش‌پرداخت همزمان با تحویل', subtitle: 'پرداخت مطمئن', description: 'اول خودرو، بعد پرداخت پیش‌پرداخت.', order: 3, isActive: true },
    { slug: 'benefit-no-guarantor', number: 4, title: 'بدون ضامن', subtitle: 'خرید راحت', description: 'برای خرید اقساطی نیازی به معرفی ضامن نیست.', order: 4, isActive: true },
    { slug: 'benefit-easy-purchase', number: 5, title: 'خرید آسان', subtitle: 'انتخاب ساده', description: 'راحت انتخاب کن، آسان صاحب خودرو شو.', order: 5, isActive: true },
    { slug: 'benefit-no-bank-visit', number: 6, title: 'بدون مراجعه به بانک', subtitle: 'صفر تا صد با مبین', description: 'مراحل دریافت تسهیلات از طریق مبین خودرو انجام می‌شود.', order: 6, isActive: true },
    { slug: 'benefit-min-bank-interest', number: 7, title: 'حداقل سود بانکی', subtitle: 'شرایط اقتصادی', description: 'اقساط بلندمدت با سود بانکی حداقلی.', order: 7, isActive: true },
    { slug: 'benefit-deed-bank-pledge', number: 8, title: 'سند به نام در رهن بانک', subtitle: 'مالکیت خودرو', description: 'سند به نام شما صادر می‌شود و طبق قرارداد در رهن بانک قرار می‌گیرد.', order: 8, isActive: true },
  ];
  for (const benefit of benefits) {
    const now = new Date();
    await HomeBenefitModel.collection.updateOne({ slug: benefit.slug }, { $setOnInsert: { ...benefit, createdAt: now, updatedAt: now } }, { upsert: true });
  }
  // Reorder only untouched original seed rows; never overwrite a manager-customized title.
  const legacyBenefitMoves = [
    { slug: 'benefit-payment-on-delivery', oldTitle: 'پیش‌پرداخت همزمان با تحویل', number: 3, order: 3 },
    { slug: 'benefit-no-guarantor', oldTitle: 'بدون ضامن', number: 4, order: 4 },
    { slug: 'benefit-no-bank-visit', oldTitle: 'بدون مراجعه به بانک', number: 6, order: 6 },
  ];
  for (const move of legacyBenefitMoves) {
    await HomeBenefitModel.collection.updateOne(
      { slug: move.slug, title: move.oldTitle },
      { $set: { number: move.number, order: move.order, updatedAt: new Date() } },
    );
  }

  const SeoSettingsModel: Model<any> = (mongoose.models.SeoSettings as Model<any> | undefined) ?? mongoose.model<any>(
    'SeoSettings', new Schema({
      key: { type: String, required: true, unique: true }, siteName: String, defaultTitle: String,
      defaultDescription: String, homeTitle: String, homeDescription: String, defaultOgImage: String,
      organizationName: String, organizationLogo: String, googleSiteVerification: String,
      defaultKeywords: [String], robotsIndex: Boolean, robotsFollow: Boolean,
    }, { timestamps: true, collection: 'seosettings' }),
  );
  const seoNow = new Date();
  await SeoSettingsModel.collection.updateOne({ key: 'site' }, { $setOnInsert: {
    key: 'site', siteName: 'مبین خودرو',
    defaultTitle: 'مبین خودرو | فروش اقساط خودروهای داخلی و وارداتی',
    defaultDescription: 'شرایط فروش اقساطی خودروهای داخلی و وارداتی در مبین خودرو؛ بررسی قیمت، پیش‌پرداخت و جدول اقساط.',
    homeTitle: 'فروش اقساطی خودروهای داخلی و وارداتی | مبین خودرو',
    homeDescription: 'فروش اقساطی خودرو با شرایط شفاف، بدون ضامن و اقساط منعطف؛ مشاهده برندها، خودروها و جدول اقساط مبین خودرو.',
    defaultOgImage: '/logo2.png', organizationName: 'مبین خودرو', organizationLogo: 'https://mobinkhodro.com/logo2.png',
    googleSiteVerification: '', defaultKeywords: [], robotsIndex: true, robotsFollow: true,
    createdAt: seoNow, updatedAt: seoNow,
  } }, { upsert: true });

  // Homepage FAQ is stored in the same independent ContentQuestion collection as article FAQs.
  const ContentQuestionModel: Model<any> = (mongoose.models.ContentQuestion as Model<any> | undefined) ?? mongoose.model<any>(
    'ContentQuestion', new Schema({ contentType: { type: String, required: true }, contentSlug: { type: String, required: true }, kind: { type: String, required: true }, question: { type: String, required: true }, answer: String, authorName: String, authorPhone: String, status: String, order: Number }, { timestamps: true, collection: 'contentquestions' }),
  );
  const homepageFaqs = [
    ['آیا در مبین خودرو قیمت خودرو بعد از تورم و افزایش قیمت تغییر می‌کند؟', 'خیر، مبالغ در قرارداد قطعی است. پس از نهایی شدن قرارداد، افزایش قیمت خودرو در بازار روی مبلغ اقساط شما تأثیری ندارد.'],
    ['پروسه خرید اقساطی خودرو چقدر زمان می‌برد؟', 'کل فرآیند خرید و تحویل خودرو می‌تواند کمتر از یک ساعت انجام شود.'],
    ['آیا خودروهای کارکرده هم امکان خرید اقساطی دارند؟', 'بله. امکان خرید اقساطی خودروی کارکرده هم براساس شرایط خودرو و تأیید پرونده وجود دارد.'],
    ['آیا می‌توان اقساط خودرو را زودتر از موعد تسویه کرد؟', 'بله. امکان تسویه زودتر از موعد وجود دارد و سود مربوط به ماه‌های آینده براساس شرایط تسویه محاسبه می‌شود.'],
    ['خرید اقساطی خودرو در مبین خودرو چگونه انجام می‌شود؟', 'ابتدا خودرو، مبلغ پیش‌پرداخت و مدت اقساط را انتخاب می‌کنید. بعد از بررسی و تأیید پرونده، قرارداد تنظیم شده و مراحل تحویل خودرو انجام می‌شود.'],
    ['برای خرید اقساطی خودرو ضامن لازم است؟', 'خیر. برای این طرح نیازی به معرفی ضامن نیست و پرونده براساس شرایط خود متقاضی بررسی می‌شود.'],
    ['اقساط خرید خودرو چند ماهه است و چند فقره چک نیاز دارد؟', 'امکان انتخاب اقساط ۱۲، ۲۴، ۳۶، ۴۸، ۶۰ و ۷۲ ماهه وجود دارد. برای کل فرآیند اقساط نیز فقط ۳ فقره چک دریافت می‌شود.'],
    ['فاصله زمانی پرداخت اقساط چگونه است؟', 'اقساط می‌تواند هر ۳ ماه یک‌بار پرداخت شود؛ یعنی سررسیدها به‌صورت دوره‌های ۹۰ روزه تنظیم می‌شوند.'],
    ['پیش‌پرداخت خودرو چه زمانی پرداخت می‌شود؟', 'پیش‌پرداخت اولیه همزمان با تحویل خودرو انجام می‌شود. مبلغ دقیق آن با توجه به قیمت خودرو، میزان تسهیلات و شرایط اقساط انتخابی مشخص خواهد شد.'],
    ['خودرو چه زمانی تحویل داده می‌شود؟', 'خودرو به‌صورت تحویل یک‌ساعته ارائه می‌شود؛ زمان دقیق با توجه به آماده بودن خودرو و تکمیل مراحل پرونده هماهنگ خواهد شد.'],
    ['سند خودرو در خرید اقساطی به نام چه کسی است؟', 'سند خودرو از ابتدا به نام خریدار صادر می‌شود و طبق شرایط قرارداد تا پایان تعهدات مالی در رهن بانک قرار می‌گیرد.'],
    ['برای خرید اقساطی خودرو باید به بانک مراجعه کنیم؟', 'خیر. مراحل تأمین مالی از طریق مبین خودرو انجام می‌شود و مشتری نیازی به مراجعه حضوری و مستقیم به بانک ندارد.'],
    ['اگر چند ماه اقساط خودرو را پرداخت نکنیم چه می‌شود؟', 'اگر پرداخت اقساط برای چند ماه عقب بیفتد، معمولاً به این معنی نیست که خودرو همان لحظه توقیف می‌شود و ابتدا موضوع براساس قرارداد از طرف بانک پیگیری خواهد شد. اما اگر عدم پرداخت برای مدت طولانی ادامه پیدا کند، بانک می‌تواند طبق مفاد قرارداد خودرو را توقیف و از طریق مزایده به فروش برساند. در این حالت، بانک طلب خود را از مبلغ فروش برمی‌دارد و مبلغ باقی‌مانده به خریدار پرداخت می‌شود. زمان دقیق این مراحل به قرارداد و بانک تأمین‌کننده تسهیلات بستگی دارد.'],
    ['آیا می‌توان پیش‌پرداخت بیشتری داد تا اقساط کمتر شود؟', 'بله. با افزایش پیش‌پرداخت، مبلغ تسهیلات موردنیاز کاهش می‌یابد و امکان کاهش مبلغ اقساط وجود دارد.'],
    ['اقساط ۷۲ ماهه برای چه کسانی مناسب است؟', 'برای افرادی که ترجیح می‌دهند هزینه خرید خودرو در مدت طولانی‌تری تقسیم شود، این دوره می‌تواند قابل بررسی باشد.'],
    ['برای خرید اقساطی خودرو چه مدارکی لازم است؟', 'مدارک موردنیاز شامل شناسنامه، کارت ملی، پرینت حساب بانکی، سخا و ثنا است. پس از تکمیل مدارک، پرونده بررسی شده و مراحل خرید ادامه پیدا می‌کند.'],
    ['چه خودروهایی را می‌توان اقساطی خرید؟', 'امکان خرید اقساطی انواع خودروهای داخلی، مونتاژی و وارداتی (صفر و کارکرده) وجود دارد. انتخاب نهایی براساس موجودی روز، قیمت خودرو و شرایط مالی خریدار انجام می‌شود.'],
    ['حداقل پیش‌پرداخت برای خرید اقساطی خودرو چقدر است؟', 'عدد ثابتی برای همه خودروها وجود ندارد. میزان پیش‌پرداخت به قیمت خودرو، مبلغ تسهیلات و مدت بازپرداخت بستگی دارد و برای هر خودرو جداگانه مشخص می‌شود.'],
  ];
  for (let index = 0; index < homepageFaqs.length; index++) {
    const [question, answer] = homepageFaqs[index];
    const now = new Date();
    await ContentQuestionModel.collection.updateOne(
      { contentType: 'article', contentSlug: 'homepage', kind: 'faq', order: index + 1 },
      { $setOnInsert: { contentType: 'article', contentSlug: 'homepage', kind: 'faq', question, answer, authorName: '', authorPhone: '', status: 'published', order: index + 1, createdAt: now, updatedAt: now } },
      { upsert: true },
    );
  }

  const BranchModel: Model<any> = (mongoose.models.Branch as Model<any> | undefined) ?? mongoose.model<any>(
    'Branch',
    new Schema({
      slug: { type: String, required: true, unique: true }, name: { type: String, required: true },
      city: { type: String, default: 'تهران' }, province: { type: String, default: '' },
      address: { type: String, required: true }, phone: { type: String, required: true },
      secondaryPhone: { type: String, default: '' },
      mapUrl: { type: String, default: '' }, latitude: { type: Number, default: null },
      longitude: { type: Number, default: null }, workingHours: { type: String, default: '' },
      description: { type: String, default: '' }, order: { type: Number, default: 0 }, isActive: { type: Boolean, default: true },
    }, { timestamps: true, collection: 'branches' }),
  );
  const defaultBranches = [
    {
      slug: 'qeytariyeh',
      name: 'شعبه قیطریه',
      city: 'تهران',
      province: 'تهران',
      address: 'تهران، ابتدای بلوار قیطریه (جنوب به شمال)، نبش خیابان تواضعی، پلاک ۱۵',
      phone: '021-78118',
      mapUrl: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('تهران، ابتدای بلوار قیطریه، نبش خیابان تواضعی، پلاک ۱۵'),
      description: 'شعبه قیطریه مبین خودرو در تهران؛ برای دریافت مشاوره خرید اقساطی و هماهنگی مراجعه حضوری با شعبه تماس بگیرید.',
      order: 1,
      isActive: true,
    },
    {
      slug: 'pounak',
      name: 'شعبه پونک',
      city: 'تهران',
      province: 'تهران',
      address: 'تهران، بزرگراه ستاری شمال، بلوار میرزابابایی، بعد از ایران زمین شمالی، پلاک ۱۶۸/۱',
      phone: '021-48280',
      mapUrl: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('تهران، بزرگراه ستاری شمال، بلوار میرزابابایی، پلاک ۱۶۸/۱'),
      description: 'شعبه پونک مبین خودرو در تهران؛ برای دریافت مشاوره خرید اقساطی و هماهنگی مراجعه حضوری با شعبه تماس بگیرید.',
      order: 2,
      isActive: true,
    },
    {
      slug: 'alborz',
      name: 'شعبه البرز',
      city: 'کرج',
      province: 'البرز',
      address: 'استان البرز، عظیمیه، بلوار ۴۵ متری کاج، پلاک ۱۹',
      phone: '026-33113',
      mapUrl: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('کرج، عظیمیه، بلوار ۴۵ متری کاج، پلاک ۱۹'),
      description: 'شعبه البرز مبین خودرو در عظیمیه کرج؛ برای دریافت مشاوره خرید اقساطی و هماهنگی مراجعه حضوری با شعبه تماس بگیرید.',
      order: 3,
      isActive: true,
    },
  ];
  for (const branch of defaultBranches) {
    const now = new Date();
    await BranchModel.collection.updateOne(
      { slug: branch.slug },
      {
        $setOnInsert: {
          ...branch,
          secondaryPhone: '',
          latitude: null,
          longitude: null,
          workingHours: '',
          createdAt: now,
          updatedAt: now,
        },
      },
      { upsert: true },
    );

    // Branch maps are rendered as live map/navigation links, not static images.
    // Remove the obsolete mapImage property from existing branch records.
    await BranchModel.collection.updateOne(
      { slug: branch.slug, mapImage: { $exists: true } },
      { $unset: { mapImage: '' }, $set: { updatedAt: new Date() } },
    );
    // Add the navigation URL only when it is empty; preserve admin-edited values.
    await BranchModel.collection.updateOne(
      {
        slug: branch.slug,
        $or: [
          { mapUrl: { $exists: false } },
          { mapUrl: null },
          { mapUrl: '' },
        ],
      },
      { $set: { mapUrl: branch.mapUrl, updatedAt: new Date() } },
    );
    await BranchModel.collection.updateOne(
      {
        slug: branch.slug,
        $or: [
          { description: { $exists: false } },
          { description: null },
          { description: '' },
        ],
      },
      { $set: { description: branch.description, updatedAt: new Date() } },
    );
  }
  // Correct the city label on the old seed row without changing an admin-edited address.
  await BranchModel.collection.updateOne(
    { slug: 'alborz', city: 'عظیمیه' },
    { $set: { city: 'کرج', updatedAt: new Date() } },
  );

  console.log(
    `Seeded ${samples.filter((x) => x.type === 'article').length} articles, ` +
      `${samples.filter((x) => x.type === 'news').length} news, ` +
      `${testimonials.filter((x) => x.isActive).length} active testimonials (5 prepared) and ` +
      `${samples.filter((x) => x.type === 'page').length} pages, homepage banner, ${homeFeatures.length} features, ${benefits.length} benefits and ${defaultBranches.length} branches.`,
  );

  await mongoose.disconnect();
}

main().catch(async (error: unknown) => {
  console.error(error);
  try {
    await mongoose.disconnect();
  } finally {
    process.exitCode = 1;
  }
});
