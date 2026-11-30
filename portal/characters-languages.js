'use strict';

const villagerLanguages = [
  [
    ['Nico','নিকো','निको'],
    ['You show care by making things. Like Nico baking bread, your small acts can brighten someone’s day.','আপনি কিছু তৈরি করে যত্ন দেখান। নিকোর রুটির মতো, আপনার ছোট কাজও কারও দিন সুন্দর করে।','तपाईं काम गरेर माया देखाउनुहुन्छ। निकोले रोटी पकाएझैँ तपाईंको सानो कामले कसैको दिन उज्यालो बनाउँछ।'],
    [
      ['Choose one little thing to look forward to today.','আজ অপেক্ষা করার মতো একটি ছোট আনন্দ বেছে নিন।','आज पर्खन लायक एउटा सानो खुसी छान्नुहोस्।','Fresh bread','তাজা রুটি','ताजा रोटी'],
      ['Share a little something with a friend and see where the conversation goes.','বন্ধুর সঙ্গে কিছু ভাগ করে নিন, কথা জমে উঠতে পারে।','साथीसँग केही बाँड्नुहोस्, कुराकानी रमाइलो हुन सक्छ।','A snack','হালকা খাবার','खाजा'],
      ['Something you’ve prepared with care may start to take shape.','যত্ন করে প্রস্তুত করা কিছু আজ রূপ নিতে পারে।','ध्यान दिएर तयार पारेको कामले आकार लिन सक्छ।','A wooden tray','কাঠের ট্রে','काठको ट्रे']
    ]
  ],
  [
    ['Mimi','মিমি','मिमी'],
    ['You follow your curiosity. Like Mimi, your enthusiasm makes others want to try something new.','আপনি কৌতূহলের টানে এগোন। মিমির মতো, আপনার উৎসাহ অন্যদেরও নতুন কিছু করতে অনুপ্রাণিত করে।','तपाईं जिज्ञासालाई पछ्याउनुहुन्छ। मिमीजस्तै तपाईंको उत्साहले अरूलाई पनि नयाँ कुरा गर्न प्रेरित गर्छ।'],
    [
      ['Take a peek down a path you’ve been curious about.','যে পথটি নিয়ে কৌতূহল ছিল, আজ একটু দেখে আসুন।','चासो लागेको बाटो आज एकपटक हेर्नुहोस्।','Comfy shoes','আরামদায়ক জুতা','आरामदायी जुत्ता'],
      ['Try a small version of something that sounds fun.','মজার মনে হয় এমন কিছু ছোট করে শুরু করুন।','रमाइलो लाग्ने कुरा सानोबाट सुरु गर्नुहोस्।','A bright handkerchief','রঙিন রুমাল','रङ्गीन रुमाल'],
      ['Jot down an idea before it slips away.','ভাবনাটি ভুলে যাওয়ার আগে লিখে ফেলুন।','विचार बिर्सनुअघि टिप्नुहोस्।','A pocket notebook','ছোট নোটবই','सानो नोटबुक']
    ]
  ],
  [
    ['Luke','লুক','लुक'],
    ['You make a plan and see it through. Like Luke at the clock tower, you help others find their footing when things are unclear.','আপনি পরিকল্পনা করে কাজ এগিয়ে নেন। ঘড়ির টাওয়ারের লুকের মতো, অনিশ্চয়তায় অন্যদের পথ দেখান।','तपाईं योजना बनाएर अघि बढ्नुहुन्छ। घडीघरका लुकझैँ अन्योलमा अरूलाई बाटो देखाउनुहुन्छ।'],
    [
      ['Try finishing one thing you’ve been putting off.','ফেলে রাখা একটি কাজ শেষ করার চেষ্টা করুন।','पछि सारेको एउटा काम सक्ने प्रयास गर्नुहोस्।','A watch','হাতঘড়ি','नाडीघडी'],
      ['Leave a little breathing room between plans.','কাজের ফাঁকে একটু অবকাশ রাখুন।','कार्यक्रमहरू बीच केही समय खाली राख्नुहोस्।','A calendar','ক্যালেন্ডার','पात्रो'],
      ['If you’re unsure, start with the easiest step.','দ্বিধা হলে সবচেয়ে সহজ ধাপ দিয়ে শুরু করুন।','अलमल भए सबैभन्दा सजिलो चरणबाट सुरु गर्नुहोस्।','A pencil','পেন্সিল','सिसाकलम']
    ]
  ],
  [
    ['Lily','লিলি','लिली'],
    ['You nurture what you love and listen closely. Like Lily in the library and garden, you notice details others might miss.','আপনি পছন্দের জিনিস যত্নে রাখেন ও মন দিয়ে শোনেন। লিলির মতো ছোট পরিবর্তনও আপনার চোখে পড়ে।','तपाईं मन पर्ने कुरालाई जतन गर्नुहुन्छ र ध्यान दिएर सुन्नुहुन्छ। लिलीझैँ साना परिवर्तन पनि देख्नुहुन्छ।'],
    [
      ['Open a book you wouldn’t normally pick.','সাধারণত বেছে নেন না, এমন একটি বই খুলুন।','सधैँ नछान्ने किसिमको किताब खोल्नुहोस्।','A bookmark','বুকমার্ক','पुस्तक चिनो'],
      ['Make a little time for something you love.','পছন্দের কিছুর জন্য একটু সময় রাখুন।','मन पर्ने कुराका लागि अलिकति समय निकाल्नुहोस्।','A flower','একটি ফুল','एउटा फूल'],
      ['Pass on a line you enjoyed to someone else.','ভালো লেগেছে এমন একটি কথা কারও সঙ্গে ভাগ করুন।','मन परेको वाक्य कसैसँग बाँड्नुहोस्।','Writing paper','চিঠির কাগজ','चिठी लेख्ने कागज']
    ]
  ],
  [
    ['Jiiji','জিইজি','जीजी'],
    ['You give people room to talk. Like the village elder Jiiji, you share experience gently and let people go at their own pace.','আপনি মানুষকে কথা বলার সময় দেন। গ্রামের প্রবীণ জিইজির মতো, অভিজ্ঞতা ভাগ করেন এবং অন্যের গতিকে সম্মান করেন।','तपाईं अरूलाई बोल्ने समय दिनुहुन्छ। गाउँका ज्येष्ठ जीजीझैँ अनुभव बाँड्नुहुन्छ र अरूको गतिलाई सम्मान गर्नुहुन्छ।'],
    [
      ['Slow down and do one familiar thing with care.','ধীরে, যত্ন নিয়ে পরিচিত একটি কাজ করুন।','हतार नगरी चिनेको एउटा काम ध्यान दिएर गर्नुहोस्।','Warm tea','গরম চা','तातो चिया'],
      ['Send a short note to someone you haven’t spoken to in a while.','অনেক দিন কথা হয়নি এমন কাউকে ছোট্ট বার্তা পাঠান।','धेरै समय नबोलेको मान्छेलाई छोटो सन्देश पठाउनुहोस्।','An old photo','পুরোনো ছবি','पुरानो तस्बिर'],
      ['Before bed, remember one thing that went well.','ঘুমানোর আগে একটি ভালো ঘটনা মনে করুন।','सुत्नुअघि राम्रो भएको एउटा कुरा सम्झनुहोस्।','A favorite teacup','প্রিয় চায়ের কাপ','मन पर्ने चियाको कप']
    ]
  ],
  [
    ['Esper','এস্পার','एस्पर'],
    ['You bring people together. Like Esper welcoming visitors to Brick Village, you help newcomers feel at home.','আপনি মানুষকে একত্র করেন। ইটের গ্রামে এস্পারের মতো নতুনদের আপন করে নেন।','तपाईं मानिसहरूलाई जोड्नुहुन्छ। इँटाको गाउँमा एस्परले झैँ नयाँ आउनेलाई आफ्नोपन दिनुहुन्छ।'],
    [
      ['Reach out to someone you haven’t talked to in a while.','অনেক দিন কথা হয়নি এমন কারও সঙ্গে যোগাযোগ করুন।','धेरै समय कुरा नभएको मान्छेसँग सम्पर्क गर्नुहोस्।','A picture book','ছবির বই','चित्रकथा'],
      ['Say hello to someone new. A few words may put them at ease.','নতুন কাউকে অভিবাদন জানান। কয়েকটি কথায় তিনি স্বস্তি পেতে পারেন।','नयाँ मान्छेलाई नमस्कार गर्नुहोस्। केही शब्दले उहाँलाई सहज बनाउन सक्छ।','A postcard','পোস্টকার্ড','पोस्टकार्ड'],
      ['Invite someone for a short walk and see what comes up.','কাউকে একটু হাঁটতে ডাকুন, কথা জমে উঠতে পারে।','कसैलाई छोटो हिँडाइमा बोलाउनुहोस्, कुरा खुल्न सक्छ।','A small map','ছোট মানচিত্র','सानो नक्सा']
    ]
  ],
  [
    ['Hal','হাল','हाल'],
    ['You notice when something feels off and know when to pause. Like Hal in the forest, you find a path that feels safe to take.','কিছু অস্বাভাবিক মনে হলে আপনি থেমে ভাবেন। বনের হালের মতো নিরাপদ পথ খুঁজে নেন।','केही नमिलेको लाग्दा तपाईं रोकिन र सोच्न सक्नुहुन्छ। वनका हालझैँ सुरक्षित बाटो फेला पार्नुहुन्छ।'],
    [
      ['If something feels wrong, pause. Another way may open up.','কিছু ঠিক মনে না হলে থামুন। অন্য পথ পাওয়া যেতে পারে।','केही ठीक लागेन भने रोकिनुहोस्। अर्को बाटो खुल्न सक्छ।','A jacket','জ্যাকেট','ज्याकेट'],
      ['Listen for an outdoor sound you usually miss when you’re in a hurry.','তাড়াহুড়োয় শোনা হয় না, বাইরের এমন একটি শব্দ খেয়াল করুন।','हतारमा नसुनिने बाहिरको आवाज ध्यान दिएर सुन्नुहोस्।','An acorn','ওক গাছের ফল','ओकको फल'],
      ['Make today’s plans easier on yourself and enjoy the extra room.','আজকের পরিকল্পনা সহজ করে অবকাশটুকু উপভোগ করুন।','आजको योजना सहज बनाउनुहोस् र फुर्सदको आनन्द लिनुहोस्।','A water bottle','পানির বোতল','पानीको बोतल']
    ]
  ],
  [
    ['Arika','আরিকা','आरिका'],
    ['You pick up small clues and find another way to see things. Like Arika at the clock tower, you can help others see a new possibility.','ছোট ইঙ্গিত থেকে আপনি নতুন দৃষ্টিভঙ্গি খুঁজে পান। ঘড়ির টাওয়ারের আরিকার মতো অন্যদের নতুন সম্ভাবনা দেখান।','साना सङ्केतबाट तपाईं नयाँ दृष्टिकोण भेट्नुहुन्छ। घडीघरकी आरिकाझैँ अरूलाई नयाँ सम्भावना देखाउनुहुन्छ।'],
    [
      ['Familiar words may sound different today. Write down any that stay with you.','পরিচিত কথা আজ অন্য রকম লাগতে পারে। মনে থাকলে লিখে রাখুন।','चिनेका शब्द आज फरक लाग्न सक्छन्। मनमा बसे टिप्नुहोस्।','A small bell','ছোট ঘণ্টা','सानो घण्टी'],
      ['If things turn out differently, take another look around.','ঘটনা প্রত্যাশামতো না হলে চারপাশ আরেকবার দেখুন।','सोचेभन्दा फरक भए वरिपरि फेरि हेर्नुहोस्।','A planner','পরিকল্পনার খাতা','योजना पुस्तिका'],
      ['Share what you noticed. It might be a clue someone needs.','যা খেয়াল করেছেন বলুন। সেটি কারও দরকারি সূত্র হতে পারে।','देखेको कुरा भन्नुहोस्। त्यो कसैले खोजेको सङ्केत हुन सक्छ।','Colored pencils','রঙিন পেন্সিল','रङ्गीन सिसाकलम']
    ]
  ],
  [
    ['Nour','নূর','नूर'],
    ['You like to dig deeper and connect the dots. Like Nour in the library, you often find surprising answers by taking your time.','আপনি গভীরে গিয়ে সূত্র মিলিয়ে দেখতে ভালোবাসেন। গ্রন্থাগারের নূরের মতো ধৈর্য ধরে অপ্রত্যাশিত উত্তর খুঁজে পান।','तपाईं गहिराइमा गएर सूत्र जोड्न रुचाउनुहुन्छ। पुस्तकालयका नूरझैँ धैर्य गरेर अनपेक्षित उत्तर भेट्नुहुन्छ।'],
    [
      ['Start your search on a different shelf. A surprising book may turn up.','অন্য তাক থেকে খোঁজা শুরু করুন। চমৎকার কোনো বই পেয়ে যেতে পারেন।','अर्को दराजबाट खोजी सुरु गर्नुहोस्। अनपेक्षित किताब भेटिन सक्छ।','An old book','পুরোনো বই','पुरानो किताब'],
      ['Return later to something that didn’t make sense the first time.','প্রথমবার বুঝতে পারেননি এমন কিছু পরে আবার পড়ুন।','पहिलो पटक नबुझेको कुरा पछि फेरि पढ्नुहोस्।','A reading lamp','পড়ার বাতি','पढ्ने बत्ती'],
      ['Find a quiet spot and give one small question your attention.','শান্ত জায়গায় বসে ছোট একটি প্রশ্ন নিয়ে ভাবুন।','शान्त ठाउँमा बसेर एउटा सानो प्रश्नमा ध्यान दिनुहोस्।','A notebook','নোটবই','नोटबुक']
    ]
  ],
  [
    ['Mock','মক','मक'],
    ['You take the first step and value having company. Like Mock in the forest, you find ways to enjoy the day together by listening to others.','আপনি প্রথম পদক্ষেপ নেন এবং সঙ্গকে মূল্য দেন। বনের মকের মতো অন্যের কথা শুনে একসঙ্গে আনন্দের উপায় খুঁজে নেন।','तपाईं पहिलो पाइला चाल्नुहुन्छ र साथलाई महत्त्व दिनुहुन्छ। वनका मकझैँ अरूको कुरा सुनेर सँगै रमाउने उपाय खोज्नुहुन्छ।'],
    [
      ['Ask the person joining you which route they’d like to take.','সঙ্গীকে জিজ্ঞেস করুন তিনি কোন পথে যেতে চান।','साथीलाई कुन बाटो जान मन छ भनेर सोध्नुहोस्।','Familiar shoes','পরিচিত জুতা','बानी परेको जुत्ता'],
      ['For something you’ve been looking forward to, follow your companion’s pace.','যে কাজটির অপেক্ষায় ছিলেন, সেখানে সঙ্গীর গতির সঙ্গে তাল মেলান।','पर्खिरहेको काममा साथीको गतिसँग ताल मिलाउनुहोस्।','A shoulder bag','কাঁধের ব্যাগ','काँधे झोला'],
      ['If plans change, find one enjoyable thing to do where you are.','পরিকল্পনা বদলালে যেখানে আছেন সেখানেই মজার কিছু খুঁজুন।','योजना बदलियो भने जहाँ हुनुहुन्छ त्यहीँ रमाइलो कुरा खोज्नुहोस्।','A packed lunch','সঙ্গে নেওয়া দুপুরের খাবার','बोकेर ल्याएको खाना']
    ]
  ]
];
