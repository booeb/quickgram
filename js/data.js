/* Quickgram — data layer, sample content, and persistence */
(function(){
  const STORE = 'quickgram_state_v1';

  // Gradient palettes for avatars
  const GRADS = {
    violet:['#b26a92','#53305c'], pink:['#ff7ab0','#c23a72'],
    blue:['#4cc7ff','#2563eb'], teal:['#5eead4','#0d9488'],
    amber:['#fbbf24','#d97706'], green:['#86efac','#15803d'],
    orange:['#fb923c','#c2410c'], cyan:['#67e8f9','#0891b2'],
    rose:['#fda4af','#be123c'], sky:['#7dd3fc','#1d4ed8'],
    lime:['#bef264','#4d7c0f'], slate:['#cbd5e1','#475569']
  };

  // Local placeholder artwork; keeps the app usable without external image services.
  const IMG = (seed,w=600,h=400)=>{
    const text = String(seed).replace(/[^a-zA-Z0-9_-]/g,'').slice(0,16) || 'Quickgram';
    let hash = 0;
    for(let i=0;i<text.length;i++) hash=((hash*31)+text.charCodeAt(i))>>>0;
    const h1=260+(hash%70);
    const h2=(h1+35+(hash%55))%360;
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
      <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="hsl(${h1} 48% 48%)"/><stop offset="1" stop-color="hsl(${h2} 42% 20%)"/></linearGradient></defs>
      <rect width="${w}" height="${h}" fill="url(#g)"/><circle cx="${Math.round(w*.72)}" cy="${Math.round(h*.28)}" r="${Math.round(Math.min(w,h)*.16)}" fill="rgba(255,255,255,.12)"/>
      <path d="M0 ${Math.round(h*.78)} Q ${Math.round(w*.35)} ${Math.round(h*.55)} ${w} ${Math.round(h*.72)} V ${h} H0Z" fill="rgba(244,232,214,.16)"/>
      <text x="${Math.round(w*.08)}" y="${Math.round(h*.86)}" fill="rgba(255,255,255,.76)" font-family="system-ui,sans-serif" font-size="${Math.round(Math.min(w,h)*.08)}" font-weight="700">${text}</text>
    </svg>`;
    return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
  };

  const me = {
    id:'me', name:'Noor Hasan', username:'noorhasan', phone:'+880 1712 345678',
    about:'Available', color:'violet', qr:'quickgram://user/noorhasan'
  };

  const contacts = [
    {id:'c1', name:'Momo Brown', username:'momobrown', color:'violet', online:true, lastSeen:'Active now', about:'Building things', phone:'+1 555 0101', fav:true, label:'Friends', isUser:true},
    {id:'c2', name:'Sara Rahman', username:'sararahman', color:'pink', online:true, lastSeen:'Active now', about:'Designing daily', phone:'+880 1811 223344', fav:true, label:'Work', isUser:true},
    {id:'c3', name:'Dev Team', username:'devteam', color:'blue', online:false, lastSeen:'Last seen 12:45', about:'Sprint in progress', group:true, members:5, phone:'', label:'Work', isUser:true},
    {id:'c4', name:'Jade Okafor', username:'jadeokafor', color:'teal', online:false, lastSeen:'2h ago', about:'Product & research', phone:'+44 7700 900123', label:'Work', isUser:true},
    {id:'c5', name:'Arif Chowdhury', username:'arifc', color:'amber', online:true, lastSeen:'Active now', about:'Hello there', phone:'+880 1611 445566', fav:true, label:'Friends', isUser:true},
    {id:'c6', name:'Family', username:'family', color:'rose', online:false, lastSeen:'Yesterday', about:'Family group', group:true, members:4, phone:'', label:'Family', isUser:true},
    {id:'c7', name:'Lena Torres', username:'lenatorres', color:'cyan', online:false, lastSeen:'5m ago', about:'Frontend @ Figma', phone:'+34 612 345 678', label:'Work', isUser:true},
    {id:'c8', name:'Quickgram Support', username:'support', color:'slate', online:true, lastSeen:'Active now', about:'We reply fast', verified:true, phone:'', isUser:true},
  ];

  const suggestedContacts = [
    {id:'sug1', name:'Tanvir Ahmed', username:'tanvir_dev', phone:'+880 1711 998877', mutual:3, about:'Full-stack developer', color:'green', isUser:true},
    {id:'sug2', name:'Maya Lin', username:'mayalin', phone:'+1 555 0202', mutual:2, about:'Product Designer', color:'sky', isUser:true},
    {id:'sug3', name:'Rahim Uddin', username:'rahim_u', phone:'+880 1912 334455', mutual:1, about:'Photographer', color:'orange', isUser:false}
  ];

  // Seed conversations
  const conversations = {
    c1:[
      {id:'m1', from:'c1', text:"Hey Noor! Love the new direction you're going with this", t:'09:14', date:'Today'},
      {id:'m2', from:'me', text:"Same here, the 3D depth on the new screens feels so premium", t:'09:16', date:'Today'},
      {id:'m3', from:'c1', text:"The glassmorphism is clean too. Sending a moodboard", t:'09:17', date:'Today', media:IMG('moodboard')},
      {id:'m4', from:'me', text:"Perfect — let's sync on call this evening?", t:'09:20', date:'Today'},
      {id:'m5', from:'c1', text:"Works for me, 6pm your time?", t:'09:21', date:'Today', sent:true},
      {id:'m6', from:'me', text:"Confirmed", t:'09:21', date:'Today', voice:{dur:8}},
    ],
    c2:[
      {id:'m7', from:'c2', text:"Did you get a chance to review the icons?", t:'08:02', date:'Yesterday'},
      {id:'m8', from:'me', text:"Yes — the new set is a huge improvement", t:'08:15', date:'Yesterday'},
      {id:'m9', from:'c2', text:"Great! I'll ship the rest tonight", t:'08:16', date:'Yesterday', sent:true},
    ],
    c3:[
      {id:'m10', from:'c3', text:"Standup notes posted to the board", t:'11:30', date:'Yesterday'},
      {id:'m11', from:'me', text:"Nice, I'll pick up the detail panel refactor", t:'11:44', date:'Yesterday'},
      {id:'m12', from:'c3', text:"PR #42 is ready for review when you get a sec", t:'14:02', date:'Yesterday', media:IMG('pr')},
    ],
    c4:[
      {id:'m13', from:'c4', text:"Sending the research summary", t:'16:20', date:'Mon'},
      {id:'m14', from:'me', text:"Thanks — really useful, the onboarding data", t:'16:41', date:'Mon'},
    ],
    c5:[
      {id:'m15', from:'c5', text:"Kichu bol? Lunch er por?", t:'13:10', date:'Today'},
      {id:'m16', from:'me', text:"Haro! 1tay hote pari", t:'13:12', date:'Today', voice:{dur:14}},
    ],
    c6:[
      {id:'m17', from:'c6', text:"Weekend family lunch is on for Saturday", t:'10:00', date:'Yesterday', media:IMG('lunch')},
    ],
    c7:[
      {id:'m18', from:'c7', text:"New components are in the Figma file", t:'09:44', date:'Today', media:IMG('components')},
    ],
    c8:[
      {id:'m19', from:'c8', text:"Hi! How can we help you today?", t:'07:00', date:'Today'},
    ],
  };

  const unread = {c1:2, c5:1};

  const stories = [
    {id:'s1', name:'Momo Brown', color:'violet', img:IMG('story1',500,640), time:'2h'},
    {id:'s2', name:'Sara Rahman', color:'pink', img:IMG('story2',500,640), time:'4h'},
    {id:'s3', name:'Dev Team', color:'blue', img:IMG('story3',500,640), time:'6h'},
    {id:'s4', name:'Arif', color:'amber', img:IMG('story4',500,640), time:'1d'},
    {id:'s5', name:'Lena', color:'cyan', img:IMG('story5',500,640), time:'1d'},
    {id:'s6', name:'Family', color:'rose', img:IMG('story6',500,640), time:'2d'},
  ];

  const sharedFiles = [
    {name:'Design System.fig', icon:'fig', size:'4.2 MB'},
    {name:'roadmap-Q1.pdf', icon:'pdf', size:'1.1 MB'},
    {name:'meeting-notes.md', icon:'md', size:'18 KB'},
    {name:'assets.zip', icon:'zip', size:'12.6 MB'},
  ];

  // ---------------- world-language translations ----------------
  const en = {
    chats:'Chats', stories:'Stories', calls:'Calls', profile:'Profile',
    settings:'Settings', newChat:'New conversation', search:'Search or start a new chat',
    unread:'Unread', groups:'Groups', favorites:'Favorites',
    activeNow:'Active now', lastSeen:'Last seen', typing:'typing...',
    language:'Language', editProfile:'Edit profile', notifications:'Notifications',
    darkTheme:'Dark theme', privacy:'Privacy & security', linkedDevices:'Linked devices',
    signOut:'Sign out', about:'About', phone:'Phone', save:'Save changes',
    calling:'Calling...', connecting:'Connecting video...', liveHd:'Live HD',
    back:'Back', info:'Info', searchContacts:'Search contacts',
    members:'Members', sharedFiles:'Shared files', sharedPhotos:'Shared photos',
    block:'Block', chatLock:'Chat lock', encryption:'Encryption',
    disappearingMessages:'Disappearing messages', groupInfo:'Group info',
    addToList:'Add to list', clearChat:'Clear chat', report:'Report',
    displayName:'Display name', yourStory:'Your story',
    sound:'Sound', vibration:'Vibration', pushNotifications:'Push notifications',
    readReceipts:'Read receipts', appLock:'App lock',
    endToEndEncryption:'End-to-end encryption', endToEndEncrypted:'End-to-end encrypted',
    messageTones:'Message tones', showPreview:'Show preview', showOnLockScreen:'On lock screen',
    soundWhenMessageArrives:'Play when a message arrives', clearAllMessages:'Clear all messages',
    reportContact:'Report this contact', photosAndVideos:'Photos & videos',
    fromGalleryOrCamera:'From gallery or camera', takePhotoVideo:'Take a photo or video',
    useYourCamera:'Use your camera', document:'Document', pdfDocsAndFiles:'PDFs, docs & files',
    contact:'Contact', shareAContactCard:'Share a contact card', location:'Location',
    sendYourLiveLocation:'Send your live location', voiceNote:'Voice note',
    recordAndSendANote:'Record and send a note',
    profileUpdated:'Profile updated successfully', signedOut:'Signed out',
    replyTo:'Reply', copy:'Copy', editMsg:'Edit', delete:'Delete',
    multiSelect:'Select messages', selected:'selected', selectAll:'All',
    copied:'Copied', deleted:'Deleted', edited:'Edited', editing:'Editing message',
    draft:'Draft', scheduleMessage:'Schedule message', sendSilently:'Send silently', remindMe:'Remind me', reminderSet:'Reminder set',
    contactsTab:'Contacts', addContact:'Add contact', firstName:'First name', lastName:'Last name',
    countryCode:'Country code', username:'Username', scanQr:'Scan QR', myQr:'My QR code',
    inviteFriends:'Invite friends', syncContacts:'Sync phone contacts',
    syncContactsDesc:'Find friends on Quickgram', importVcf:'Import vCard', exportVcf:'Export vCard',
    shareContact:'Share contact', mergeDuplicates:'Merge duplicates', inviteToQuickgram:'Invite to Quickgram',
    quickgramUser:'Quickgram user', nonUser:'Not on Quickgram', sortByName:'Sort by name',
    sortByRecent:'Sort by status', allContacts:'All contacts', family:'Family', friends:'Friends',
    work:'Work', customNote:'Personal note', addNote:'Add note', customName:'Custom name',
    birthday:'Birthday', secretChat:'Secret chat', deleteContact:'Delete contact',
    deleteContactConfirm:'Delete this contact?', blockedContacts:'Blocked contacts',
    blockContact:'Block contact', unblockContact:'Unblock', reportContactReason:'Select reason to report',
    peopleYouMayKnow:'People you may know', nearbyPeople:'People nearby',
    contactJoinedAlert:'Contact joined alert', whoCanFindMe:'Who can find me',
    clearSyncedContacts:'Clear synced contacts', contactAdded:'Contact added',
    contactDeleted:'Contact deleted', contactBlocked:'Contact blocked', contactUnblocked:'Contact unblocked',
    spamReported:'Report submitted', mergedSuccess:'Duplicates merged'
  };

  const bn = {
    chats:'চ্যাট', stories:'স্টোরি', calls:'কল', profile:'প্রোফাইল',
    settings:'সেটিংস', newChat:'নতুন আলাপ', search:'খুঁজুন অথবা নতুন চ্যাট শুরু করুন',
    unread:'অপঠিত', groups:'গ্রুপ', favorites:'প্রিয়',
    activeNow:'সক্রিয়', lastSeen:'শেষ দেখা', typing:'টাইপ করছে...',
    language:'ভাষা', editProfile:'প্রোফাইল এডিট', notifications:'নোটিফিকেশন',
    darkTheme:'ডার্ক থিম', privacy:'প্রাইভেসি ও নিরাপত্তা', linkedDevices:'সংযুক্ত ডিভাইস',
    signOut:'লগ আউট', about:'সম্পর্কে', phone:'ফোন', save:'পরিবর্তন সংরক্ষণ',
    calling:'কল হচ্ছে...', connecting:'ভিডিও সংযোগ হচ্ছে...', liveHd:'লাইভ এইচডি',
    back:'ফিরে যান', info:'তথ্য', searchContacts:'কন্টাক্ট খুঁজুন',
    members:'সদস্য', sharedFiles:'শেয়ার করা ফাইল', sharedPhotos:'শেয়ার করা ছবি',
    block:'ব্লক', chatLock:'চ্যাট লক', encryption:'এনক্রিপশন',
    disappearingMessages:'ক্ষয়শীল বার্তা', groupInfo:'গ্রুপ তথ্য',
    addToList:'লিস্টে যোগ করুন', clearChat:'চ্যাট মুছে ফেলুন', report:'রিপোর্ট',
    displayName:'ডিসপ্লে নাম', yourStory:'আপনার স্টোরি',
    sound:'শব্দ', vibration:'ভাইব্রেশন', pushNotifications:'পুশ নোটিফিকেশন',
    readReceipts:'পড়া নিশ্চিতকরণ', appLock:'অ্যাপ লক',
    endToEndEncryption:'এন্ড-টু-এন্ড এনক্রিপশন', endToEndEncrypted:'এন্ড-টু-এন্ড এনক্রিপ্টেড',
    messageTones:'বার্তার সুর', showPreview:'প্রিভিউ দেখান', showOnLockScreen:'লক স্ক্রিনে',
    soundWhenMessageArrives:'বার্তা এলে শব্দ চালু', clearAllMessages:'সব বার্তা মুছুন',
    reportContact:'এই কন্টাক্টটি রিপোর্ট করুন', photosAndVideos:'ছবি ও ভিডিও',
    fromGalleryOrCamera:'গ্যালারি বা ক্যামেরা থেকে', takePhotoVideo:'ছবি বা ভিডিও তুলুন',
    useYourCamera:'আপনার ক্যামেরা ব্যবহার করুন', document:'ডকুমেন্ট',
    pdfDocsAndFiles:'পিডিএফ, ডকুমেন্ট ও ফাইল', contact:'কন্টাক্ট',
    shareAContactCard:'কন্টাক্ট কার্ড শেয়ার করুন', location:'লোকেশন',
    sendYourLiveLocation:'আপনার লাইভ লোকেশন পাঠান', voiceNote:'ভয়েস নোট',
    recordAndSendANote:'নোট রেকর্ড করে পাঠান',
    profileUpdated:'প্রোফাইল সফলভাবে আপডেট হয়েছে', signedOut:'সাইন আউট হয়েছে (ডেমো)',
    draft:'ড্রাফট', scheduleMessage:'নির্ধারিত সময়ে বার্তা', sendSilently:'নীরবে পাঠান', remindMe:'মনে করিয়ে দিন', reminderSet:'রিমাইন্ডার সেট করা হয়েছে',
    contactsTab:'কন্টাক্ট', addContact:'কন্টাক্ট যোগ করুন', firstName:'নামের প্রথম অংশ', lastName:'নামের শেষ অংশ',
exportVcfDesc:'Selected contact details ভি কার্ড_details',
inviteFriendsShort:'অন deriv Friends-কে Quickgram-ে যোগ invite করুন',
    countryCode:'কান্ট্রি কোড', username:'ইউজারনেম', scanQr:'QR স্ক্যান করুন', myQr:'আমার QR কোড',
    inviteFriends:'আমন্ত্রণ জানান', syncContacts:'ফোনের কন্টাক্ট সিঙ্ক করুন',
    syncContactsDesc:'Quickgram-এ বন্ধুদের খুঁজুন', importVcf:'vCard ইমপোর্ট', exportVcf:'vCard এক্সপোর্ট',
    shareContact:'কন্টাক্ট শেয়ার করুন', mergeDuplicates:'ডুপ্লिकेट মার্জ করুন', inviteToQuickgram:'Quickgram-এ আমন্ত্রণ', exportVcfDesc:'Selected contact details ভি কার্ড_details',
    quickgramUser:'Quickgram ব্যবহারকারী', nonUser:'Quickgram-এ নেই', sortByName:'নাম অনুযায়ী',
    sortByRecent:'স্ট্যাটাস অনুযায়ী', allContacts:'সকল কন্টাক্ট', family:'পরিবার', friends:'বন্ধু',
    work:'কাজ', customNote:'ব্যক্তিগত নোট', addNote:'নোট যোগ করুন', customName:'কাস্টম নাম',
    birthday:'জন্মদিন', secretChat:'সিক্রেট চ্যাট', deleteContact:'কন্টাক্ট মুছুন',
    deleteContactConfirm:'কন্টাক্টটি মুছে ফেলবেন?', blockedContacts:'ব্লক করা কন্টাক্ট',
    blockContact:'কন্টাক্ট ব্লক করুন', unblockContact:'আনব্লক করুন', reportContactReason:'রিপোর্টের কারণ নির্বাচন করুন',
    peopleYouMayKnow:'পরিচিত হতে পারেন', nearbyPeople:'কাছাকাছি মানুষ',
    contactJoinedAlert:'কন্টাক্ট জয়েন নোটিফিকেশন', whoCanFindMe:'কে খুঁজে পাবে',
    clearSyncedContacts:'সিঙ্ক ডেটা মুছুন', contactAdded:'কন্টাক্ট যোগ হয়েছে',
    contactDeleted:'কন্টাক্ট মুছে ফেলা হয়েছে', contactBlocked:'কন্টাক্ট ব্লক করা হয়েছে', contactUnblocked:'কন্টাক্ট আনব্লক করা হয়েছে',
    spamReported:'রিপোর্ট সফল হয়েছে', mergedSuccess:'ডুপ্লিকেট মার্জ সম্পন্ন হয়েছে'
  };

  const es = {
    chats:'Chats', stories:'Historias', calls:'Llamadas', profile:'Perfil',
    settings:'Ajustes', newChat:'Nueva conversación', search:'Buscar o empezar un chat',
    unread:'No leídos', groups:'Grupos', favorites:'Favoritos',
    activeNow:'Activo ahora', lastSeen:'Últ. vez', typing:'escribiendo...',
    language:'Idioma', editProfile:'Editar perfil', notifications:'Notificaciones',
    darkTheme:'Tema oscuro', privacy:'Privacidad y seguridad', linkedDevices:'Dispositivos vinculados',
    signOut:'Cerrar sesión', about:'Acerca de', phone:'Teléfono', save:'Guardar cambios',
    calling:'Llamando...', connecting:'Conectando video...', liveHd:'En vivo HD',
    back:'Atrás', info:'Info', searchContacts:'Buscar contactos',
    members:'Miembros', sharedFiles:'Archivos compartidos', sharedPhotos:'Fotos compartidas',
    block:'Bloquear', chatLock:'Bloqueo del chat', encryption:'Cifrado',
    disappearingMessages:'Mensajes temporales', groupInfo:'Info del grupo',
    addToList:'Añadir a lista', clearChat:'Borrar chat', report:'Reportar',
    displayName:'Nombre de pila', yourStory:'Tu historia',
    sound:'Sonido', vibration:'Vibración', pushNotifications:'Notificaciones push',
    readReceipts:'Confirmación de lectura', appLock:'Bloqueo de la app',
    endToEndEncryption:'Cifrado de extremo a extremo', endToEndEncrypted:'Cifrado de extremo a extremo',
    messageTones:'Tonos de mensaje', showPreview:'Mostrar vista previa', showOnLockScreen:'En pantalla de bloqueo',
    profileUpdated:'Perfil actualizado con éxito', signedOut:'Sesión cerrada'
  };

  const fr = {
    chats:'Discussions', stories:'Histoires', calls:'Appels', profile:'Profil',
    settings:'Réglages', newChat:'Nouvelle discussion', search:'Rechercher ou démarrer un chat',
    unread:'Non lus', groups:'Groupes', favorites:'Favoris',
    activeNow:'En ligne', lastSeen:'Vu récemment', typing:'écrit...',
    language:'Langue', editProfile:'Modifier le profil', notifications:'Notifications',
    darkTheme:'Thème sombre', privacy:'Confidentialité et sécurité', linkedDevices:'Appareils liés',
    signOut:'Se déconnecter', about:'À propos', phone:'Téléphone', save:'Enregistrer',
    calling:'Appel en cours...', connecting:'Connexion vidéo...', liveHd:'HD en direct',
    back:'Retour', info:'Infos', searchContacts:'Rechercher un contact',
    members:'Membres', sharedFiles:'Fichiers partagés', sharedPhotos:'Photos partagées',
    block:'Bloquer', chatLock:'Verrouiller le chat', encryption:'Chiffrement',
    disappearingMessages:'Messages éphémères', groupInfo:'Infos du groupe',
    addToList:'Ajouter à une liste', clearChat:'Effacer le chat', report:'Signaler',
    displayName:'Nom affiché', yourStory:'Votre histoire',
    sound:'Son', vibration:'Vibrations', pushNotifications:'Notifications push',
    readReceipts:'Accusés de lecture', appLock:'Verrouillage de l\'app',
    endToEndEncryption:'Chiffrement de bout en bout', endToEndEncrypted:'Chiffré de bout en bout',
    messageTones:'Ton des messages', showPreview:'Afficher l\'aperçu', showOnLockScreen:'Sur l\'écran verrouillé',
    profileUpdated:'Profil mis à jour avec succès', signedOut:'Déconnecté (démo)'
  };

  const de = {
    chats:'Chats', stories:'Stories', calls:'Anrufe', profile:'Profil',
    settings:'Einstellungen', newChat:'Neue Unterhaltung', search:'Suchen oder neuen Chat starten',
    unread:'Ungelesen', groups:'Gruppen', favorites:'Favoriten',
    activeNow:'Jetzt aktiv', lastSeen:'Zuletzt gesehen', typing:'tippt...',
    language:'Sprache', editProfile:'Profil bearbeiten', notifications:'Benachrichtigungen',
    darkTheme:'Dunkelmodus', privacy:'Datenschutz & Sicherheit', linkedDevices:'Verknüpfte Geräte',
    signOut:'Abmelden', about:'Über', phone:'Telefon', save:'Änderungen speichern',
    calling:'Ruft an...', connecting:'Video verbinden...', liveHd:'Live HD',
    back:'Zurück', info:'Info', searchContacts:'Kontakte suchen',
    members:'Mitglieder', sharedFiles:'Gestellte Dateien', sharedPhotos:'Gestellte Fotos',
    block:'Sperren', chatLock:'Chat sperren', encryption:'Verschlüsselung',
    disappearingMessages:'Verschwindende Nachrichten', groupInfo:'Gruppeninfo',
    addToList:'Zur Liste hinzufügen', clearChat:'Chat leeren', report:'Melden',
    displayName:'Anzeigename', yourStory:'Deine Story',
    sound:'Ton', vibration:'Vibration', pushNotifications:'Push-Benachrichtigungen',
    readReceipts:'Lesebestätigungen', appLock:'App-Sperre',
    endToEndEncryption:'Ende-zu-Ende-Verschlüsselung', endToEndEncrypted:'Ende-zu-Ende-verschlüsselt',
    messageTones:'Nachrichtenton', showPreview:'Vorschau anzeigen', showOnLockScreen:'Auf dem Sperrbildschirm',
    profileUpdated:'Profil erfolgreich aktualisiert', signedOut:'Abgemeldet'
  };

  const hi = {
    chats:'चैट', stories:'स्टोरीज़', calls:'कॉल', profile:'प्रोफ़ाइल',
    settings:'सेटिंग्स', newChat:'नई बातचीत', search:'खोजें या नया चैट शुरू करें',
    unread:'अपठित', groups:'समूह', favorites:'पसंदीदा',
    activeNow:'अभी सक्रिय', lastSeen:'पिछली बार देखा', typing:'टाइप कर रहा है...',
    language:'भाषा', editProfile:'प्रोफ़ाइल संपादित करें', notifications:'सूचनाएँ',
    darkTheme:'डार्क थीम', privacy:'गोपनीयता और सुरक्षा', linkedDevices:'लिंक किए डिवाइस',
    signOut:'साइन आउट', about:'विषय', phone:'फ़ोन', save:'परिवर्तन सहेजें',
    calling:'कॉल हो रहा है...', connecting:'वीडियो जुड़ रहा है...', liveHd:'लाइव HD',
    back:'वापस', info:'जानकारी', searchContacts:'संपर्क खोजें',
    members:'सदस्य', sharedFiles:'साझा फ़ाइलें', sharedPhotos:'साझा फ़ोटो',
    block:'ब्लॉक', chatLock:'चैट लॉक', encryption:'एनक्रिप्शन',
    disappearingMessages:'खत्म होने वाले संदेश', groupInfo:'समूह जानकारी',
    addToList:'सूची में जोड़ें', clearChat:'चैट साफ़ करें', report:'रिपोर्ट करें',
    displayName:'प्रदर्शित नाम', yourStory:'आपकी स्टोरी',
    sound:'ध्वनि', vibration:'वाइब्रेशन', pushNotifications:'पुश सूचनाएँ',
    readReceipts:'पढ़ने की पुष्टि', appLock:'ऐप लॉक',
    endToEndEncryption:'एंड-टू-एंड एनक्रिप्शन', endToEndEncrypted:'एंड-टू-एंड एन्क्रिप्टेड',
    messageTones:'संदेश की ध्वनि', showPreview:'पूर्वावलोकन दिखाएँ', showOnLockScreen:'लॉक स्क्रीन पर',
    profileUpdated:'प्रोफ़ाइल सफलतापूर्वक अपडेट हुई', signedOut:'साइन आउट हुआ (डेमो)'
  };

  const ar = {
    chats:'المحادثات', stories:'القصص', calls:'المكالمات', profile:'الملف الشخصي',
    settings:'الإعدادات', newChat:'محادثة جديدة', search:'ابحث أو ابدأ محادثة',
    unread:'غير مقروء', groups:'المجموعات', favorites:'المفضلة',
    activeNow:'نشط الآن', lastSeen:'شوهد آخر مرة', typing:'يكتب...',
    language:'اللغة', editProfile:'تحرير الملف الشخصي', notifications:'الإشعارات',
    darkTheme:'الوضع الداكن', privacy:'الخصوصية والأمان', linkedDevices:'الأجهزة المرتبطة',
    signOut:'تسجيل الخروج', about:'حول', phone:'الهاتف', save:'حفظ التغييرات',
    calling:'جارٍ الاتصال...', connecting:'جارٍ الاتصال بالفيديو...', liveHd:'مباشر HD',
    back:'رجوع', info:'معلومات', searchContacts:'بحث في جهات الاتصال',
    members:'الأعضاء', sharedFiles:'الملفات المشتركة', sharedPhotos:'الصور المشتركة',
    block:'حظر', chatLock:'قفل الدردشة', encryption:'التشفير',
    disappearingMessages:'رسائل مؤقتة', groupInfo:'معلومات المجموعة',
    addToList:'إضافة إلى القائمة', clearChat:'مسح الدردشة', report:'إبلاغ',
    displayName:'الاسم المعروض', yourStory:'قصتك',
    sound:'الصوت', vibration:'الاهتزاز', pushNotifications:'إشعارات فورية',
    readReceipts:'إيصالات القراءة', appLock:'قفل التطبيق',
    endToEndEncryption:'تشفير من طرف إلى طرف', endToEndEncrypted:'مشفر من طرف إلى طرف',
    messageTones:'نغمات الرسائل', showPreview:'عرض المعاينة', showOnLockScreen:'على شاشة القفل',
    profileUpdated:'تم تحديث الملف الشخصي بنجاح', signedOut:'تم تسجيل الخروج (تجريبي)'
  };

  const zh = {
    chats:'聊天', stories:'动态', calls:'通话', profile:'个人资料',
    settings:'设置', newChat:'新对话', search:'搜索或发起新聊天',
    unread:'未读', groups:'群组', favorites:'收藏',
    activeNow:'在线', lastSeen:'最后在线', typing:'正在输入...',
    language:'语言', editProfile:'编辑资料', notifications:'通知',
    darkTheme:'深色主题', privacy:'隐私与安全', linkedDevices:'已链接设备',
    signOut:'退出登录', about:'关于', phone:'电话', save:'保存更改',
    calling:'来电中...', connecting:'视频连接中...', liveHd:'高清直播',
    back:'返回', info:'信息', searchContacts:'搜索联系人',
    members:'成员', sharedFiles:'共享文件', sharedPhotos:'共享照片',
    block:'拉黑', chatLock:'锁定聊天', encryption:'加密',
    disappearingMessages:'限时消息', groupInfo:'群组信息',
    addToList:'添加到列表', clearChat:'清除聊天', report:'举报',
    displayName:'显示名称', yourStory:'你的动态',
    sound:'声音', vibration:'振动', pushNotifications:'推送通知',
    readReceipts:'已读回执', appLock:'应用锁',
    endToEndEncryption:'端到端加密', endToEndEncrypted:'已端到端加密',
    messageTones:'提示音', showPreview:'显示预览', showOnLockScreen:'锁屏上',
    profileUpdated:'个人资料更新成功', signedOut:'已退出（演示）'
  };

  const ja = {
    chats:'チャット', stories:'ストーリー', calls:'通話', profile:'プロフィール',
    settings:'設定', newChat:'新しい会話', search:'検索または新しいチャット',
    unread:'未読', groups:'グループ', favorites:'お気に入り',
    activeNow:'オンライン', lastSeen:'最終ログイン', typing:'入力中...',
    language:'言語', editProfile:'プロフィール編集', notifications:'通知',
    darkTheme:'ダークテーマ', privacy:'プライバシーとセキュリティ', linkedDevices:'リンク済みデバイス',
    signOut:'ログアウト', about:'概要', phone:'電話', save:'変更を保存',
    calling:'通話中...', connecting:'ビデオ接続中...', liveHd:'ライブHD',
    back:'戻る', info:'情報', searchContacts:'連絡先を検索',
    members:'メンバー', sharedFiles:'共有ファイル', sharedPhotos:'共有写真',
    block:'ブロック', chatLock:'チャットロック', encryption:'暗号化',
    disappearingMessages:'消えるメッセージ', groupInfo:'グループ情報',
    addToList:'リストに追加', clearChat:'チャットを削除', report:'通報',
    displayName:'表示名', yourStory:'あなたのストーリー',
    sound:'サウンド', vibration:'バイブレーション', pushNotifications:'プッシュ通知',
    readReceipts:'既読通知', appLock:'アプリロック',
    endToEndEncryption:'エンドツーエンド暗号化', endToEndEncrypted:'エンドツーエンド暗号化済み',
    messageTones:'メッセージ音', showPreview:'プレビュー表示', showOnLockScreen:'ロック画面上で',
    profileUpdated:'プロフィールを更新しました', signedOut:'ログアウトしました（デモ）'
  };

  const ru = {
    chats:'Чаты', stories:'Истории', calls:'Звонки', profile:'Профиль',
    settings:'Настройки', newChat:'Новый разговор', search:'Поиск или новый чат',
    unread:'Непрочитанные', groups:'Группы', favorites:'Избранное',
    activeNow:'В сети', lastSeen:'Был(а) недавно', typing:'печатает...',
    language:'Язык', editProfile:'Изменить профиль', notifications:'Уведомления',
    darkTheme:'Тёмная тема', privacy:'Приватность и безопасность', linkedDevices:'Подключённые устройства',
    signOut:'Выйти', about:'О себе', phone:'Телефон', save:'Сохранить',
    calling:'Звонок...', connecting:'Подключение видео...', liveHd:'Live HD',
    back:'Назад', info:'Инфо', searchContacts:'Поиск контактов',
    members:'Участники', sharedFiles:'Общие файлы', sharedPhotos:'Общие фото',
    block:'Заблокировать', chatLock:'Блокировка чата', encryption:'Шифрование',
    disappearingMessages:'Исчезающие сообщения', groupInfo:'Информация о группе',
    addToList:'Добавить в список', clearChat:'Очистить чат', report:'Пожаловаться',
    displayName:'Отображаемое имя', yourStory:'Ваша история',
    sound:'Звук', vibration:'Вибрация', pushNotifications:'Push-уведомления',
    readReceipts:'Отметки о прочтении', appLock:'Блокировка приложения',
    endToEndEncryption:'Сквозное шифрование', endToEndEncrypted:'Сквозное шифрование',
    messageTones:'Звуки сообщений', showPreview:'Показывать предпросмотр', showOnLockScreen:'На экране блокировки',
    profileUpdated:'Профиль успешно обновлён', signedOut:'Вы вышли (демо)'
  };

  // languages without dedicated translation fall back to English
  const t = { en, bn, es, fr, de, hi, ar, zh, ja, ru,
    pt:{}, tr:{}, ko:{}, it:{}, fa:{}, ur:{}, id:{}, th:{}, vi:{}, pl:{}, sv:{}, nl:{}, uk:{}, he:{} };

  // every language offered in the language settings
  const langs = [
    {id:'en', n:'English'}, {id:'bn', n:'বাংলা'}, {id:'es', n:'Español'},
    {id:'fr', n:'Français'}, {id:'de', n:'Deutsch'}, {id:'hi', n:'हिन्दी'},
    {id:'ar', n:'العربية'}, {id:'zh', n:'中文'}, {id:'ja', n:'日本語'},
    {id:'ru', n:'Русский'}, {id:'pt', n:'Português'}, {id:'tr', n:'Türkçe'},
    {id:'ko', n:'한국어'}, {id:'it', n:'Italiano'}, {id:'fa', n:'فارسی'},
    {id:'ur', n:'اردو'}, {id:'id', n:'Bahasa Indonesia'}, {id:'th', n:'ไทย'},
    {id:'vi', n:'Tiếng Việt'}, {id:'pl', n:'Polski'}, {id:'sv', n:'Svenska'},
    {id:'nl', n:'Nederlands'}, {id:'uk', n:'Українська'}, {id:'he', n:'עברית'}
  ];

  const state = {
    me, contacts, suggestedContacts, conversations, unread, stories, sharedFiles,
    activeId:null, activeTab:'all', search:'', lang:'en', theme:'dark',
    t, langs,
    contactSyncEnabled:false,
    customNicknames:{},
    notes:{},
    notifications:{push:true,sound:true,vibration:false,quiet:false},
    privacy:{encryption:true,verification:true,appLock:false,readReceipts:true},
    linkedDevices:[
      {id:'this',name:'This device',detail:'Active now'}
    ],
    _drafts:{},
    // auto-replies pool for the simulation
    autoReplies:[
      "That sounds great!", "Haha, totally agree.", "Let me check and get back to you.",
      "Sent! Give it a look.", "Nice — thanks for the update.", "On it now.",
      "Love that. ", "Sure, works for me.", "Can you send the file?", "Perfect timing.",
      "I'll take a look after lunch.", "This is looking really polished."
    ]
  };

  function persist(){
    try{
      localStorage.setItem(STORE, JSON.stringify({
        activeId:state.activeId, lang:state.lang, theme:state.theme,
        contactSyncEnabled:state.contactSyncEnabled,
        blockedIds:(state.contacts||[]).filter(c=>c.blocked).map(c=>c.id),
        customNicknames:state.customNicknames||{},
        notes:state.notes||{},
        contacts:state.contacts,
        conversations:state.conversations,
        stories:state.stories,
        notifications:state.notifications,
        privacy:state.privacy,
        linkedDevices:state.linkedDevices,
        me:state.me
      }));
    }catch(e){}
  }
  function load(){
    try{
      const s = JSON.parse(localStorage.getItem(STORE));
      if(s){
        if(s.activeId && state.conversations[s.activeId]) state.activeId = s.activeId;
        if(s.lang && state.t[s.lang] !== undefined) state.lang = s.lang;
        if(s.theme && ['dark','light','auto'].indexOf(s.theme)>-1) state.theme = s.theme;
        if(s.contactSyncEnabled !== undefined) state.contactSyncEnabled = s.contactSyncEnabled;
        if(s.customNicknames) state.customNicknames = s.customNicknames;
        if(s.notes) state.notes = s.notes;
        if(Array.isArray(s.contacts)&&s.contacts.length) state.contacts=s.contacts;
        if(Array.isArray(s.blockedIds)){
          state.contacts.forEach(c=>{ c.blocked=s.blockedIds.includes(c.id); });
        }
        if(s.conversations&&typeof s.conversations==='object') Object.assign(state.conversations,s.conversations);
        if(Array.isArray(s.stories)&&s.stories.length) state.stories=s.stories;
        if(s.notifications&&typeof s.notifications==='object') Object.assign(state.notifications,s.notifications);
        if(s.privacy&&typeof s.privacy==='object') Object.assign(state.privacy,s.privacy);
        if(Array.isArray(s.linkedDevices)) state.linkedDevices=s.linkedDevices;
        if(s.me&&typeof s.me==='object') Object.assign(state.me,s.me);
      }
    }catch(e){}
  }

  window.QG = {
    state, persist, load, GRADS, IMG,
    initials(name){ return name.split(' ').slice(0,2).map(w=>w[0]).join('').toUpperCase(); },
    now(){ const d=new Date(); let h=d.getHours(); const ap=h>=12?'PM':'AM'; h=h%12||12; return h+':'+String(d.getMinutes()).padStart(2,'0')+' '+ap; }
  };
  QG.load();
})();
