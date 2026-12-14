import type { Language } from '../types';

export interface Translations {
  brand: string;
  foundedBy: string;
  founderName: string;
  langToggleLabel: string;
  nav: {
    home: string;
    chat: string;
    create: string;
    projects: string;
    profile: string;
  };
  greeting: {
    morning: string;
    afternoon: string;
    evening: string;
    subtitle: string;
  };
  home: {
    promptPlaceholder: string;
    promptSubmit: string;
    quickPromptsLabel: string;
    quickPrompts: string[];
    dailyCreditsLabel: string;
    creditsUnit: string;
    creditsResetsDaily: string;
    creditsExhausted: string;
    premiumTitle: string;
    premiumPrice: string;
    premiumSubtitle: string;
    premiumAction: string;
    workspaceHeading: string;
    features: {
      chat: { title: string; desc: string; meta: string };
      image: { title: string; desc: string; meta: string };
      photo: { title: string; desc: string; meta: string };
      tools: { title: string; desc: string; meta: string };
      video: { title: string; desc: string; meta: string };
    };
  };
  chat: {
    title: string;
    subtitle: string;
    newChat: string;
    history: string;
    searchHistory: string;
    noHistory: string;
    noHistoryMatch: string;
    messagesCount: string;
    emptyTitle: string;
    emptyDesc: string;
    inputPlaceholder: string;
    inputPlaceholderWithFile: string;
    send: string;
    stop: string;
    stoppedNotice: string;
    thinking: string;
    copy: string;
    copied: string;
    saveToProjects: string;
    saved: string;
    regenerate: string;
    deleteThread: string;
    retry: string;
    attachLabel: string;
    uploadImage: string;
    uploadImageHint: string;
    attachFile: string;
    attachFileHint: string;
    removeAttachment: string;
    imageError: string;
    fileError: string;
    youLabel: string;
    aiLabel: string;
    closePreview: string;
    starters: string[];
  };
  create: {
    title: string;
    subtitle: string;
    tabs: {
      tools: string;
      photo: string;
      image: string;
      video: string;
    };
    tools: {
      heading: string;
      subtabs: {
        captions: string;
        hashtags: string;
        scripts: string;
        youtube_titles: string;
      };
      topicLabel: string;
      topicPlaceholder: string;
      platformLabel: string;
      toneLabel: string;
      tones: {
        engaging: string;
        professional: string;
        casual: string;
        inspiring: string;
      };
      generate: string;
      generating: string;
      emptyTitle: string;
      emptyDesc: string;
      resultsHeading: string;
    };
    photo: {
      heading: string;
      desc: string;
      uploadTitle: string;
      uploadHint: string;
      changePhoto: string;
      removePhoto: string;
      promptLabel: string;
      promptPlaceholder: string;
      presets: string[];
      analyze: string;
      analyzing: string;
      resultHeading: string;
      fileError: string;
    };
    image: {
      heading: string;
      desc: string;
      promptLabel: string;
      promptPlaceholder: string;
      aspectLabel: string;
      styleLabel: string;
      styles: string[];
      generate: string;
      setupTitle: string;
      setupDesc: string;
      setupNote: string;
    };
    video: {
      heading: string;
      badge: string;
      desc: string;
      plannedTitle: string;
      plannedItems: string[];
      honestNote: string;
    };
  };
  projects: {
    title: string;
    subtitle: string;
    newProject: string;
    searchPlaceholder: string;
    filters: {
      all: string;
      chat: string;
      creator_tool: string;
      photo_analysis: string;
      note: string;
    };
    emptyTitle: string;
    emptyDesc: string;
    noResults: string;
    createModalTitle: string;
    editModalTitle: string;
    fieldTitle: string;
    fieldTitlePlaceholder: string;
    fieldContent: string;
    fieldContentPlaceholder: string;
    save: string;
    cancel: string;
    delete: string;
    confirmDelete: string;
    copy: string;
    copied: string;
  };
  profile: {
    title: string;
    founderCredit: string;
    planLabel: string;
    freePlan: string;
    upgradeButton: string;
    editProfile: string;
    saveProfile: string;
    nameLabel: string;
    handleLabel: string;
    bioLabel: string;
    settingsHeading: string;
    languageLabel: string;
    languageDesc: string;
    outputLangLabel: string;
    outputLangOptions: {
      match: string;
      hi: string;
      en: string;
      hinglish: string;
    };
    compactLabel: string;
    compactDesc: string;
    backendHeading: string;
    backendChecking: string;
    backendReady: string;
    backendNeedsSetup: string;
    backendComingSoon: string;
    serviceText: string;
    servicePhoto: string;
    serviceTools: string;
    serviceImage: string;
    serviceVideo: string;
    dataHeading: string;
    clearDataBtn: string;
    clearDataConfirm: string;
    clearDataAction: string;
    cancel: string;
    iphoneGuideTitle: string;
    iphoneGuideSteps: string[];
  };
  modals: {
    premium: {
      title: string;
      price: string;
      subtitle: string;
      freeHeading: string;
      freeItems: string[];
      proHeading: string;
      proItems: string[];
      paymentSetupTitle: string;
      paymentSetupDesc: string;
      close: string;
    };
    videoSoon: {
      title: string;
      status: string;
      desc: string;
      close: string;
      openStudio: string;
    };
  };
  states: {
    setupTitle: string;
    setupDesc: string;
    setupHint: string;
    creditsEmptyTitle: string;
    creditsEmptyDesc: string;
    genericErrorTitle: string;
    retry: string;
    close: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  hi: {
    brand: 'CREATOR HUB AI',
    foundedBy: 'संस्थापक: निहाल',
    founderName: 'निहाल',
    langToggleLabel: 'English',
    nav: {
      home: 'होम',
      chat: 'AI चैट',
      create: 'क्रिएट',
      projects: 'प्रोजेक्ट्स',
      profile: 'प्रोफ़ाइल',
    },
    greeting: {
      morning: 'सुप्रभात',
      afternoon: 'नमस्ते',
      evening: 'शुभ संध्या',
      subtitle: 'आज क्या नया बनाना चाहते हैं?',
    },
    home: {
      promptPlaceholder: 'कोई भी आइडिया, स्क्रिप्ट या सवाल लिखें…',
      promptSubmit: 'शुरू करें',
      quickPromptsLabel: 'त्वरित शुरुआत',
      quickPrompts: [
        'Instagram Reel के लिए 30 सेकंड की हुक स्क्रिप्ट लिखो',
        'टेक यूट्यूब वीडियो के लिए 5 आकर्षक टाइटल सुझाओ',
        'नए क्रिएटर के लिए साप्ताहिक कंटेंट प्लान बनाओ',
      ],
      dailyCreditsLabel: 'दैनिक क्रेडिट्स',
      creditsUnit: 'बचे हैं',
      creditsResetsDaily: 'हर रोज़ 10 फ़्री क्रेडिट्स रीसेट होते हैं',
      creditsExhausted: 'आज के सभी 10 फ़्री क्रेडिट्स उपयोग हो चुके हैं',
      premiumTitle: 'Premium में अपग्रेड करें',
      premiumPrice: '₹99/माह',
      premiumSubtitle: 'अधिक दैनिक क्रेडिट्स, प्राथमिकता प्रोसेसिंग और आगामी क्रिएटर टूल्स',
      premiumAction: 'प्लान देखें',
      workspaceHeading: 'क्रिएटिव स्टूडियो',
      features: {
        chat: {
          title: 'AI चैट',
          desc: 'आइडिया, रिसर्च, स्क्रिप्ट और सवालों के लिए स्मार्ट बातचीत',
          meta: 'वार्तालाप इतिहास · 1 क्रेडिट',
        },
        image: {
          title: 'AI इमेज',
          desc: 'प्रॉम्प्ट और स्टाइल से विज़ुअल कॉन्सेप्ट तैयार करने का स्टूडियो',
          meta: 'API सेटअप आवश्यक',
        },
        photo: {
          title: 'फ़ोटो विश्लेषण',
          desc: 'फ़ोटो अपलोड करें और लाइटिंग, फ्रेमिंग व कैप्शन सुझाव पाएं',
          meta: 'इमेज अपलोड · 1 क्रेडिट',
        },
        tools: {
          title: 'क्रिएटर टूल्स',
          desc: 'कैप्शन, हैशटैग, शॉर्ट स्क्रिप्ट और YouTube टाइटल जनरेटर',
          meta: '4 स्टूडियो टूल्स · 1 क्रेडिट',
        },
        video: {
          title: 'AI वीडियो',
          desc: 'शॉर्ट्स और रील्स के लिए AI वीडियो क्रिएशन वर्कफ़्लो',
          meta: 'जल्द आ रहा है',
        },
      },
    },
    chat: {
      title: 'AI चैट',
      subtitle: 'क्रिएटिव असिस्टेंट · टेक्स्ट और फ़ोटो',
      newChat: 'नई चैट',
      history: 'इतिहास',
      searchHistory: 'पिछली चैट खोजें…',
      noHistory: 'अभी कोई पिछली बातचीत नहीं है।',
      noHistoryMatch: 'इस खोज से कोई बातचीत नहीं मिली।',
      messagesCount: 'संदेश',
      emptyTitle: 'CREATOR HUB AI से बातचीत शुरू करें',
      emptyDesc: 'आइडिया पूछें, स्क्रिप्ट लिखवाएं, या फ़ोटो और नोट्स अटैच करके तुरंत रचनात्मक सुझाव पाएं।',
      inputPlaceholder: 'अपना संदेश लिखें…',
      inputPlaceholderWithFile: 'इस अटैचमेंट के बारे में पूछें…',
      send: 'भेजें',
      stop: 'रोकें',
      stoppedNotice: 'अनुरोध रोक दिया गया।',
      thinking: 'जवाब तैयार हो रहा है',
      copy: 'कॉपी करें',
      copied: 'कॉपी हुआ',
      saveToProjects: 'प्रोजेक्ट में सेव करें',
      saved: 'सेव किया गया',
      regenerate: 'फिर से बनाएं',
      deleteThread: 'चैट हटाएं',
      retry: 'पुनः प्रयास करें',
      attachLabel: 'अटैचमेंट जोड़ें',
      uploadImage: 'फ़ोटो अपलोड करें',
      uploadImageHint: 'JPG, PNG या WebP (5 MB तक)',
      attachFile: 'टेक्स्ट फ़ाइल जोड़ें',
      attachFileHint: 'TXT, MD, CSV या JSON स्क्रिप्ट',
      removeAttachment: 'अटैचमेंट हटाएं',
      imageError: 'कृपया 5 MB से छोटी JPG, PNG या WebP फ़ोटो चुनें।',
      fileError: 'कृपया 200 KB से छोटी टेक्स्ट फ़ाइल (.txt, .md, .csv, .json) चुनें।',
      youLabel: 'आप',
      aiLabel: 'CREATOR HUB AI',
      closePreview: 'प्रीव्यू बंद करें',
      starters: [
        'यूट्यूब चैनल की शुरुआती रणनीति हिन्दी में समझाएं',
        'प्रोडक्ट रिव्यू रील के लिए 3 दमदार ओपनिंग हुक लिखें',
        'पॉडकास्ट एपिसोड के लिए इंटरव्यू प्रश्न तैयार करें',
      ],
    },
    create: {
      title: 'क्रिएट स्टूडियो',
      subtitle: 'क्रिएटर टूल्स, फ़ोटो विश्लेषण और विज़ुअल वर्कफ़्लो एक ही स्थान पर',
      tabs: {
        tools: 'क्रिएटर टूल्स',
        photo: 'फ़ोटो विश्लेषण',
        image: 'AI इमेज',
        video: 'AI वीडियो',
      },
      tools: {
        heading: 'क्रिएटर राइटिंग टूल्स',
        subtabs: {
          captions: 'कैप्शन',
          hashtags: 'हैशटैग',
          scripts: 'स्क्रिप्ट',
          youtube_titles: 'YouTube टाइटल',
        },
        topicLabel: 'विषय या पोस्ट का विचार',
        topicPlaceholder: 'उदाहरण: सुबह की प्रोडक्टिविटी रूटीन पर 45 सेकंड की Instagram Reel…',
        platformLabel: 'प्लेटफ़ॉर्म',
        toneLabel: 'शैली (टोन)',
        tones: {
          engaging: 'आकर्षक',
          professional: 'प्रोफ़ेशनल',
          casual: 'सहज',
          inspiring: 'प्रेरणादायक',
        },
        generate: 'तैयार करें (1 क्रेडिट)',
        generating: 'तैयार हो रहा है…',
        emptyTitle: 'अपना विषय दर्ज करें',
        emptyDesc: 'ऊपर टूल चुनें और विषय लिखें। परिणाम यहाँ तुरंत कॉपी और प्रोजेक्ट में सेव करने के लिए दिखाई देंगे।',
        resultsHeading: 'तैयार विकल्प',
      },
      photo: {
        heading: 'फ़ोटो विश्लेषण',
        desc: 'अपनी फ़ोटो अपलोड करें ताकि रोशनी, कंपोज़िशन, विज़ुअल स्टोरी और क्रिएटर सुझाव मिल सकें।',
        uploadTitle: 'फ़ोटो चुनें या यहाँ खींचें',
        uploadHint: 'JPG, PNG या WebP · अधिकतम 5 MB',
        changePhoto: 'फ़ोटो बदलें',
        removePhoto: 'हटाएं',
        promptLabel: 'आप इस फ़ोटो के बारे में क्या जानना चाहते हैं?',
        promptPlaceholder: 'उदाहरण: इस फ़ोटो की लाइटिंग, कलर टोन और Instagram कैप्शन सुझाव दें…',
        presets: [
          'लाइटिंग, फ्रेमिंग और एडिटिंग सुधार सुझाएं',
          'इस फ़ोटो के लिए 3 हिंदी कैप्शन और हैशटैग लिखें',
          'थंबनेल के रूप में यह फ़ोटो कितनी प्रभावी है?',
        ],
        analyze: 'विश्लेषण करें (1 क्रेडिट)',
        analyzing: 'फ़ोटो का विश्लेषण हो रहा है…',
        resultHeading: 'विश्लेषण परिणाम',
        fileError: 'कृपया 5 MB से छोटी JPG, PNG या WebP फ़ोटो चुनें।',
      },
      image: {
        heading: 'AI इमेज स्टूडियो',
        desc: 'अपना विज़ुअल प्रॉम्प्ट, आस्पेक्ट रेशियो और कलात्मक शैली तैयार रखें।',
        promptLabel: 'इमेज प्रॉम्प्ट',
        promptPlaceholder: 'उदाहरण: न्यूनतम ब्लैक स्टूडियो लाइटिंग में एक क्रिएटर डेस्क सेटअप…',
        aspectLabel: 'आस्पेक्ट रेशियो',
        styleLabel: 'विज़ुअल स्टाइल',
        styles: ['सिनेमैटिक', 'मिनिमल', 'स्टूडियो पोर्ट्रेट', 'एडिटोरियल'],
        generate: 'इमेज जनरेट करें',
        setupTitle: 'AI इमेज API इंटीग्रेशन आवश्यक है',
        setupDesc: 'इस प्रोटोटाइप में कोई नकली इमेज या नकली प्रोग्रेस नहीं दिखाई जाती। लाइव इमेज जनरेशन के लिए सर्वर-साइड इमेज मॉडल API कनेक्शन जोड़ना आवश्यक है।',
        setupNote: 'आपका प्रॉम्प्ट नीचे प्रोजेक्ट्स में सेव किया जा सकता है ताकि API जुड़ने पर तुरंत उपयोग किया जा सके।',
      },
      video: {
        heading: 'AI वीडियो स्टूडियो',
        badge: 'जल्द आ रहा है',
        desc: 'शॉर्ट-फ़ॉर्म वीडियो जनरेशन, सीन प्लानिंग और स्टोरीबोर्डिंग अभी विकास के चरण में हैं।',
        plannedTitle: 'आगामी क्षमताएं',
        plannedItems: [
          'टेक्स्ट और स्क्रिप्ट से शॉर्ट वीडियो प्रीव्यू जनरेशन',
          'रील्स और शॉर्ट्स के लिए ऑटोमैटिक सीन ब्रेकअप',
          'सर्वर-साइड रेंडरिंग क्यू और प्रोजेक्ट एक्सपोर्ट',
        ],
        honestNote: 'यह सुविधा अभी सक्रिय नहीं है और जब तक असली वीडियो बैकएंड नहीं जुड़ जाता, तब तक इस पर कोई क्रेडिट नहीं कटेगा।',
      },
    },
    projects: {
      title: 'प्रोजेक्ट्स',
      subtitle: 'सेव की गई स्क्रिप्ट्स, कैप्शन, विश्लेषण और नोट्स',
      newProject: 'नया प्रोजेक्ट',
      searchPlaceholder: 'प्रोजेक्ट्स में खोजें…',
      filters: {
        all: 'सभी',
        chat: 'AI चैट',
        creator_tool: 'क्रिएटर टूल्स',
        photo_analysis: 'फ़ोटो विश्लेषण',
        note: 'नोट्स',
      },
      emptyTitle: 'अभी कोई सेव किया गया प्रोजेक्ट नहीं है',
      emptyDesc: 'AI चैट, क्रिएटर टूल्स या फ़ोटो विश्लेषण से कोई भी आउटपुट सेव करें, या नया नोट बनाएं।',
      noResults: 'आपकी खोज से मेल खाने वाला कोई प्रोजेक्ट नहीं मिला।',
      createModalTitle: 'नया प्रोजेक्ट बनाएं',
      editModalTitle: 'प्रोजेक्ट संपादित करें',
      fieldTitle: 'शीर्षक',
      fieldTitlePlaceholder: 'उदाहरण: मार्च YouTube कंटेंट स्क्रिप्ट',
      fieldContent: 'विवरण / कंटेंट',
      fieldContentPlaceholder: 'अपना कंटेंट, नोट्स या ड्राफ़्ट यहाँ लिखें…',
      save: 'सेव करें',
      cancel: 'रद्द करें',
      delete: 'हटाएं',
      confirmDelete: 'क्या आप इस प्रोजेक्ट को स्थायी रूप से हटाना चाहते हैं?',
      copy: 'कॉपी करें',
      copied: 'कॉपी हुआ',
    },
    profile: {
      title: 'प्रोफ़ाइल और सेटिंग्स',
      founderCredit: 'CREATOR HUB AI · संस्थापक: निहाल',
      planLabel: 'वर्तमान प्लान',
      freePlan: 'फ़्री प्लान · 10 दैनिक क्रेडिट्स',
      upgradeButton: 'Premium ₹99/माह देखें',
      editProfile: 'संपादित करें',
      saveProfile: 'बदलाव सेव करें',
      nameLabel: 'नाम',
      handleLabel: 'क्रिएटर हैंडल',
      bioLabel: 'संक्षिप्त परिचय',
      settingsHeading: 'प्राथमिकताएं',
      languageLabel: 'ऐप की भाषा',
      languageDesc: 'हिन्दी (डिफ़ॉल्ट) और English के बीच तुरंत स्विच करें',
      outputLangLabel: 'AI उत्तर की भाषा',
      outputLangOptions: {
        match: 'ऐप भाषा के अनुसार',
        hi: 'हिन्दी (देवनागरी)',
        en: 'English',
        hinglish: 'Hinglish',
      },
      compactLabel: 'कॉम्पैक्ट लेआउट',
      compactDesc: 'छोटी स्क्रीन पर अधिक कंटेंट एक साथ देखें',
      backendHeading: 'बैकएंड और API स्थिति',
      backendChecking: 'जांच हो रही है…',
      backendReady: 'सक्रिय',
      backendNeedsSetup: 'API सेटअप आवश्यक',
      backendComingSoon: 'जल्द आ रहा है',
      serviceText: 'AI चैट (सर्वर-साइड)',
      servicePhoto: 'फ़ोटो विश्लेषण (सर्वर-साइड)',
      serviceTools: 'क्रिएटर टूल्स (सर्वर-साइड)',
      serviceImage: 'AI इमेज जनरेशन',
      serviceVideo: 'AI वीडियो स्टूडियो',
      dataHeading: 'डेटा प्रबंधन',
      clearDataBtn: 'लोकल इतिहास और प्रोजेक्ट्स साफ़ करें',
      clearDataConfirm: 'इससे इस डिवाइस में सेव सभी चैट और प्रोजेक्ट्स हट जाएंगे।',
      clearDataAction: 'हाँ, साफ़ करें',
      cancel: 'रद्द करें',
      iphoneGuideTitle: 'iPhone पर चलाने और टेस्ट करने का तरीका',
      iphoneGuideSteps: [
        'अपने iPhone के Safari ब्राउज़र में इस ऐप का सुरक्षित URL खोलें।',
        'नीचे Share बटन पर टैप करें और "Add to Home Screen" चुनें।',
        'होम स्क्रीन से खोलने पर यह फुल-स्क्रीन iPhone ऐप अनुभव देता है।',
      ],
    },
    modals: {
      premium: {
        title: 'CREATOR HUB AI Premium',
        price: '₹99/माह',
        subtitle: 'नियमित क्रिएटर्स के लिए अधिक क्षमता और तेज़ वर्कफ़्लो',
        freeHeading: 'फ़्री प्लान (वर्तमान)',
        freeItems: [
          'प्रतिदिन 10 AI क्रेडिट्स',
          'AI चैट, फ़ोटो विश्लेषण और क्रिएटर टूल्स',
          'लोकल प्रोजेक्ट सेविंग और हिंदी/English स्विच',
        ],
        proHeading: 'Premium प्लान (₹99/माह)',
        proItems: [
          'उच्च दैनिक क्रेडिट सीमा और प्राथमिकता रिस्पॉन्स',
          'आगामी AI इमेज और AI वीडियो टूल्स का अर्ली एक्सेस',
          'क्लाउड प्रोजेक्ट सिंक (आगामी रिलीज़)',
        ],
        paymentSetupTitle: 'पेमेंट गेटवे अभी कनेक्ट नहीं है',
        paymentSetupDesc: 'यहाँ कोई नकली पेमेंट या नकली अपग्रेड नहीं किया जाता। लाइव सब्सक्रिप्शन के लिए सर्वर-साइड Razorpay / UPI पेमेंट इंटीग्रेशन जोड़ना आवश्यक है।',
        close: 'बंद करें',
      },
      videoSoon: {
        title: 'AI वीडियो — जल्द आ रहा है',
        status: 'विकास में · अभी उपलब्ध नहीं',
        desc: 'हम शॉर्ट्स और रील्स क्रिएटर्स के लिए विश्वसनीय सर्वर-साइड वीडियो जनरेशन तैयार कर रहे हैं। जब तक वास्तविक वीडियो API सक्रिय न हो, हम कोई नकली प्रीव्यू नहीं दिखाते।',
        close: 'ठीक है',
        openStudio: 'स्टूडियो रोडमैप देखें',
      },
    },
    states: {
      setupTitle: 'सर्वर-साइड AI API सेटअप आवश्यक है',
      setupDesc: 'AI बैकएंड अभी कॉन्फ़िगर या कनेक्ट नहीं है। CREATOR HUB AI कभी भी नकली AI जवाब नहीं दिखाता और API की को कभी ब्राउज़र में नहीं रखता।',
      setupHint: 'लाइव जवाब चालू करने के लिए सर्वर एनवायरनमेंट में वैध सर्वर-साइड AI API कॉन्फ़िगरेशन जोड़ें।',
      creditsEmptyTitle: 'आज के 10 फ़्री क्रेडिट्स समाप्त हो गए',
      creditsEmptyDesc: 'आपके दैनिक क्रेडिट्स कल स्वतः रीसेट हो जाएंगे, या आप Premium ₹99/माह प्लान विवरण देख सकते हैं।',
      genericErrorTitle: 'अनुरोध पूरा नहीं हो सका',
      retry: 'पुनः प्रयास करें',
      close: 'बंद करें',
    },
  },
  en: {
    brand: 'CREATOR HUB AI',
    foundedBy: 'Founded by Nihal',
    founderName: 'Nihal',
    langToggleLabel: 'हिन्दी',
    nav: {
      home: 'Home',
      chat: 'AI Chat',
      create: 'Create',
      projects: 'Projects',
      profile: 'Profile',
    },
    greeting: {
      morning: 'Good morning',
      afternoon: 'Good afternoon',
      evening: 'Good evening',
      subtitle: 'What would you like to create today?',
    },
    home: {
      promptPlaceholder: 'Ask anything, draft a script, or spark an idea…',
      promptSubmit: 'Start',
      quickPromptsLabel: 'Quick starters',
      quickPrompts: [
        'Write a 30-second Instagram Reel hook script in Hindi',
        'Suggest 5 high-clarity YouTube titles for a tech review',
        'Outline a weekly content plan for an independent creator',
      ],
      dailyCreditsLabel: 'Daily credits',
      creditsUnit: 'remaining',
      creditsResetsDaily: '10 free credits reset every day',
      creditsExhausted: 'All 10 free credits used for today',
      premiumTitle: 'Upgrade to Premium',
      premiumPrice: '₹99/month',
      premiumSubtitle: 'Higher daily limits, priority processing, and early access to upcoming studio tools',
      premiumAction: 'View Plan',
      workspaceHeading: 'Creative Studio',
      features: {
        chat: {
          title: 'AI Chat',
          desc: 'Focused conversations for ideas, scripts, research, and writing',
          meta: 'Conversation history · 1 credit',
        },
        image: {
          title: 'AI Image',
          desc: 'Prompt, aspect ratio, and visual style studio for concept art',
          meta: 'API setup required',
        },
        photo: {
          title: 'Photo Analysis',
          desc: 'Upload a photo for lighting, framing, and caption feedback',
          meta: 'Image upload · 1 credit',
        },
        tools: {
          title: 'Creator Tools',
          desc: 'Captions, hashtags, short scripts, and YouTube title generator',
          meta: '4 studio tools · 1 credit',
        },
        video: {
          title: 'AI Video',
          desc: 'Short-form AI video workflow for Reels and Shorts',
          meta: 'Coming Soon',
        },
      },
    },
    chat: {
      title: 'AI Chat',
      subtitle: 'Creative Assistant · Text & Vision',
      newChat: 'New Chat',
      history: 'History',
      searchHistory: 'Search conversations…',
      noHistory: 'No previous conversations yet.',
      noHistoryMatch: 'No conversations match your search.',
      messagesCount: 'messages',
      emptyTitle: 'Start a conversation with CREATOR HUB AI',
      emptyDesc: 'Brainstorm ideas, draft scripts, or attach a photo or text file for tailored creative guidance.',
      inputPlaceholder: 'Message CREATOR HUB AI…',
      inputPlaceholderWithFile: 'Ask something about this attachment…',
      send: 'Send',
      stop: 'Stop',
      stoppedNotice: 'Request stopped.',
      thinking: 'Thinking',
      copy: 'Copy',
      copied: 'Copied',
      saveToProjects: 'Save to Projects',
      saved: 'Saved',
      regenerate: 'Regenerate',
      deleteThread: 'Delete chat',
      retry: 'Retry',
      attachLabel: 'Add attachment',
      uploadImage: 'Upload Photo',
      uploadImageHint: 'JPG, PNG, or WebP (up to 5 MB)',
      attachFile: 'Attach Text File',
      attachFileHint: 'TXT, MD, CSV, or JSON notes',
      removeAttachment: 'Remove attachment',
      imageError: 'Please select a JPG, PNG, or WebP image under 5 MB.',
      fileError: 'Please select a text file (.txt, .md, .csv, .json) under 200 KB.',
      youLabel: 'You',
      aiLabel: 'CREATOR HUB AI',
      closePreview: 'Close preview',
      starters: [
        'Create a launch content strategy for a new Hindi YouTube channel',
        'Write 3 strong opening hooks for a product review Reel',
        'Prepare thoughtful interview questions for a creator podcast',
      ],
    },
    create: {
      title: 'Create Studio',
      subtitle: 'Creator writing tools, photo analysis, and visual workflows in one place',
      tabs: {
        tools: 'Creator Tools',
        photo: 'Photo Analysis',
        image: 'AI Image',
        video: 'AI Video',
      },
      tools: {
        heading: 'Creator Writing Tools',
        subtabs: {
          captions: 'Captions',
          hashtags: 'Hashtags',
          scripts: 'Scripts',
          youtube_titles: 'YouTube Titles',
        },
        topicLabel: 'Topic or post idea',
        topicPlaceholder: 'Example: A 45-second Instagram Reel on minimal morning productivity routines…',
        platformLabel: 'Platform',
        toneLabel: 'Tone',
        tones: {
          engaging: 'Engaging',
          professional: 'Professional',
          casual: 'Casual',
          inspiring: 'Inspiring',
        },
        generate: 'Generate (1 credit)',
        generating: 'Generating…',
        emptyTitle: 'Describe your topic',
        emptyDesc: 'Select a tool above and enter your idea. Ready-to-use results will appear here so you can copy or save them to Projects.',
        resultsHeading: 'Generated Options',
      },
      photo: {
        heading: 'Photo Analysis',
        desc: 'Upload an image to receive structured feedback on lighting, composition, storytelling, and captions.',
        uploadTitle: 'Choose a photo or drop it here',
        uploadHint: 'JPG, PNG, or WebP · Max 5 MB',
        changePhoto: 'Change Photo',
        removePhoto: 'Remove',
        promptLabel: 'What would you like analyzed?',
        promptPlaceholder: 'Example: Review the lighting, framing, and suggest 3 captions for this shot…',
        presets: [
          'Critique lighting, framing, and color balance',
          'Write 3 captions and matching hashtags for this photo',
          'Evaluate how well this works as a YouTube thumbnail',
        ],
        analyze: 'Analyze Photo (1 credit)',
        analyzing: 'Analyzing photo…',
        resultHeading: 'Analysis Report',
        fileError: 'Please choose a JPG, PNG, or WebP photo under 5 MB.',
      },
      image: {
        heading: 'AI Image Studio',
        desc: 'Compose your visual prompt, aspect ratio, and aesthetic direction.',
        promptLabel: 'Image prompt',
        promptPlaceholder: 'Example: Minimal obsidian desk setup with soft architectural rim lighting…',
        aspectLabel: 'Aspect ratio',
        styleLabel: 'Visual style',
        styles: ['Cinematic', 'Minimal', 'Studio Portrait', 'Editorial'],
        generate: 'Generate Image',
        setupTitle: 'AI Image API Integration Required',
        setupDesc: 'This application never simulates image generation or displays fake progress. Connecting a billing-enabled server-side image generation API is required before images can be rendered.',
        setupNote: 'You can save your crafted prompt to Projects so it is ready once image generation is connected.',
      },
      video: {
        heading: 'AI Video Studio',
        badge: 'Coming Soon',
        desc: 'Short-form video generation, scene breakdowns, and storyboard workflows are currently in development.',
        plannedTitle: 'Planned Capabilities',
        plannedItems: [
          'Script-to-short-video concept previews',
          'Automatic scene pacing for Reels and YouTube Shorts',
          'Server-side rendering queue and project export',
        ],
        honestNote: 'This feature is not active yet. No credits are deducted until a real video backend is implemented.',
      },
    },
    projects: {
      title: 'Projects',
      subtitle: 'Saved scripts, captions, photo analyses, and creator notes',
      newProject: 'New Project',
      searchPlaceholder: 'Search saved projects…',
      filters: {
        all: 'All',
        chat: 'AI Chat',
        creator_tool: 'Creator Tools',
        photo_analysis: 'Photo Analysis',
        note: 'Notes',
      },
      emptyTitle: 'No saved projects yet',
      emptyDesc: 'Save outputs from AI Chat, Creator Tools, or Photo Analysis, or create a manual project note.',
      noResults: 'No projects match your current search or filter.',
      createModalTitle: 'New Project',
      editModalTitle: 'Edit Project',
      fieldTitle: 'Title',
      fieldTitlePlaceholder: 'Example: March YouTube Script Draft',
      fieldContent: 'Content / Notes',
      fieldContentPlaceholder: 'Write your script, outline, or saved copy here…',
      save: 'Save',
      cancel: 'Cancel',
      delete: 'Delete',
      confirmDelete: 'Are you sure you want to permanently delete this project?',
      copy: 'Copy',
      copied: 'Copied',
    },
    profile: {
      title: 'Profile & Settings',
      founderCredit: 'CREATOR HUB AI · Founded by Nihal',
      planLabel: 'Current Plan',
      freePlan: 'Free Plan · 10 daily credits',
      upgradeButton: 'View Premium ₹99/mo',
      editProfile: 'Edit',
      saveProfile: 'Save Changes',
      nameLabel: 'Display Name',
      handleLabel: 'Creator Handle',
      bioLabel: 'Short Bio',
      settingsHeading: 'Preferences',
      languageLabel: 'App Language',
      languageDesc: 'Switch instantly between Hindi (default) and English',
      outputLangLabel: 'AI Response Language',
      outputLangOptions: {
        match: 'Match App Language',
        hi: 'Hindi (Devanagari)',
        en: 'English',
        hinglish: 'Hinglish',
      },
      compactLabel: 'Compact Density',
      compactDesc: 'Fit slightly more content on smaller mobile screens',
      backendHeading: 'Backend & API Status',
      backendChecking: 'Checking…',
      backendReady: 'Connected',
      backendNeedsSetup: 'API Setup Needed',
      backendComingSoon: 'Coming Soon',
      serviceText: 'AI Chat (Server-side)',
      servicePhoto: 'Photo Analysis (Server-side)',
      serviceTools: 'Creator Tools (Server-side)',
      serviceImage: 'AI Image Generation',
      serviceVideo: 'AI Video Studio',
      dataHeading: 'Local Data',
      clearDataBtn: 'Clear Local History & Projects',
      clearDataConfirm: 'This will remove saved chats and projects stored on this device.',
      clearDataAction: 'Yes, Clear Data',
      cancel: 'Cancel',
      iphoneGuideTitle: 'How to Run & Test on iPhone',
      iphoneGuideSteps: [
        'Open the app URL in Safari on your iPhone (same local network or hosted URL).',
        'Tap the Safari Share icon and choose "Add to Home Screen".',
        'Launch from your Home Screen for a full-screen, safe-area mobile experience.',
      ],
    },
    modals: {
      premium: {
        title: 'CREATOR HUB AI Premium',
        price: '₹99/month',
        subtitle: 'Built for active creators who need higher limits and faster workflows',
        freeHeading: 'Free Plan (Current)',
        freeItems: [
          '10 daily AI credits',
          'AI Chat, Photo Analysis, and Creator Tools',
          'Local project library and Hindi/English switch',
        ],
        proHeading: 'Premium Plan (₹99/month)',
        proItems: [
          'Expanded daily credit allowance and priority handling',
          'Early access to AI Image and AI Video studio modules',
          'Cross-device cloud project sync (upcoming)',
        ],
        paymentSetupTitle: 'Payment Gateway Not Connected Yet',
        paymentSetupDesc: 'This build never simulates payment success or fake upgrades. Live ₹99/month billing requires connecting a server-side payment gateway such as Razorpay or UPI Autopay.',
        close: 'Close',
      },
      videoSoon: {
        title: 'AI Video — Coming Soon',
        status: 'In Development · Not Yet Available',
        desc: 'We are building a dependable server-side video creation workflow for Shorts and Reels creators. No fake previews or mock renders are shown before launch.',
        close: 'Got It',
        openStudio: 'View Roadmap in Studio',
      },
    },
    states: {
      setupTitle: 'Server-Side AI API Integration Needed',
      setupDesc: 'The AI backend is not configured or reachable right now. CREATOR HUB AI never shows fake AI responses and keeps all API keys strictly on the server.',
      setupHint: 'Configure a valid server-side AI API key in the backend environment to activate live responses.',
      creditsEmptyTitle: 'Daily 10-Credit Limit Reached',
      creditsEmptyDesc: 'Your free credits reset automatically tomorrow, or you can review the Premium ₹99/month plan.',
      genericErrorTitle: 'Request Could Not Be Completed',
      retry: 'Try Again',
      close: 'Close',
    },
  },
};
