require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Admin = require('./models/Admin');
const Tour = require('./models/Tour');
const Destination = require('./models/Destination');
const Booking = require('./models/Booking');
const Gallery = require('./models/Gallery');
const Testimonial = require('./models/Testimonial');
const WebsiteSettings = require('./models/WebsiteSettings');
const HomepageContent = require('./models/HomepageContent');
const ContactMessage = require('./models/ContactMessage');
const Media = require('./models/Media');

const L = (en, fr, de, ar) => ({ en, fr, de, ar });

const IMG = {
  hero1: 'https://images.unsplash.com/photo-1509316785289-025f5b846b35?auto=format&fit=crop&w=2000&q=80',
  hero2: 'https://images.unsplash.com/photo-1542401886-65d6c61db217?auto=format&fit=crop&w=2000&q=80',
  hero3: 'https://images.unsplash.com/photo-1489493585363-d69421e0edd3?auto=format&fit=crop&w=2000&q=80',
  merzouga: 'https://images.unsplash.com/photo-1509316785289-025f5b846b35?auto=format&fit=crop&w=1600&q=80',
  zagora: 'https://images.unsplash.com/photo-1473580044384-7ba9967e16a0?auto=format&fit=crop&w=1600&q=80',
  marrakech: 'https://images.unsplash.com/photo-1597212618440-806262de4f6b?auto=format&fit=crop&w=1600&q=80',
  fes: 'https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=1600&q=80',
  camp: 'https://images.unsplash.com/photo-1523805009345-7448845a9e53?auto=format&fit=crop&w=1600&q=80',
  camel: 'https://images.unsplash.com/photo-1452022582947-b521d8779ab6?auto=format&fit=crop&w=1600&q=80',
  stars: 'https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?auto=format&fit=crop&w=1600&q=80',
  dunes: 'https://images.unsplash.com/photo-1682687220742-aba13b6e50ba?auto=format&fit=crop&w=1600&q=80',
  tea: 'https://images.unsplash.com/photo-1571934811356-5cc061b6821f?auto=format&fit=crop&w=1600&q=80',
  atlas: 'https://images.unsplash.com/photo-1489749798305-4fea3ae63d43?auto=format&fit=crop&w=1600&q=80',
  kasbah: 'https://images.unsplash.com/photo-1539020140153-e479b8c22e70?auto=format&fit=crop&w=1600&q=80',
  about: 'https://images.unsplash.com/photo-1523805009345-7448845a9e53?auto=format&fit=crop&w=1600&q=80',
  banner: 'https://images.unsplash.com/photo-1509316785289-025f5b846b35?auto=format&fit=crop&w=1800&q=80',
  guest1: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80',
  guest2: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
  guest3: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=400&q=80',
  guest4: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
};

function daysFromNow(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(8, 0, 0, 0);
  return date;
}

async function seed() {
  await connectDB();

  await Promise.all([
    Admin.deleteMany({}),
    Tour.deleteMany({}),
    Destination.deleteMany({}),
    Booking.deleteMany({}),
    Gallery.deleteMany({}),
    Testimonial.deleteMany({}),
    WebsiteSettings.deleteMany({}),
    HomepageContent.deleteMany({}),
    ContactMessage.deleteMany({}),
    Media.deleteMany({}),
  ]);

  await Admin.create({
    name: process.env.ADMIN_NAME || 'Idris ait ahmed',
    email: process.env.ADMIN_EMAIL || 'idris@goldendesertravels.com',
    password: process.env.ADMIN_PASSWORD || 'Admin123',
    role: 'superadmin',
    phone: '+212 600 000 000',
    jobTitle: 'Founder & Admin',
    bio: 'Leading Golden Desert Travels and the guest experience across Morocco.',
    photo: { url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80' },
  });

  const destinations = await Destination.insertMany([
    {
      name: L('Merzouga & Erg Chebbi', 'Merzouga et Erg Chebbi', 'Merzouga & Erg Chebbi', 'مرزوكة وعرق الشبي'),
      slug: 'merzouga-erg-chebbi',
      region: L('Sahara, Southeast Morocco', 'Sahara, sud-est du Maroc', 'Sahara, Südostmarokko', 'الصحراء، جنوب شرق المغرب'),
      shortDescription: L(
        'Golden dunes rising above the silence of the Sahara.',
        'Des dunes dorées s’élevant dans le silence du Sahara.',
        'Goldene Dünen über der Stille der Sahara.',
        'كثبان ذهبية ترتفع فوق صمت الصحراء.'
      ),
      description: L(
        'Erg Chebbi is Morocco’s most cinematic dune sea. Arrive at dusk, ride into the sand, and sleep beneath a sky unbroken by city light.',
        'L’Erg Chebbi est la mer de dunes la plus cinématographique du Maroc. Arrivez au crépuscule, entrez dans le sable et dormez sous un ciel sans lumière urbaine.',
        'Erg Chebbi ist Marokkos filmreifstes Dünenmeer. Kommen Sie in der Abenddämmerung an, reiten Sie in den Sand und schlafen Sie unter einem Himmel ohne Stadtlicht.',
        'عرق الشبي هو بحر الكثبان الأكثر سينمائية في المغرب. صل عند الغسق، وادخل إلى الرمال، ونم تحت سماء خالية من أضواء المدن.'
      ),
      coverImage: { url: IMG.merzouga },
      gallery: [{ url: IMG.dunes, order: 0 }, { url: IMG.camel, order: 1 }, { url: IMG.stars, order: 2 }],
      highlights: [
        L('Sunrise over Erg Chebbi', 'Lever de soleil sur l’Erg Chebbi', 'Sonnenaufgang über Erg Chebbi', 'شروق الشمس فوق عرق الشبي'),
        L('Luxury desert camps', 'Camps de luxe dans le désert', 'Luxus-Wüstencamps', 'مخيمات صحراوية فاخرة'),
        L('Gnawa evenings', 'Soirées gnaoua', 'Gnawa-Abende', 'أمسيات كناوة'),
      ],
      featured: true,
      published: true,
      order: 1,
      seo: {
        metaTitle: L('Merzouga Desert | Golden Desert Travels', 'Désert de Merzouga | Golden Desert Travels', 'Wüste Merzouga | Golden Desert Travels', 'صحراء مرزوكة | رحلات الصحراء الذهبية'),
        metaDescription: L('Luxury journeys into Erg Chebbi.', 'Voyages de luxe vers l’Erg Chebbi.', 'Luxusreisen nach Erg Chebbi.', 'رحلات فاخرة إلى عرق الشبي.'),
      },
    },
    {
      name: L('Zagora & the Draa Valley', 'Zagora et la vallée du Draa', 'Zagora & Draa-Tal', 'زاكورة ووادي درعة'),
      slug: 'zagora-draa-valley',
      region: L('Draa Valley', 'Vallée du Draa', 'Draa-Tal', 'وادي درعة'),
      shortDescription: L(
        'Palm groves, kasbahs and the first breath of the Sahara.',
        'Palmeraies, kasbahs et le premier souffle du Sahara.',
        'Palmenhaine, Kasbahs und der erste Atem der Sahara.',
        'واحات النخيل والقصبات وأول أنفاس الصحراء.'
      ),
      description: L(
        'Follow the Draa through oasis villages toward Zagora, where desert light turns mud-brick kasbahs to copper.',
        'Suivez le Draa à travers les villages d’oasis jusqu’à Zagora, où la lumière du désert transforme les kasbahs en cuivre.',
        'Folgen Sie dem Draa durch Oasendörfer nach Zagora, wo das Wüstenlicht Lehmkasbahs in Kupfer verwandelt.',
        'اتبع درعة عبر قرى الواحات نحو زاكورة حيث يحوّل ضوء الصحراء القصبات إلى نحاس.'
      ),
      coverImage: { url: IMG.zagora },
      gallery: [{ url: IMG.kasbah, order: 0 }, { url: IMG.atlas, order: 1 }],
      highlights: [
        L('Draa palm corridor', 'Corridor de palmiers du Draa', 'Palmenkorridor des Draa', 'ممر نخيل درعة'),
        L('Ancient kasbahs', 'Kasbahs anciennes', 'Alte Kasbahs', 'قصبات عتيقة'),
      ],
      featured: true,
      published: true,
      order: 2,
    },
    {
      name: L('Marrakech', 'Marrakech', 'Marrakesch', 'مراكش'),
      slug: 'marrakech',
      region: L('Imperial city', 'Ville impériale', 'Königsstadt', 'مدينة إمبراطورية'),
      shortDescription: L(
        'The gateway of riads, souks and desert departures.',
        'La porte des riads, des souks et des départs vers le désert.',
        'Das Tor zu Riads, Souks und Wüstenaufbrüchen.',
        'بوابة الرياضات والأسواق والانطلاق نحو الصحراء.'
      ),
      description: L(
        'Begin in Marrakech: courtyards of orange blossom, then the High Atlas road toward the Sahara.',
        'Commencez à Marrakech : cours d’oranger, puis la route du Haut Atlas vers le Sahara.',
        'Beginnen Sie in Marrakesch: Höfe mit Orangenblüten, dann die Straße über den Hohen Atlas in die Sahara.',
        'ابدأ من مراكش: أفنية زهر البرتقال ثم طريق الأطلس الكبير نحو الصحراء.'
      ),
      coverImage: { url: IMG.marrakech },
      gallery: [{ url: IMG.marrakech, order: 0 }],
      highlights: [
        L('Private riad stays', 'Séjours en riad privé', 'Private Riad-Aufenthalte', 'إقامات في رياض خاص'),
        L('Atlas mountain crossing', 'Traversée de l’Atlas', 'Überquerung des Atlas', 'عبور جبال الأطلس'),
      ],
      featured: true,
      published: true,
      order: 3,
    },
    {
      name: L('Fes & the Middle Atlas', 'Fès et le Moyen Atlas', 'Fès & Mittlerer Atlas', 'فاس والأطلس المتوسط'),
      slug: 'fes-middle-atlas',
      region: L('Northern gateway', 'Porte du nord', 'Nördliches Tor', 'البوابة الشمالية'),
      shortDescription: L(
        'A scholarly city and cedar forests on the road south.',
        'Une ville savante et des forêts de cèdres sur la route du sud.',
        'Eine Gelehrtenstadt und Zedernwälder auf dem Weg nach Süden.',
        'مدينة علمية وغابات أرز على الطريق جنوباً.'
      ),
      description: L(
        'Travel from Fes through Ifrane and the Middle Atlas before the land opens into desert.',
        'Voyagez de Fès à travers Ifrane et le Moyen Atlas avant que la terre ne s’ouvre sur le désert.',
        'Reisen Sie von Fès über Ifrane und den Mittleren Atlas, bevor sich das Land zur Wüste öffnet.',
        'سافر من فاس عبر إفران والأطلس المتوسط قبل أن تنفتح الأرض على الصحراء.'
      ),
      coverImage: { url: IMG.fes },
      gallery: [{ url: IMG.fes, order: 0 }, { url: IMG.atlas, order: 1 }],
      highlights: [
        L('Medina of Fes', 'Médina de Fès', 'Medina von Fès', 'مدينة فاس العتيقة'),
        L('Cedar forests', 'Forêts de cèdres', 'Zedernwälder', 'غابات الأرز'),
      ],
      featured: true,
      published: true,
      order: 4,
    },
  ]);

  const [merzouga, zagora, marrakech, fes] = destinations;

  const tours = await Tour.insertMany([
    {
      title: L(
        'Erg Chebbi Signature Escape',
        'Escapade signature Erg Chebbi',
        'Erg Chebbi Signature Escape',
        'رحلة عرق الشبي المميزة'
      ),
      slug: 'erg-chebbi-signature-escape',
      shortDescription: L(
        'Three days from Marrakech into a private luxury camp among the dunes.',
        'Trois jours de Marrakech vers un camp de luxe privé parmi les dunes.',
        'Drei Tage von Marrakesch in ein privates Luxuscamp in den Dünen.',
        'ثلاثة أيام من مراكش إلى مخيم فاخر خاص بين الكثبان.'
      ),
      description: L(
        'A refined desert crossing: High Atlas passes, kasbah country, camel arrival at sunset, and a canvas suite with lantern light. Designed for travelers who want silence, service and the Sahara at its most golden.',
        'Une traversée raffinée : cols du Haut Atlas, pays des kasbahs, arrivée à dos de chameau au coucher du soleil et suite sous toile à la lueur des lanternes.',
        'Eine raffinierte Wüstenquerung: Pässe des Hohen Atlas, Kasbah-Land, Kamelankunft bei Sonnenuntergang und eine Zeltsuite im Laternenlicht.',
        'عبور صحراوي راقٍ: ممرات الأطلس الكبير وبلاد القصبات ووصول على الجمال عند الغروب وجناح قماشي على ضوء الفوانيس.'
      ),
      prices: { MAD: 6900, EUR: 640, USD: 690 },
      duration: L('3 days / 2 nights', '3 jours / 2 nuits', '3 Tage / 2 Nächte', '3 أيام / ليلتان'),
      durationDays: 3,
      departureCity: L('Marrakech', 'Marrakech', 'Marrakesch', 'مراكش'),
      destination: merzouga._id,
      destinationName: merzouga.name,
      itinerary: [
        {
          day: 1,
          title: L('Marrakech to Dades Valley', 'Marrakech à la vallée du Dadès', 'Marrakesch ins Dadès-Tal', 'من مراكش إلى وادي دادس'),
          description: L(
            'Cross the Tizi n’Tichka pass, visit Ait Ben Haddou, and rest in a kasbah hotel.',
            'Traversez le Tizi n’Tichka, visitez Aït Ben Haddou et reposez-vous dans un hôtel kasbah.',
            'Überqueren Sie den Tizi n’Tichka, besuchen Sie Ait Ben Haddou und ruhen Sie in einem Kasbah-Hotel.',
            'اعبر ممر تيزي ن تيشكا، زر آيت بن حدو، واسترح في فندق قصبة.'
          ),
        },
        {
          day: 2,
          title: L('Into the dunes', 'Vers les dunes', 'In die Dünen', 'إلى الكثبان'),
          description: L(
            'Continue to Merzouga, ride camels into Erg Chebbi, and dine under the stars.',
            'Continuez vers Merzouga, partez à dos de chameau dans l’Erg Chebbi et dînez sous les étoiles.',
            'Weiter nach Merzouga, Kamelritt in den Erg Chebbi und Abendessen unter den Sternen.',
            'تابع إلى مرزوكة، اركب الجمال إلى عرق الشبي، وتعشَّ تحت النجوم.'
          ),
        },
        {
          day: 3,
          title: L('Sunrise and return', 'Lever de soleil et retour', 'Sonnenaufgang und Rückkehr', 'الشروق والعودة'),
          description: L(
            'Watch dawn over the dunes, then return to Marrakech by evening.',
            'Admirez l’aube sur les dunes, puis rentrez à Marrakech en soirée.',
            'Erleben Sie die Morgendämmerung über den Dünen und kehren Sie abends nach Marrakesch zurück.',
            'شاهد الفجر فوق الكثبان ثم عد إلى مراكش مساءً.'
          ),
        },
      ],
      included: [
        L('Private 4x4 and driver-guide', '4x4 privé et chauffeur-guide', 'Privater 4x4 und Fahrer-Guide', 'سيارة دفع رباعي خاصة وسائق مرشد'),
        L('Luxury camp suite', 'Suite en camp de luxe', 'Luxuscamp-Suite', 'جناح في مخيم فاخر'),
        L('Breakfasts and desert dinner', 'Petits-déjeuners et dîner dans le désert', 'Frühstück und Wüstenabendessen', 'وجبات الإفطار وعشاء صحراوي'),
        L('Camel trek', 'Méharée', 'Kameltrekking', 'رحلة على الجمال'),
      ],
      excluded: [
        L('Flights', 'Vols', 'Flüge', 'الرحلات الجوية'),
        L('Travel insurance', 'Assurance voyage', 'Reiseversicherung', 'تأمين السفر'),
        L('Personal expenses', 'Dépenses personnelles', 'Persönliche Ausgaben', 'المصاريف الشخصية'),
      ],
      availableDates: [daysFromNow(10), daysFromNow(17), daysFromNow(24), daysFromNow(31)],
      images: [
        { url: IMG.merzouga, isCover: true, order: 0, alt: L('Erg Chebbi dunes', 'Dunes de l’Erg Chebbi', 'Dünen von Erg Chebbi', 'كثبان عرق الشبي') },
        { url: IMG.camp, isCover: false, order: 1 },
        { url: IMG.camel, isCover: false, order: 2 },
      ],
      featured: true,
      published: true,
      order: 1,
      seo: {
        metaTitle: L('Erg Chebbi Signature Escape', 'Escapade signature Erg Chebbi', 'Erg Chebbi Signature Escape', 'رحلة عرق الشبي المميزة'),
        metaDescription: L('A 3-day luxury desert journey from Marrakech.', 'Un voyage de luxe de 3 jours depuis Marrakech.', 'Eine 3-tägige Luxusreise ab Marrakesch.', 'رحلة صحراوية فاخرة لمدة 3 أيام من مراكش.'),
        ogImage: IMG.merzouga,
      },
    },
    {
      title: L('Zagora Oasis Night', 'Nuit oasis à Zagora', 'Zagora Oasennacht', 'ليلة واحة زاكورة'),
      slug: 'zagora-oasis-night',
      shortDescription: L(
        'A two-day journey into palm groves and a quiet desert camp.',
        'Un voyage de deux jours entre palmeraies et campement paisible.',
        'Eine zweitägige Reise durch Palmenhaine und ein ruhiges Wüstencamp.',
        'رحلة ليومين بين واحات النخيل ومخيم صحراوي هادئ.'
      ),
      description: L(
        'Ideal for a first Sahara night: the Draa Valley, a sunset walk, and a comfortable camp with Moroccan dinner.',
        'Idéal pour une première nuit saharienne : vallée du Draa, marche au coucher du soleil et camp confortable avec dîner marocain.',
        'Ideal für eine erste Sahara-Nacht: Draa-Tal, Abendspaziergang und ein komfortables Camp mit marokkanischem Abendessen.',
        'مثالية لأول ليلة في الصحراء: وادي درعة ومشي عند الغروب ومخيم مريح مع عشاء مغربي.'
      ),
      prices: { MAD: 3200, EUR: 295, USD: 320 },
      duration: L('2 days / 1 night', '2 jours / 1 nuit', '2 Tage / 1 Nacht', 'يومان / ليلة واحدة'),
      durationDays: 2,
      departureCity: L('Marrakech', 'Marrakech', 'Marrakesch', 'مراكش'),
      destination: zagora._id,
      destinationName: zagora.name,
      itinerary: [
        {
          day: 1,
          title: L('Marrakech to Zagora', 'Marrakech à Zagora', 'Marrakesch nach Zagora', 'من مراكش إلى زاكورة'),
          description: L('Atlas crossing, Draa Valley, camp arrival.', 'Traversée de l’Atlas, vallée du Draa, arrivée au camp.', 'Atlasquerung, Draa-Tal, Ankunft im Camp.', 'عبور الأطلس ووادي درعة والوصول إلى المخيم.'),
        },
        {
          day: 2,
          title: L('Return via kasbah road', 'Retour par la route des kasbahs', 'Rückkehr über die Kasbah-Straße', 'العودة عبر طريق القصبات'),
          description: L('Breakfast in the oasis and return to Marrakech.', 'Petit-déjeuner dans l’oasis et retour à Marrakech.', 'Frühstück in der Oase und Rückkehr nach Marrakesch.', 'إفطار في الواحة والعودة إلى مراكش.'),
        },
      ],
      included: [
        L('Transport and guide', 'Transport et guide', 'Transport und Guide', 'النقل والمرشد'),
        L('Camp stay and dinner', 'Nuit en camp et dîner', 'Campaufenthalt und Abendessen', 'إقامة في المخيم والعشاء'),
      ],
      excluded: [L('Lunches', 'Déjeuners', 'Mittagessen', 'وجبات الغداء'), L('Tips', 'Pourboires', 'Trinkgelder', 'الإكراميات')],
      availableDates: [daysFromNow(8), daysFromNow(15), daysFromNow(22)],
      images: [
        { url: IMG.zagora, isCover: true, order: 0 },
        { url: IMG.kasbah, isCover: false, order: 1 },
      ],
      featured: true,
      published: true,
      order: 2,
    },
    {
      title: L('Imperial Cities & Sahara', 'Villes impériales et Sahara', 'Königsstädte & Sahara', 'المدن الإمبراطورية والصحراء'),
      slug: 'imperial-cities-sahara',
      shortDescription: L(
        'Seven days from Fes to Marrakech through dunes, kasbahs and medinas.',
        'Sept jours de Fès à Marrakech entre dunes, kasbahs et médinas.',
        'Sieben Tage von Fès nach Marrakesch durch Dünen, Kasbahs und Medinas.',
        'سبعة أيام من فاس إلى مراكش عبر الكثبان والقصبات والمدن العتيقة.'
      ),
      description: L(
        'A grand circuit for travelers who want Morocco in full: Fes, the Middle Atlas, Merzouga, the kasbah route, and a final evening in Marrakech.',
        'Un grand circuit pour découvrir le Maroc : Fès, le Moyen Atlas, Merzouga, la route des kasbahs et une dernière soirée à Marrakech.',
        'Eine große Rundreise für Marokko in Fülle: Fès, Mittlerer Atlas, Merzouga, Kasbah-Route und ein letzter Abend in Marrakesch.',
        'جولة كبرى لمن يريد المغرب كاملاً: فاس والأطلس المتوسط ومرزوكة وطريق القصبات وأمسية أخيرة في مراكش.'
      ),
      prices: { MAD: 14900, EUR: 1390, USD: 1490 },
      duration: L('7 days / 6 nights', '7 jours / 6 nuits', '7 Tage / 6 Nächte', '7 أيام / 6 ليالٍ'),
      durationDays: 7,
      departureCity: L('Fes', 'Fès', 'Fès', 'فاس'),
      destination: fes._id,
      destinationName: fes.name,
      itinerary: [
        { day: 1, title: L('Fes medina', 'Médina de Fès', 'Medina von Fès', 'مدينة فاس'), description: L('Private guided walk through the old city.', 'Visite privée de l’ancienne ville.', 'Private Führung durch die Altstadt.', 'جولة خاصة في المدينة القديمة.') },
        { day: 2, title: L('Middle Atlas', 'Moyen Atlas', 'Mittlerer Atlas', 'الأطلس المتوسط'), description: L('Cedar forests and mountain towns toward the desert.', 'Forêts de cèdres et villes de montagne vers le désert.', 'Zedernwälder und Bergstädte Richtung Wüste.', 'غابات الأرز ومدن جبلية نحو الصحراء.') },
        { day: 3, title: L('Merzouga dunes', 'Dunes de Merzouga', 'Dünen von Merzouga', 'كثبان مرزوكة'), description: L('Camel trek and luxury camp.', 'Méharée et camp de luxe.', 'Kameltrekking und Luxuscamp.', 'رحلة جمال ومخيم فاخر.') },
        { day: 4, title: L('Todra and Dades', 'Todra et Dadès', 'Todra und Dadès', 'تودغى ودادس'), description: L('Gorges, kasbahs and valley light.', 'Gorges, kasbahs et lumière des vallées.', 'Schluchten, Kasbahs und Tällicht.', 'المضايق والقصبات وضوء الوديان.') },
        { day: 5, title: L('Kasbah route', 'Route des kasbahs', 'Kasbah-Route', 'طريق القصبات'), description: L('Ait Ben Haddou and the road to the Atlas.', 'Aït Ben Haddou et la route de l’Atlas.', 'Ait Ben Haddou und die Straße zum Atlas.', 'آيت بن حدو وطريق الأطلس.') },
        { day: 6, title: L('Marrakech arrival', 'Arrivée à Marrakech', 'Ankunft in Marrakesch', 'الوصول إلى مراكش'), description: L('Riad stay and evening souk.', 'Nuit en riad et souk en soirée.', 'Riad-Aufenthalt und Abend-Souk.', 'إقامة في رياض وسوق مسائي.') },
        { day: 7, title: L('Departure', 'Départ', 'Abreise', 'المغادرة'), description: L('Breakfast and transfer.', 'Petit-déjeuner et transfert.', 'Frühstück und Transfer.', 'إفطار ونقل.') },
      ],
      included: [
        L('Private transport throughout', 'Transport privé pendant tout le circuit', 'Durchgehend privater Transport', 'نقل خاص طوال الجولة'),
        L('Riads, kasbah hotel and luxury camp', 'Riads, hôtel kasbah et camp de luxe', 'Riads, Kasbah-Hotel und Luxuscamp', 'رياضات وفندق قصبة ومخيم فاخر'),
        L('Daily breakfast', 'Petit-déjeuner quotidien', 'Tägliches Frühstück', 'إفطار يومي'),
      ],
      excluded: [L('International flights', 'Vols internationaux', 'Internationale Flüge', 'الرحلات الدولية'), L('Lunches and dinners except desert night', 'Déjeuners et dîners sauf nuit désert', 'Mittag- und Abendessen außer Wüstennacht', 'الغداء والعشاء باستثناء ليلة الصحراء')],
      availableDates: [daysFromNow(14), daysFromNow(28), daysFromNow(42)],
      images: [
        { url: IMG.fes, isCover: true, order: 0 },
        { url: IMG.atlas, isCover: false, order: 1 },
        { url: IMG.dunes, isCover: false, order: 2 },
      ],
      featured: true,
      published: true,
      order: 3,
    },
    {
      title: L('Private Stargazer Camp', 'Camp privé des étoiles', 'Privates Sternencamp', 'مخيم النجوم الخاص'),
      slug: 'private-stargazer-camp',
      shortDescription: L(
        'A slow luxury night in Merzouga with private dining and astronomy.',
        'Une nuit de luxe à Merzouga avec dîner privé et astronomie.',
        'Eine langsame Luxusnacht in Merzouga mit privatem Dinner und Astronomie.',
        'ليلة فاخرة هادئة في مرزوكة مع عشاء خاص وعلم الفلك.'
      ),
      description: L(
        'Arrive by 4x4, settle into a private tented suite, and spend the evening with a chef, firelight and a sky guide.',
        'Arrivez en 4x4, installez-vous dans une suite privée et passez la soirée avec un chef, un feu et un guide du ciel.',
        'Ankunft im 4x4, private Zeltsuite und ein Abend mit Koch, Feuerlicht und Himmelsführer.',
        'صل بسيارة دفع رباعي، واستقر في جناح خاص، واقضِ المساء مع طاهٍ وضوء النار ومرشد السماء.'
      ),
      prices: { MAD: 4800, EUR: 445, USD: 480 },
      duration: L('2 days / 1 night', '2 jours / 1 nuit', '2 Tage / 1 Nacht', 'يومان / ليلة واحدة'),
      durationDays: 2,
      departureCity: L('Merzouga', 'Merzouga', 'Merzouga', 'مرزوكة'),
      destination: merzouga._id,
      destinationName: merzouga.name,
      itinerary: [
        { day: 1, title: L('Camp arrival', 'Arrivée au camp', 'Ankunft im Camp', 'الوصول إلى المخيم'), description: L('Private transfer, sunset, dinner and stargazing.', 'Transfert privé, coucher du soleil, dîner et observation des étoiles.', 'Privater Transfer, Sonnenuntergang, Dinner und Sternbeobachtung.', 'نقل خاص وغروب وعشاء ومراقبة النجوم.') },
        { day: 2, title: L('Desert dawn', 'Aube désertique', 'Wüstenmorgen', 'فجر الصحراء'), description: L('Sunrise walk and breakfast before departure.', 'Marche au lever du soleil et petit-déjeuner avant le départ.', 'Sonnenaufgangsspaziergang und Frühstück vor der Abreise.', 'مشي عند الشروق وإفطار قبل المغادرة.') },
      ],
      included: [
        L('Private tented suite', 'Suite privée sous tente', 'Private Zeltsuite', 'جناح خيمة خاص'),
        L('Chef dinner and breakfast', 'Dîner du chef et petit-déjeuner', 'Chef-Dinner und Frühstück', 'عشاء الشيف والإفطار'),
        L('Stargazing session', 'Séance d’astronomie', 'Sternbeobachtung', 'جلسة مراقبة النجوم'),
      ],
      excluded: [L('Transport to Merzouga', 'Transport jusqu’à Merzouga', 'Transport nach Merzouga', 'النقل إلى مرزوكة')],
      availableDates: [daysFromNow(6), daysFromNow(13), daysFromNow(20), daysFromNow(27)],
      images: [
        { url: IMG.stars, isCover: true, order: 0 },
        { url: IMG.camp, isCover: false, order: 1 },
        { url: IMG.tea, isCover: false, order: 2 },
      ],
      featured: false,
      published: true,
      order: 4,
    },
  ]);

  await Gallery.insertMany([
    { title: L('Erg Chebbi', 'Erg Chebbi', 'Erg Chebbi', 'عرق الشبي'), category: 'desert', url: IMG.merzouga, order: 1, published: true },
    { title: L('Camel caravan', 'Caravane de chameaux', 'Kamelkarawane', 'قافلة الجمال'), category: 'experience', url: IMG.camel, order: 2, published: true },
    { title: L('Luxury camp', 'Camp de luxe', 'Luxuscamp', 'مخيم فاخر'), category: 'camp', url: IMG.camp, order: 3, published: true },
    { title: L('Sahara night', 'Nuit saharienne', 'Sahara-Nacht', 'ليلة صحراوية'), category: 'landscape', url: IMG.stars, order: 4, published: true },
    { title: L('Kasbah light', 'Lumière des kasbahs', 'Kasbah-Licht', 'ضوء القصبات'), category: 'culture', url: IMG.kasbah, order: 5, published: true },
    { title: L('Atlas road', 'Route de l’Atlas', 'Atlasstraße', 'طريق الأطلس'), category: 'landscape', url: IMG.atlas, order: 6, published: true },
    { title: L('Mint tea', 'Thé à la menthe', 'Minztee', 'شاي بالنعناع'), category: 'culture', url: IMG.tea, order: 7, published: true },
    { title: L('Golden ridges', 'Crêtes dorées', 'Goldene Kämme', 'تلال ذهبية'), category: 'desert', url: IMG.dunes, order: 8, published: true },
  ]);

  await Testimonial.insertMany([
    {
      customerName: 'Clara Moreau',
      rating: 5,
      photo: { url: IMG.guest1 },
      location: L('Lyon, France', 'Lyon, France', 'Lyon, Frankreich', 'ليون، فرنسا'),
      review: L(
        'The camp felt private and cinematic. Every transfer was calm, and sunrise over Erg Chebbi was unforgettable.',
        'Le camp était intime et cinématographique. Chaque transfert était serein, et le lever de soleil sur l’Erg Chebbi inoubliable.',
        'Das Camp wirkte privat und filmisch. Jeder Transfer war ruhig, und der Sonnenaufgang über Erg Chebbi unvergesslich.',
        'كان المخيم خاصاً وسينمائياً. كل تنقل كان هادئاً، وشروق الشمس فوق عرق الشبي لا يُنسى.'
      ),
      published: true,
      order: 1,
    },
    {
      customerName: 'Jonas Keller',
      rating: 5,
      photo: { url: IMG.guest2 },
      location: L('Munich, Germany', 'Munich, Allemagne', 'München, Deutschland', 'ميونخ، ألمانيا'),
      review: L(
        'Impeccable guiding through the Atlas and a desert dinner that felt like a private ceremony.',
        'Un guidage impeccable dans l’Atlas et un dîner dans le désert comme une cérémonie privée.',
        'Makellose Führung durch den Atlas und ein Wüsten dinner wie eine private Zeremonie.',
        'إرشاد متقن عبر الأطلس وعشاء صحراوي بدا كطقس خاص.'
      ),
      published: true,
      order: 2,
    },
    {
      customerName: 'Amira Haddad',
      rating: 5,
      photo: { url: IMG.guest3 },
      location: L('Dubai, UAE', 'Dubaï, EAU', 'Dubai, VAE', 'دبي، الإمارات'),
      review: L(
        'Arabic hospitality, precise logistics, and a silence I still think about.',
        'Hospitalité, logistique précise et un silence auquel je pense encore.',
        'Gastfreundschaft, präzise Logistik und eine Stille, an die ich noch denke.',
        'ضيافة راقية وتنظيم دقيق وصمت ما زلت أفكر فيه.'
      ),
      published: true,
      order: 3,
    },
    {
      customerName: 'James Whitaker',
      rating: 5,
      photo: { url: IMG.guest4 },
      location: L('London, UK', 'Londres, Royaume-Uni', 'London, Vereinigtes Königreich', 'لندن، المملكة المتحدة'),
      review: L(
        'From the first WhatsApp message to the last mint tea, the journey felt tailored.',
        'Du premier message WhatsApp au dernier thé à la menthe, le voyage était sur mesure.',
        'Von der ersten WhatsApp-Nachricht bis zum letzten Minztee wirkte die Reise maßgeschneidert.',
        'من أول رسالة واتساب إلى آخر كأس شاي بالنعناع، بدت الرحلة مفصلة على مقاسنا.'
      ),
      published: true,
      order: 4,
    },
  ]);

  await WebsiteSettings.create({
    websiteName: L('Golden Desert Travels', 'Golden Desert Travels', 'Golden Desert Travels', 'رحلات الصحراء الذهبية'),
    tagline: L(
      'Private journeys into the golden Sahara',
      'Voyages privés dans le Sahara doré',
      'Private Reisen in die goldene Sahara',
      'رحلات خاصة إلى الصحراء الذهبية'
    ),
    logo: { url: '/logo.jpg' },
    favicon: { url: '/logo.jpg' },
    phone: '+212 600 000 000',
    whatsapp: '212600000000',
    email: 'hello@aureliadunes.com',
    address: L(
      'Medina, Marrakech, Morocco',
      'Médina, Marrakech, Maroc',
      'Medina, Marrakesch, Marokko',
      'المدينة العتيقة، مراكش، المغرب'
    ),
    social: {
      instagram: 'https://instagram.com',
      facebook: 'https://facebook.com',
      tripadvisor: 'https://tripadvisor.com',
      youtube: '',
      tiktok: '',
    },
    footer: {
      about: L(
        'Golden Desert Travels crafts private Moroccan desert journeys with quiet luxury, trusted guides and cinematic camps.',
        'Golden Desert Travels compose des voyages privés dans le désert marocain, entre luxe discret, guides de confiance et camps cinématographiques.',
        'Golden Desert Travels gestaltet private marokkanische Wüstenreisen mit stiller Eleganz, vertrauenswürdigen Guides und filmischen Camps.',
        'تصمم رحلات الصحراء الذهبية رحلات صحراوية مغربية خاصة بفخامة هادئة ومرشدين موثوقين ومخيمات سينمائية.'
      ),
      copyright: L(
        '© Golden Desert Travels. All rights reserved.\nCreated by OMAR ZOUGLAH',
        '© Golden Desert Travels. Tous droits réservés.\nCréé par OMAR ZOUGLAH',
        '© Golden Desert Travels. Alle Rechte vorbehalten.\nErstellt von OMAR ZOUGLAH',
        '© رحلات الصحراء الذهبية. جميع الحقوق محفوظة.\nتم الإنشاء بواسطة OMAR ZOUGLAH'
      ),
    },
    about: {
      title: L('The house of golden journeys', 'La maison des voyages dorés', 'Das Haus der goldenen Reisen', 'دار الرحلات الذهبية'),
      subtitle: L(
        'A Moroccan atelier for desert travel.',
        'Un atelier marocain du voyage désertique.',
        'Ein marokkanisches Atelier für Wüstenreisen.',
        'ورشة مغربية للسفر الصحراوي.'
      ),
      story: L(
        'Golden Desert Travels was imagined for travelers who want the Sahara without haste. We design private routes from Marrakech and Fes, host guests in carefully chosen camps, and keep every detail quiet, warm and exact.',
        'Golden Desert Travels a été imaginée pour les voyageurs qui veulent le Sahara sans hâte. Nous dessinons des itinéraires privés depuis Marrakech et Fès, accueillons nos hôtes dans des camps choisis et gardons chaque détail discret, chaleureux et précis.',
        'Golden Desert Travels entstand für Reisende, die die Sahara ohne Eile erleben möchten. Wir gestalten private Routen ab Marrakesch und Fès, empfangen Gäste in sorgfältig gewählten Camps und halten jedes Detail ruhig, warm und präzise.',
        'وُلدت رحلات الصحراء الذهبية للمسافرين الذين يريدون الصحراء بلا عجلة. نصمم مسارات خاصة من مراكش وفاس، ونستضيف الضيوف في مخيمات مختارة بعناية، ونحافظ على كل تفصيل هادئاً ودافئاً ودقيقاً.'
      ),
      mission: L(
        'To reveal the Moroccan desert with dignity: local expertise, responsible camps, and hospitality that feels personal.',
        'Révéler le désert marocain avec dignité : expertise locale, camps responsables et hospitalité personnelle.',
        'Die marokkanische Wüste mit Würde zeigen: lokale Expertise, verantwortungsvolle Camps und persönliche Gastfreundschaft.',
        'الكشف عن الصحراء المغربية بكرامة: خبرة محلية ومخيمات مسؤولة وضيافة شخصية.'
      ),
      values: [
        {
          title: L('Private by design', 'Privé par nature', 'Privat konzipiert', 'خاص بالتصميم'),
          description: L('No crowded convoys. Your pace, your guide, your camp.', 'Pas de convois. Votre rythme, votre guide, votre camp.', 'Keine überfüllten Konvois. Ihr Tempo, Ihr Guide, Ihr Camp.', 'لا قوافل مزدحمة. إيقاعك ومرشدك ومخيمك.'),
        },
        {
          title: L('Desert craft', 'Savoir-faire du désert', 'Wüstenhandwerk', 'حرفة الصحراء'),
          description: L('Guides from the south, camps chosen for silence and service.', 'Guides du Sud, camps choisis pour le silence et le service.', 'Guides aus dem Süden, Camps gewählt für Stille und Service.', 'مرشدون من الجنوب ومخيمات مختارة للصمت والخدمة.'),
        },
        {
          title: L('Quiet luxury', 'Luxe discret', 'Stiller Luxus', 'فخامة هادئة'),
          description: L('Fine textiles, lantern dinners, and mornings without rush.', 'Beaux textiles, dîners aux lanternes et matins sans hâte.', 'Feine Textilien, Laternen-Dinner und Morgen ohne Eile.', 'منسوجات فاخرة وعشاء الفوانيس وصباحات بلا عجلة.'),
        },
      ],
      image: { url: IMG.about },
      stats: [
        { value: '12+', label: L('Years in the Sahara', 'Années dans le Sahara', 'Jahre in der Sahara', 'سنوات في الصحراء') },
        { value: '1,800+', label: L('Private journeys', 'Voyages privés', 'Private Reisen', 'رحلات خاصة') },
        { value: '4.9', label: L('Guest rating', 'Note des voyageurs', 'Gästebewertung', 'تقييم الضيوف') },
      ],
    },
    contact: {
      title: L('Begin your desert conversation', 'Commencez votre conversation désert', 'Beginnen Sie Ihr Wüstengespräch', 'ابدأ حديثك عن الصحراء'),
      subtitle: L(
        'Tell us your dates and we will compose the route.',
        'Indiquez vos dates et nous composerons l’itinéraire.',
        'Nennen Sie uns Ihre Daten und wir komponieren die Route.',
        'أخبرنا بتواريخك وسنؤلف المسار.'
      ),
      hours: L('Daily 08:00 – 21:00 GMT+1', 'Tous les jours 08:00 – 21:00 GMT+1', 'Täglich 08:00 – 21:00 GMT+1', 'يومياً 08:00 – 21:00 بتوقيت غرينتش+1'),
    },
    seo: {
      metaTitle: L(
        'Golden Desert Travels | Luxury Moroccan Desert Journeys',
        'Golden Desert Travels | Voyages de luxe dans le désert marocain',
        'Golden Desert Travels | Luxuriöse Wüstenreisen in Marokko',
        'رحلات الصحراء الذهبية | رحلات صحراوية مغربية فاخرة'
      ),
      metaDescription: L(
        'Private luxury tours to Merzouga, Zagora and the Moroccan Sahara.',
        'Circuits privés de luxe vers Merzouga, Zagora et le Sahara marocain.',
        'Private Luxustouren nach Merzouga, Zagora und in die marokkanische Sahara.',
        'جولات فاخرة خاصة إلى مرزوكة وزاكورة والصحراء المغربية.'
      ),
      ogImage: IMG.hero1,
      pages: {
        home: {
          metaTitle: L('Golden Desert Travels | Luxury Moroccan Desert Journeys', 'Golden Desert Travels | Voyages de luxe dans le désert marocain', 'Golden Desert Travels | Luxuriöse Wüstenreisen in Marokko', 'رحلات الصحراء الذهبية | رحلات صحراوية مغربية فاخرة'),
          metaDescription: L('Cinematic private journeys into the Moroccan Sahara.', 'Voyages privés cinématographiques dans le Sahara marocain.', 'Filmreife Privatreisen in die marokkanische Sahara.', 'رحلات خاصة سينمائية إلى الصحراء المغربية.'),
        },
        tours: {
          metaTitle: L('Desert Tours | Golden Desert Travels', 'Circuits désert | Golden Desert Travels', 'Wüstentouren | Golden Desert Travels', 'جولات الصحراء | رحلات الصحراء الذهبية'),
          metaDescription: L('Browse private Sahara itineraries.', 'Parcourez nos itinéraires privés au Sahara.', 'Entdecken Sie private Sahara-Routen.', 'تصفح مسارات الصحراء الخاصة.'),
        },
        destinations: {
          metaTitle: L('Destinations | Golden Desert Travels', 'Destinations | Golden Desert Travels', 'Reiseziele | Golden Desert Travels', 'الوجهات | رحلات الصحراء الذهبية'),
          metaDescription: L('Merzouga, Zagora, Marrakech and Fes.', 'Merzouga, Zagora, Marrakech et Fès.', 'Merzouga, Zagora, Marrakesch und Fès.', 'مرزوكة وزاكورة ومراكش وفاس.'),
        },
        about: {
          metaTitle: L('About | Golden Desert Travels', 'À propos | Golden Desert Travels', 'Über uns | Golden Desert Travels', 'من نحن | رحلات الصحراء الذهبية'),
          metaDescription: L('The house behind the journeys.', 'La maison derrière les voyages.', 'Das Haus hinter den Reisen.', 'الدار وراء الرحلات.'),
        },
        gallery: {
          metaTitle: L('Gallery | Golden Desert Travels', 'Galerie | Golden Desert Travels', 'Galerie | Golden Desert Travels', 'المعرض | رحلات الصحراء الذهبية'),
          metaDescription: L('Light, dunes and desert camps.', 'Lumière, dunes et camps du désert.', 'Licht, Dünen und Wüstencamps.', 'الضوء والكثبان والمخيمات الصحراوية.'),
        },
        contact: {
          metaTitle: L('Contact | Golden Desert Travels', 'Contact | Golden Desert Travels', 'Kontakt | Golden Desert Travels', 'اتصل بنا | رحلات الصحراء الذهبية'),
          metaDescription: L('Speak with our desert atelier.', 'Échangez avec notre atelier du désert.', 'Sprechen Sie mit unserem Wüstenatelier.', 'تحدث مع ورشة الصحراء لدينا.'),
        },
        booking: {
          metaTitle: L('Book a Journey | Golden Desert Travels', 'Réserver un voyage | Golden Desert Travels', 'Reise buchen | Golden Desert Travels', 'احجز رحلة | رحلات الصحراء الذهبية'),
          metaDescription: L('Reserve your private desert itinerary.', 'Réservez votre itinéraire privé.', 'Reservieren Sie Ihre private Wüstenroute.', 'احجز مسارك الصحراوي الخاص.'),
        },
      },
    },
    defaultCurrency: 'EUR',
    defaultLanguage: 'en',
  });

  await HomepageContent.create({
    hero: {
      title: L(
        'The Sahara, composed in gold',
        'Le Sahara, composé en or',
        'Die Sahara, in Gold komponiert',
        'الصحراء، مؤلفة من ذهب'
      ),
      subtitle: L(
        'Private Moroccan desert journeys with cinematic camps, trusted guides and unhurried days.',
        'Voyages privés dans le désert marocain, camps cinématographiques, guides de confiance et journées sans hâte.',
        'Private marokkanische Wüstenreisen mit filmischen Camps, vertrauenswürdigen Guides und Tagen ohne Eile.',
        'رحلات صحراوية مغربية خاصة مع مخيمات سينمائية ومرشدين موثوقين وأيام بلا عجلة.'
      ),
      primaryButton: { label: L('Explore tours', 'Découvrir les circuits', 'Touren entdecken', 'استكشف الجولات'), href: '/tours' },
      secondaryButton: { label: L('Plan a journey', 'Composer un voyage', 'Reise planen', 'خطط لرحلة'), href: '/booking' },
      media: [
        { url: IMG.hero1, type: 'image', order: 0 },
        { url: IMG.hero2, type: 'image', order: 1 },
        { url: IMG.hero3, type: 'image', order: 2 },
      ],
      overlayOpacity: 0.48,
    },
    featuredTours: {
      enabled: true,
      title: L('Signature desert journeys', 'Voyages signature dans le désert', 'Signature-Wüstenreisen', 'رحلات صحراوية مميزة'),
      subtitle: L('Private itineraries, refined camps, and the light of the south.', 'Itinéraires privés, camps raffinés et lumière du Sud.', 'Private Routen, raffinierte Camps und das Licht des Südens.', 'مسارات خاصة ومخيمات راقية وضوء الجنوب.'),
      tourIds: tours.filter((t) => t.featured).map((t) => t._id),
    },
    destinationsSection: {
      enabled: true,
      title: L('Landscapes of the south', 'Paysages du Sud', 'Landschaften des Südens', 'مناظر الجنوب'),
      subtitle: L('From imperial cities to the dune sea.', 'Des villes impériales à la mer de dunes.', 'Von Königsstädten zum Dünenmeer.', 'من المدن الإمبراطورية إلى بحر الكثبان.'),
    },
    experienceSection: {
      enabled: true,
      title: L('The Golden Desert way', 'La voie Golden Desert', 'Der Golden-Desert-Weg', 'طريقة الصحراء الذهبية'),
      subtitle: L('Hospitality, precision and the poetry of the desert.', 'Hospitalité, précision et poésie du désert.', 'Gastfreundschaft, Präzision und die Poesie der Wüste.', 'ضيافة ودقة وشعر الصحراء.'),
      items: [
        {
          icon: 'compass',
          title: L('Private guiding', 'Guidage privé', 'Private Führung', 'إرشاد خاص'),
          description: L('Driver-guides who know the south by heart.', 'Des chauffeurs-guides qui connaissent le Sud par cœur.', 'Fahrer-Guides, die den Süden auswendig kennen.', 'سائقون مرشدون يعرفون الجنوب عن ظهر قلب.'),
        },
        {
          icon: 'moon',
          title: L('Camps after dark', 'Camps à la nuit tombée', 'Camps nach Einbruch der Dunkelheit', 'مخيمات بعد حلول الظلام'),
          description: L('Lantern dinners, quiet tents, and a sky without cities.', 'Dîners aux lanternes, tentes paisibles et un ciel sans villes.', 'Laternen-Dinner, ruhige Zelte und ein Himmel ohne Städte.', 'عشاء الفوانيس وخيام هادئة وسماء بلا مدن.'),
        },
        {
          icon: 'sparkles',
          title: L('Tailored rhythm', 'Rythme sur mesure', 'Maßgeschneiderter Rhythmus', 'إيقاع مفصل'),
          description: L('Every route is composed around your dates and pace.', 'Chaque itinéraire est composé selon vos dates et votre rythme.', 'Jede Route wird um Ihre Daten und Ihr Tempo komponiert.', 'كل مسار يُؤلف حول تواريخك وإيقاعك.'),
        },
      ],
    },
    testimonialsSection: {
      enabled: true,
      title: L('Guest notes', 'Notes des voyageurs', 'Gästestimmen', 'كلمات الضيوف'),
      subtitle: L('What travelers remember after the dunes.', 'Ce que les voyageurs retiennent après les dunes.', 'Woran sich Reisende nach den Dünen erinnern.', 'ما يتذكره المسافرون بعد الكثبان.'),
    },
    gallerySection: {
      enabled: true,
      title: L('A visual journal', 'Un journal visuel', 'Ein visuelles Journal', 'يوميات بصرية'),
      subtitle: L('Sand, silence and evening fire.', 'Sable, silence et feu du soir.', 'Sand, Stille und Abendfeuer.', 'رمل وصمت ونار المساء.'),
    },
    banners: [
      {
        title: L('Winter light on Erg Chebbi', 'Lumière d’hiver sur l’Erg Chebbi', 'Winterlicht über Erg Chebbi', 'ضوء الشتاء على عرق الشبي'),
        subtitle: L('Reserve a private camp suite for the cooler season.', 'Réservez une suite privée pour la saison plus fraîche.', 'Reservieren Sie eine private Campsuite für die kühlere Saison.', 'احجز جناح مخيم خاص للموسم الأبرد.'),
        ctaLabel: L('View dates', 'Voir les dates', 'Termine ansehen', 'عرض التواريخ'),
        ctaHref: '/tours/erg-chebbi-signature-escape',
        image: { url: IMG.banner },
        enabled: true,
        order: 1,
      },
    ],
    ctaSection: {
      enabled: true,
      title: L('Your Sahara begins with a conversation', 'Votre Sahara commence par une conversation', 'Ihre Sahara beginnt mit einem Gespräch', 'صحراؤك تبدأ بحديث'),
      subtitle: L('Share your dates. We will compose the rest.', 'Partagez vos dates. Nous composerons le reste.', 'Teilen Sie uns Ihre Daten mit. Den Rest komponieren wir.', 'شاركنا تواريخك. وسنتولى تأليف الباقي.'),
      buttonLabel: L('Request a booking', 'Demander une réservation', 'Buchung anfragen', 'اطلب حجزاً'),
      buttonHref: '/booking',
    },
  });

  await Booking.create({
    customerName: 'Elena Rossi',
    email: 'elena@example.com',
    phone: '+39 333 000 000',
    customerPhoto: { url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80' },
    tour: tours[0]._id,
    tourTitle: tours[0].title.en,
    travelDate: daysFromNow(17),
    travelers: 2,
    currency: 'EUR',
    unitPrice: tours[0].prices.EUR,
    totalPrice: tours[0].prices.EUR * 2,
    status: 'confirmed',
    language: 'en',
  });

  await Booking.create({
    customerName: 'Noah Bennett',
    email: 'noah@example.com',
    phone: '+44 7700 000000',
    customerPhoto: { url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80' },
    tour: tours[1]._id,
    tourTitle: tours[1].title.en,
    travelDate: daysFromNow(15),
    travelers: 3,
    currency: 'EUR',
    unitPrice: tours[1].prices.EUR,
    totalPrice: tours[1].prices.EUR * 3,
    status: 'pending',
    language: 'en',
  });

  console.log('Seed complete');
  console.log(`Admin login: ${process.env.ADMIN_EMAIL || 'idris@goldendesertravels.com'}`);
  await mongoose.disconnect();
}

seed().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect();
  process.exit(1);
});
