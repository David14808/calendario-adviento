// js/data.js
const CALENDAR_CONFIG = {
    title: "31 Días Contigo",
    subtitle: "Cada día guarda algo distinto. Vuelve mañana para descubrir el siguiente.",
    targetMonth: 11, // 11 = Diciembre
    unlockAllForTesting: false
};

const DAYS_DATA = [
    {
        day: 1,
        type: "audio",
        title: "Para empezar diciembre",
        mediaUrl: "assets/audioUno.mp3",
        message: "Quería que lo primero que escucharas fuera mi voz explicándote el que es esto Nicollita.",
        dateLabel: "1 de Diciembre"
    },
    {
        day: 2,
        type: "link",
        title: "La canción de hoy",
        linkText: "Escuchar en Spotify",
        linkUrl: "https://open.spotify.com/track/3OjVagLjye1BVTSEPeC0et?si=h35FwDKNSc2P-o9D7iK6Sw&utm_source=whatsapp&sci=spotify%3Acard-config%3A1IhMvvCLFVKHQBQ6lBx6LB",
        message: "Hoy disfruta de esta cancion que nos marco por mucho tiempo jiji.",
        dateLabel: "2 de Diciembre"
    },
    {
        day: 3,
        type: "coupon",
        title: "Cuponcito",
        couponCode: "Paseito-03",
        couponDetail: "Hoy es un cupon para ir a comer un heladito donde tu quieras y como siempre con mucho y mucho amor mi Nicollita",
        message: "Úsalo hoy mismo o guárdalo para cuando necesites subir el ánimo.",
        dateLabel: "3 de Diciembre"
    },
    {
        day: 4,
        type: "letter",
        featured: true,
        title: "Una carta para ti",
        dateLabel: "4 de Diciembre ★",
        calligraphy: true,
        noteBody: "Mi Nicollita,\n\nHoy Nicollita es una carta y una carta para decirte perdon, la he embarrado y no soporto ahora que no puedo besarte, no puedo tratarte como mi novia, me duele pero es lo que me gane, pero no importa porque sin importa que voy a luchar por ti y a decirte que voy a mejorar, voy a hacerle con toda para poder estar otra vez a tu ladito, para que vuelvas a confiar en mi, para que veas que puedo ser tu hombre, aunque se que no puedo arreglar nada con palabras lo hare con echos.\n\nEsta es la parte bonita en la que te recuerdo que cada que veo tus ojitos me derrito y me muero, me muero y es por amor, por que no importa que hay pasado que hayamos vivido, cuanto hayamos pasado, me sigues encantando y sigo muy enamorado de ti, sigo tragado de cachetes, de la mujer tan chimba que eres, tambien te digo que estoy orgulloso y sabes que eres mi ejemplo a seguir, Nicollita Davidsito aun se muere por ti y te va a recuperar por que te ama como no imaguinas.\n\nCon todo mi Amor,\nDavidsito"
    },
    {
        day: 5,
        type: "photo",
        title: "Un collage de nostros y este tiempo",
        mediaUrl: "assets/Dia5.png",
        message: "Tenemos muchas fotos y todas las que veas te traeran un recuerdo especial.",
        dateLabel: "5 de Diciembre"
    },
    {
        day: 6,
        type: "note",
        title: "Cosas que admiro de ti",
        noteBody: "1. Tu forma de saber resolver todo apesar de los dias que son pesados, siemrpe sabes como solucionar todo.\n2. Cómo haces que todos los planes sean divertidos, podemos ir caminando y siempre sera divertido, mejoras mis dias siempre.\n3. La paz que me das cuando estamos juntos.\n4. Como siempre eres preciosa, no se como le haces para ser siempre tan linda, sin importar como estes despidnada o recien levantada siempre estas preciosa.\n\nLa lista podria ser infinita pero lo que te digo es que eres la mejor en todo lo que haces y que sin importar que siempre estare orgulloso de ti, te admiro y siempre quiero estar a tu ladido.",
        message: "Te lo escribon para que lo recuerdes siempre mi niña.",
        dateLabel: "6 de Diciembre"
    },
    {
        day: 7,
        featured: true, // NOCHE DE VELITAS
        type: "coupon",
        title: "Noche de Velitas",
        couponCode: "VELITAS-07",
        couponDetail: "Valido para prender una velita juntos y pedir un deseo juntos mi vida.",
        message: "Hoy prendemos una velita por todo lo bonito que hemos construido y lo que viene juntos Nicollita.",
        dateLabel: "7 de Diciembre ★"
    },
    {
        day: 8,
        type: "video",
        title: "Un recuerdo en movimiento",
        mediaUrl: "assets/video.mp4",
        message: "Un bonito recuerdo lindo de tantos tan bonitos que tenemos.",
        dateLabel: "8 de Diciembre"
    },
    {
        day: 9,
        type: "link",
        title: "Nuestra playlist",
        linkText: "Abrir Playlist",
        linkUrl: "https://open.spotify.com/playlist/356PqIWjhcmrGaI3cYxetC?si=C5-99xIUQqa4ZUYCH-IsVg&utm_source=copy-link&pi=1BEOR-RWTI65h&sci=spotify%3Acard-config%3A3Yto4A5ZzajlaRRapWPRrn",
        message: "Recuerdas nuestra playlist hoy te la dejo para que recuerdes nuestros momentos evhadnon chismesito en la moto, la idea es volver a escucharla y disfrutar otra vez esos momentos.",
        dateLabel: "9 de Diciembre"
    },
    {
        day: 10,
        type: "audio",
        title: "Estoy orgulloso de ti",
        mediaUrl: "assets/audioDiez.mp3",
        message: "Un audio pararecordate quien eres.",
        dateLabel: "10 de Diciembre"
    },
    {
        day: 11,
        type: "coupon",
        title: "Tarde de películas con tu mi niña",
        couponCode: "CINE-11",
        couponDetail: "Bueno mi amor te propongo una tarde de pelis, tu escoges la peli o si quiers hacer maraton tu lo escoges mi vida",
        message: "El que se duerma es gay jajaja.",
        dateLabel: "11 de Diciembre"
    },
    {
        day: 12,
        type: "note",
        title: "Para los días pesados",
        noteBody: "Mi Nicollita,\n\nHoy te dejo esta notica se que hay dias duros en los que sientes que no puedes con mas, pero hay que bocas que callar y seguir adelante, no importa la circunstancia ni el problema, tu apoyo siemrpre estara aca una note simple pero pa recordarte que puedes con todo y eres la mejor mi amor.\n\nVe a tu ritmo, respira con calma y recuerda lo fuerte y capaz que eres, incluso en los días en que sientas que te cuesta más. Aquí estoy para acompañarte, con amor y con ganas de que hoy tengas un respiro.\n\nTe amo mucho,\nDavidsito",
        message: "Un pequeño abrazo en forma de palabras para cuando lo necesites.",
        dateLabel: "12 de Diciembre"
    },
    {
        day: 13,
        type: "coupon",
        title: "Noche de alumbrados con tu",
        couponCode: "LUCES-13",
        couponDetail: "Valido para una noche de lucesitas por tabogo con tu mi amor, pasarla rico y nuestro primero diciembre juntos.",
        message: "la vamos a pasar rico ese dia y enamorte por que te amo.",
        dateLabel: "13 de Diciembre"
    },
    {
        day: 14,
        type: "photo",
        title: "La noche se puso bonita pero no tanto como tu.",
        mediaUrl: "assets/estelar.png",
        message: "Hoy te traigo algo distinto y tal vez raro pero el día que nos conocimos el cielo estaba asi de lindo pero no tan lindo como mi morenita de blusa moradita y ojitos lindos.",
        dateLabel: "14 de Diciembre"
    },
    {
        day: 15,
        type: "link",
        title: "Sube el volumen",
        linkText: "Asi o mas claro que te amo",
        linkUrl: "https://open.spotify.com/track/34uRvdcZY4MOPxUWW15E4h?si=MkAWyHRrRwyZX3rJJfIp-g&utm_source=copy-link&sci=spotify%3Acard-config%3A5rjJo0lTbEU7Q8Br4KEWG1",
        message: "Esta es para que recuerdes que te amo y no se como explicarte todo lo que siento mi niña.",
        dateLabel: "15 de Diciembre"
    },
    {
        day: 16,
        type: "sunflowers",
        title: "Unos girasoles para ti 🌻",
        message: "Hoy a mitad de mes te quiero dar este ramito de girasoles, se que te gustan y prontico saldra de la pantalla re amo,\nEres el amor de mi vida.\nDavidsito.",
        dateLabel: "16 de Diciembre"
    },
    {
        day: 17,
        type: "coupon",
        title: "Masajito Nicollitaa",
        couponCode: "RELAX-17",
        couponDetail: "Valido para un masaje relajante con todos los poderes y sin excusas.",
        message: "Se redime cuando lo necesites mi amor y valido para dos masajitos.",
        dateLabel: "17 de Diciembre"
    },
    {
        day: 18,
        type: "note",
        title: "Un día duro",
        noteBody: "Se que es un dia duro por que inicias una nueva etepa y se que sera para bien, no tienes que ponerte triste ni creer que vas a decaer vas a lograr mucho porque tambien se lo fuerte que eres, te amo y estare a tu lado en este proceso tan grande que vas a lograr, eres la mejor y el limite es el cielo mi niña.",
        message: "No estaras sola nunca mi amor.",
        dateLabel: "18 de Diciembre"
    },
    {
        day: 19,
        type: "invite",
        title: "Una invitacion para ver Doomsday",
        inviteBadge: "INVITACIÓN ESPECIAL • CINE",
        inviteMovie: "Avengers: Doomsday",
        invitePlan: "Palomitas, besos en el cine y tu compañía",
        noteBody: "Hoy si todo sale como lo planee vamos a ir a ver la peli mi amor y me da mucha alegria porque contigo vi spider-man y es bonito compartir estas cosas a tu ladito te amo y vamos por nuestro plan favorito palomitas y besos en el cine jiji.",
        message: "Gracias por estar a mi ladito.",
        dateLabel: "19 de Diciembre"
    },
    {
        day: 20,
        type: "photo",
        title: "Tu y solo tu",
        mediaUrl: "assets/nicollita.jpg",
        message: "Esta eres tu mi amor asi en toda hermosa, divertida, especial, unica eres unica en todos loas aspectos mi amor y eso te hace especial, nunca me voy a cansar de decirte lo especial que eres y sobre todo lo orgulloso que estoy de ti, lo enamorado que estoy de ti, te amo y siemrpre quiero verte asi, con alegria, sinedo unica, siendo tu como siempre sin importar que mi amor, con tus alas vas a llegar muy lejos, algo que me han dicho toda la vida es que el cielo es el limite pero no tu limite, sin importqr que vas a llegar lejos, vas a tener todo eso que quieres tu mi amor, todo eso que te propongas lo vas a lograr, perdon si repito esto mucho pero es que eres unica en este mundo y nada ni nadie podra contigo mi vida.",
        dateLabel: "20 de Diciembre"
    },
    {
        day: 21,
        type: "link",
        title: "Una cancion por que sabes bien que te amoo",
        linkText: "Reproducir ahora",
        linkUrl: "https://open.spotify.com/track/4CYeId6mLAasOb6o0NCz4Y?si=spRC3wt5TXSTPn6ww5m2bA&utm_source=copy-link",
        message: "Para el camino y te desestreses y pienses en mi te amo nicollita.",
        dateLabel: "21 de Diciembre"
    },
    {
        day: 22,
        type: "draw",
        title: "Pinta algo para desestresarte",
        dateLabel: "22 de Diciembre",
        message: "Puedes pintar o que tu quieras y cuando termines le das al botoncito de guardar y se descargara, puedes dibujar las veces que quieras y lo que quieras mi amor te amooo."
    },
    {
        day: 23,
        type: "postcard",
        title: "C que mas por mas",
        dateLabel: "23 de Diciembre",
        postcardStamp: "23 · DIC",
        postcardFrom: "Para la mujer de mi vida",
        noteBody: "Hoy estamos a un dia de navidad y me alegra que lo voy a compartir contigo, mas que todo y este año lo he repetido mucho pero estoy muy orgulloso de ti, todo lo que te has propuesto lo has cumplido, tienes el examen y ha sido por tu meritos, de que todo llega en si momento, los tiempo de Dios son perfectos, vas por mucho mas y lo vas a lograr todo, todo sera para ti, vas a lograr mucho esto es el inicio de muchas cosas que vas a lograr mi amor, te amo ve por mas que vas a lograr todo mi amor"
    },
    {
        day: 24,
        type: "constellation",
        featured: true,
        title: "Constelación de navidad",
        dateLabel: "24 de Diciembre ★",
        finalTitle: "Llegó la Merry Christmas",
        noteBody: "Llegamos a la medianoche.\n\nGracias por cada momento de este año. Que lo que viene nos encuentre juntos, unidos y con ganas de seguir los dos siempre y para siempre mi amor.",
        stars: [
            { label: "07:00", unlockAt: "2026-12-24T07:00:00", text: "Hoy es 24 y no se como inicar esto, solo que sera un lindo dia por que sera a tu ladito" },
            { label: "12:00", unlockAt: "2026-12-24T12:00:00", text: "Mitad del día: ya huele a navidad, ya casi y solo dire que te amo" },
            { label: "19:00", unlockAt: "2026-12-24T19:00:00", text: "Ya es de noche y a esta hora ya estoy a tu ladito, espero te quedes siempre" },
            { label: "21:00", unlockAt: "2026-12-24T21:00:00", text: "A pocas horas de los campanazos y espero compartir contigo mucho mas y mas mi niña" },
            { label: "00:00", unlockAt: "2026-12-25T00:00:00", text: "Meida noche y con esto nuestra primera navidad, te amare toda la vida gracias por estar a mi ladito mi vida" }
        ]
    },
    {
        day: 25,
        type: "note",
        featured: true,
        calligraphy: false,
        title: "Edición Especial: ¡Feliz Navidad!",
        dateLabel: "25 de Diciembre ★",
        noteBody: "ÚLTIMA HORA · 00:00\n\nSe confirma oficialmente que este día llegó cargado de abrazos pendientes, besos con amor y ante todo compañia contigo que es la mejor.\n\"Gracias por haber compartido conmigo tanto tiempo te amo y estar conmigo en las buenas, en las malas y en las peores, te amo y siempre te amare que este sea el primer de muchos años.\"\nFeliz navidad amor de mi vida"
    },
    {
        day: 26,
        type: "coupon",
        title: "Día de cero obligaciones",
        couponCode: "CHILL-26",
        couponDetail: "Vale por pedir domicilio de lo que quieras y quedarnos descansando todo el día.",
        message: "Después del 24 nos merecemos esto.",
        dateLabel: "26 de Diciembre"
    },
    {
        day: 27,
        type: "link",
        title: "La ultima del año",
        linkText: "Escuchar tema",
        linkUrl: "https://open.spotify.com/track/3AS2NiyobOcS454xthOByC?si=gZXbpYyhTSOBc9-G4qKnCA&utm_source=copy-link",
        message: "Tu tienes algo que me atrapa mi amor.",
        dateLabel: "27 de Diciembre"
    },
    {
        day: 28,
        type: "audio",
        title: "Gracias por este año",
        mediaUrl: "assets/patu.mp3",
        message: "Un audio sincero cerrando diciembre.",
        dateLabel: "28 de Diciembre"
    },
    {
        day: 29,
        type: "starhunt",
        title: "Caza de Luces",
        dateLabel: "29 de Diciembre",
        gameGoal: 10,
        gameDuration: 25,
        gamePhrases: [
            "Tienes la risa mas bonita de este mundo.",
            "Lo mejor es ver tus cachetes todos los dias.",
            "Lo mejor es siempre estar a tu ladito.",
            "El te amo siempre sera lo mas puro y grande que siento por ti.",
            "Lo mejor es verte y besarte una y mil veces."
        ],
        finalTitle: "Premio del Día 29",
        noteBody: "una oblea bien rica para compartir contigo ese sera tu premio y ante todo un beso y un abrazote con mucho amor." 
    },
    {
        day: 30,
        type: "vault",
        title: "La caja fuerte de enero",
        dateLabel: "30 de Diciembre",
        vaultCode: "4917", // Cambia estos 4 dígitos por la clave que quieras
        vaultHints: [
            "Dígito 1: El numero de la primera vez que nos vimos",
            "Dígito 2: El dia que te pedi que fueras mi novia en santa",
            "Dígito 3: En estas ultimas dos van",
            "Dígito 4: el dia que fuimos al airbnb por primera vez"
        ],
        couponCode: "ENERO-30",
        couponDetail: "Un comodín abierto para cualquier plan que quieras hacer en enero. Tú mandas.",
        noteBody: "Caja abierta, Nicollita.\n\nGuarda este código y úsalo cuando quieras para el plan de enero que más te provoque.",
        message: "Te amoooooooo"
    },
    {
        day: 31,
        dateLabel: "31 de Diciembre ★",
        title: "El brindis de medianoche",
        featured: true,
        calligraphy: true,
        type: "finale",
        finaleBadge: "RITUAL DE MEDIANOCHE • 31 DIC",
        finalePhotoUrl: "assets/diaa.jpg",
        finaleQuote: "No es solo que acabe el año; es que empieza otro contigo.",
        capsules: [
            { label: "Lo mejor", text: "Fue haberte conocido y haber compartido todo contigo" },
            { label: "Lo que guardo", text: "Todos esos beos y tu sonrisita linda" },
            { label: "Lo que viene", text: "Muchos viajes, abrazos y mas tiempo contigo mi vida" }
        ],
        wishPrompt: "Escribe aquí tu deseo en silencio y suéltalo al cielo...",
        noteBody: "Gracias por este año entero.\nSi llegaste hasta aquí, ya sabes que no hay cierre sin ti.",
        couponCode: "AÑO-NUEVO-31",
        couponDetail: "Pase libre a una noche elegida por ti (cena, mirador o plan sorpresa) en enero."
    }
];