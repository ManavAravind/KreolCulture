import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import ContactMessage from "../models/ContactMessage.js";
import Product from "../models/Product.js";
import Story from "../models/Story.js";
import User from "../models/User.js";
import { estimateReadTime } from "../utils/helpers.js";

// Local demo fixture credentials (never use in production environments)
const EDITOR_EMAIL = (
  process.env.SEED_EDITOR_EMAIL || "editor@kreolculture.demo"
)
  .trim()
  .toLowerCase();
const EDITOR_PASSWORD =
  process.env.SEED_EDITOR_PASSWORD || "KreolEditor2026!";

const READER_EMAIL = (
  process.env.SEED_READER_EMAIL || "reader@kreolculture.demo"
)
  .trim()
  .toLowerCase();
const READER_PASSWORD =
  process.env.SEED_READER_PASSWORD || "KreolReader2026!";

const buildStoryFixtures = () => [
  {
    title: "The Living Grammar of Creole Archipelagos",
    slug: "living-grammar-of-creole-archipelagos",
    excerpt:
      "Across the Caribbean and the Indian Ocean, Creole languages continue to evolve from oral resilience into literary powerhouses taught in classrooms and celebrated on international stages.",
    content: `From the shaded verandas of Port Louis to the vibrant market squares of Fort-de-France, Creole languages carry centuries of improvisation, survival, and poetic invention. What linguists once dismissed as vernacular shorthand is now recognized globally as an intricate system of syntax, rhythm, and cross-cultural memory.

In recent decades, a new generation of novelists, playwrights, and digital archivists has embraced standardized orthographies across Mauritian Kreol, Seychellois Seselwa, Haitian Kreyòl, and Antillean Kréyòl. Independent presses are publishing bilingual anthologies that sit proudly alongside canonical world literature, allowing young readers to encounter complex philosophy and contemporary fiction in the language spoken at their family table.

Educators in Victoria and Saint-Denis note that early literacy programs rooted in mother-tongue Creole instruction consistently strengthen student confidence before transitioning into multilingual fluency. Far from isolating communities, embracing Creole deepens engagement with French, English, and global scholarship.

As diaspora podcasts, radio dramas, and social media storytellers link communities from Montreal to London and Melbourne, the living grammar of Creole proves that language is not a museum relic—it is an oceanic bridge constantly being rebuilt by its speakers.`,
    category: "Culture",
    authorName: "Camille Desrosiers",
    location: "Port Louis, Mauritius",
    tags: ["language", "literature", "diaspora", "indian-ocean"],
    status: "published",
    featured: true,
    views: 428,
    shares: 64,
    publishedAt: new Date("2026-11-18T09:00:00Z"),
  },
  {
    title: "Voices of Victoria: Seychelles' Independent Radio Pioneers",
    slug: "voices-of-victoria-seychelles-radio-pioneers",
    excerpt:
      "Meet the broadcasters and sound archivists in Mahé preserving oral histories, island poetry, and late-night Sega sessions for listeners around the globe.",
    content: `Every Friday evening in Victoria, a modest studio overlooking the granite hills of Mahé flickers to life as hosts cue up reel-to-reel tapes alongside digital mixes. For over two decades, independent community broadcasters have served as the archipelago's unofficial memory keepers, capturing voices that rarely appear in printed archives.

Producer Marcelle Hoareau began recording elders on Praslin and La Digue in the late 1990s, collecting proverbs, maritime weather lore, and accounts of coconut-plantation life. Today, those recordings are digitized and woven into live call-in shows where grandchildren recognize the cadence of grandparents they never had the chance to meet.

Beyond preservation, the station has launched a training fellowship for young sound engineers and documentary journalists. Armed with portable field recorders, trainees travel between outer islands to document coral restoration crews, boatbuilders, and school choirs.

With online streaming carrying the broadcast to Seychellois families in Europe and Australia, Victoria's independent airwaves remind listeners everywhere that local storytelling retains an unmistakable intimacy when spoken in Seselwa.`,
    category: "People",
    authorName: "Jean-Luc Valentin",
    location: "Victoria, Seychelles",
    tags: ["broadcasting", "oral-history", "seychelles", "journalism"],
    status: "published",
    featured: true,
    views: 312,
    shares: 41,
    publishedAt: new Date("2026-11-14T11:30:00Z"),
  },
  {
    title: "Bèlè Drums and Moonlit Crossroads in Martinique",
    slug: "bele-drums-and-moonlit-crossroads-in-martinique",
    excerpt:
      "Inside the nocturnal Swaré Bèlè gatherings where call-and-response vocals, hand-carved drums, and circular footwork sustain ancestral kinship.",
    content: `When dusk settles over the Atlantic hills of Sainte-Marie in Martinique, the resonant pulse of a single goatskin tanbou bèlè announces that a swaré is about to begin. Neighbors, elders, and curious travelers gather in a courtyard circle where the boundary between performer and spectator dissolves within minutes.

Guided by the lavwa—the lead singer whose improvisations comment on daily triumphs and community grief—the chorus answers in tight rhythmic unison while the tibwa sticks keep an unwavering wooden heartbeat on the side of the drum. Dancers step into the center in pairs, conversing through sharp turns, grounded heel strikes, and poised eye contact.

Far from being staged solely for seasonal festivals, rural cultural associations host monthly workshops to pass down drum-tuning techniques and traditional song repertoires to teenagers. Master drummers emphasize that mastering Bèlè requires listening as attentively as playing.

In an era of algorithmic playlists, the Swaré Bèlè remains fiercely analog and deeply communal—a living ritual where history is danced barefoot under open skies.`,
    category: "Traditions",
    authorName: "Nadine Alcindor",
    location: "Sainte-Marie, Martinique",
    tags: ["bele", "heritage", "dance", "martinique"],
    status: "published",
    featured: false,
    views: 256,
    shares: 38,
    publishedAt: new Date("2026-11-10T15:00:00Z"),
  },
  {
    title: "Rougail, Gumbo, and the Shared Pantry of the Creole World",
    slug: "rougail-gumbo-and-shared-pantry-of-the-creole-world",
    excerpt:
      "How smoked spices, slow-simmered tomatoes, okra, and coastal seafood trace centuries of culinary exchange between Réunion, Trinidad, and Louisiana.",
    content: `Open a spice cabinet in Saint-Pierre, Port of Spain, or Lafayette and an unmistakable aromatic kinship emerges: thyme, garlic, crushed chili, and slow-caramelized onions forming the patient foundation of a meal meant to be shared. Creole cooking has never been about rigid orthodoxy; it is the art of making brilliance from whatever tides, trade winds, and gardens provide.

In Réunion, a spoonful of bright tomato rougail spiced with combava zest transforms steamed rice and lentils into an unforgettable feast. Half a world away along Louisiana's Bayou Teche, a dark mahogany roux anchors bowls of seafood and okra gumbo that carry West African, Indigenous, French, and Spanish culinary memory in every ladle.

Chef-historians collaborating on cross-oceanic pop-up dinners have started pairing Mauritian vindaye with Trinidadian callaloo and Haitian pikliz on single tasting menus. Guests quickly notice how acidity, heat, and fermentation perform remarkably similar balancing acts across continents.

What unites these kitchens most of all is hospitality: pots are rarely sized for one, and recipes are measured in stories rather than grams.`,
    category: "Food",
    authorName: "Thierry Ramgoolam",
    location: "Saint-Pierre, Réunion",
    tags: ["cuisine", "culinary-history", "spices", "louisiana"],
    status: "published",
    featured: true,
    views: 519,
    shares: 89,
    publishedAt: new Date("2026-11-06T08:45:00Z"),
  },
  {
    title: "Weaving Memory: Contemporary Textile Artists of Guadeloupe",
    slug: "weaving-memory-contemporary-textile-artists-of-guadeloupe",
    excerpt:
      "Madras plaid meets monumental sculpture as a new wave of Caribbean visual artists reimagines traditional headwrap fabrics inside gallery spaces.",
    content: `For generations, vibrant madras cloth has functioned as both adornment and quiet language across the Lesser Antilles—its folds, knots, and bright checks signaling celebration, mourning, and personal pride. In Pointe-à-Pitre, a collective of contemporary textile artists is stretching that vocabulary across ten-foot gallery installations.

Working with hand-dyed cotton, salvaged fishing nets, and archival Madras weaves sourced from heritage mills, artist Mireille Césaire-Lubin constructs suspended tapestries that cast shifting geometric shadows across concrete walls. Each panel references maritime trade routes and the women who carried family economies in woven market baskets.

Museum curators from London to Dakar have taken note, inviting Guadeloupean makers into international biennials where craft and conceptual sculpture intersect without hierarchy. Young designers are simultaneously collaborating with local seamstresses to ensure traditional knotting techniques remain rooted in neighborhood ateliers.

By treating cloth as both canvas and historical archive, these artists turn everyday fabric into a luminous meditation on endurance and beauty.`,
    category: "Arts",
    authorName: "Sébastien Bélizaire",
    location: "Pointe-à-Pitre, Guadeloupe",
    tags: ["textiles", "madras", "visual-art", "guadeloupe"],
    status: "published",
    featured: false,
    views: 194,
    shares: 27,
    publishedAt: new Date("2026-11-02T14:20:00Z"),
  },
  {
    title: "From Zydeco Dancehalls to Mauritian Sega: Rhythms of Resilience",
    slug: "from-zydeco-dancehalls-to-mauritian-sega",
    excerpt:
      "Tracing how the accordion, ravanne frame drum, and syncopated washboard built parallel traditions of joy across distant Creole coastlines.",
    content: `Place a Mauritian ravanne player beside a southwest Louisiana zydeco band and within four bars the shared groove becomes undeniable. Though separated by more than ten thousand miles of ocean and continent, both musical traditions grew out of working-class resilience and Sunday gatherings where sorrow was transmuted into exuberant motion.

In Mauritius and Rodrigues, the ravanne—a wide wooden frame drum warmed over a low fire to tighten its goatskin head—drives the hypnotic 6/8 sway of Sega Tipik alongside the metal triangle and maravann rattle. Meanwhile, in Opelousas and Breaux Bridge, button accordions and corrugated frottoirs power breathless two-steps late into humid Saturday nights.

Cross-cultural festival exchanges in recent years have brought Indian Ocean percussionists together with Gulf Coast accordionists for spontaneous jam sessions. Musicians report needing little translation beyond a shared downbeat and a nod across the stage.

Both genres prove that Creole music is never static nostalgia: contemporary artists continue blending Sega and Zydeco with jazz, hip-hop, and dub while keeping the heartbeat unmistakably rooted.`,
    category: "Music",
    authorName: "Kendra Thibodeaux",
    location: "Lafayette, Louisiana",
    tags: ["sega", "zydeco", "music-history", "percussion"],
    status: "published",
    featured: true,
    views: 387,
    shares: 72,
    publishedAt: new Date("2026-10-28T17:10:00Z"),
  },
  {
    title: "Diaspora Kitchens: Building Community Hubs in London and Toronto",
    slug: "diaspora-kitchens-london-and-toronto",
    excerpt:
      "How neighborhood bakeries, weekend book clubs, and mutual-aid supper tables keep second-generation Creole youth connected to their roots.",
    content: `On a crisp Sunday morning in South London, the scent of freshly baked coconut turnovers and spiced hibiscus tea spills onto a busy high street before the doors even unlock. Inside, three generations gather around mismatched wooden tables for a monthly "Kréyòl Breakfast" hosted by volunteers from Saint Lucia, Dominica, and Mauritius.

What began five years ago as an informal potluck for students missing home cooking has grown into a thriving civic hub offering homework tutoring, Creole language games for toddlers, and legal clinics for newly arrived families. Similar initiatives in Toronto's Little Jamaica and Montreal's Saint-Michel prove how vital food spaces remain to diaspora solidarity.

Organizers intentionally bridge islands and oceans that colonial maps once kept apart. A Mauritian grandmother swaps stew tips with a Haitian baker while teenagers trade playlists blending Bouyon, Kompa, and Afrobeats.

For young people raised far from tropical shores, these neighborhood kitchens offer something deeper than nostalgia—they provide belonging, practical support, and an everyday space where heritage feels effortless.`,
    category: "Community",
    authorName: "Amina Joseph",
    location: "London, United Kingdom",
    tags: ["diaspora", "mutual-aid", "london", "toronto"],
    status: "published",
    featured: false,
    views: 229,
    shares: 33,
    publishedAt: new Date("2026-10-22T10:00:00Z"),
  },
  {
    title: "Slow Sailing Through Rodrigues: Lagoon Trails & Artisans",
    slug: "slow-sailing-through-rodrigues-lagoon-trails",
    excerpt:
      "Off the beaten track in the Indian Ocean, travelers trade mega-resorts for wooden pirogues, limestone caverns, and family-run table d'hôte inns.",
    content: `Flying into Rodrigues feels like stepping back to an unhurried rhythm measured by tides rather than traffic lights. Just over a hundred square kilometers of volcanic ridges surrounded by a vast turquoise lagoon, this autonomous Mauritian island rewards travelers who slow down and listen.

At dawn in Port Mathurin, fishermen launch brightly painted wooden pirogues across shallow coral flats while hikers set out along coastal footpaths linking Montagne Chéri to the windswept cliffs of Pointe Coton. Rather than towering hotel chains, hospitality centers on small guesthouses where hosts serve octopus salad, pickled limes, and homegrown honey harvested yards from the veranda.

In the inland village of Saint-Gabriel, basket weavers braid vacoas palm leaves into sturdy market totes while conservationists guide visitors through endemic tortoise reserves and echoing limestone caves. Every encounter feels personal because tourism remains firmly steered by local families.

Leaving Rodrigues, the lingering impression is not a checklist of sights, but the quiet generosity of an island determined to protect both its lagoon and its unhurried soul.`,
    category: "Travel",
    authorName: "Olivier Perrine",
    location: "Port Mathurin, Rodrigues",
    tags: ["rodrigues", "slow-travel", "ecotourism", "indian-ocean"],
    status: "published",
    featured: false,
    views: 274,
    shares: 45,
    publishedAt: new Date("2026-10-18T12:15:00Z"),
  },
  {
    title: "Haitian Vodou Flags & Sacred Sequins in Port-au-Prince",
    slug: "haitian-vodou-flags-sacred-sequins",
    excerpt:
      "Inside the meticulous studio craft of drapo Vodou, where tens of thousands of hand-sewn glass beads shimmer with cosmology and community devotion.",
    content: `Under soft afternoon light in a Bel Air workshop, artisans lean over taut velvet frames, guiding needles threaded with thousands of iridescent sequins and glass beads. Each stitch contributes to a drapo Vodou—a ceremonial banner traditionally carried at the opening of spiritual gatherings and now revered in museums across the Americas.

Master flagmakers spend up to three months completing a single piece, translating sacred geometric vèvè symbols into luminous fields of cobalt, crimson, and gold. The craft demands both technical precision and deep familiarity with ancestral iconography passed down from elder mentors.

Even amid economic hardship, neighborhood ateliers continue mentoring apprentices so intricate hand-beading knowledge survives intact. Collectors and cultural institutions increasingly commission works directly from workshops under fair-trade agreements that sustain entire extended families.

Seen up close, every shimmering drapo is both devotional offering and masterwork of Haitian visual storytelling.`,
    category: "Arts",
    authorName: "Marc-Antoine Pierre",
    location: "Port-au-Prince, Haiti",
    tags: ["haiti", "drapo", "craft", "visual-arts"],
    status: "published",
    featured: false,
    views: 185,
    shares: 29,
    publishedAt: new Date("2026-10-12T09:30:00Z"),
  },
  {
    title: "Reclaiming Creole Architecture: Gingerbread Houses of the Tropics",
    slug: "reclaiming-creole-architecture-gingerbread-houses",
    excerpt:
      "Preservationists and timber craftspeople join forces to restore ornate louvered verandas built to breathe naturally in humid coastal climates.",
    content: `Before air conditioning transformed tropical cityscapes, Creole master carpenters engineered homes that worked in harmony with trade winds and torrential rains. High-pitched roofs, wraparound verandas, and intricate fretwork transoms allowed warm air to rise and escape while shielding interiors from midday glare.

From the iconic "gingerbread" residences of Haiti and Trinidad to the stately Case Créole villas of Réunion, restoration guilds are reviving traditional mortise-and-tenon joinery. Young architects studying sustainable cooling now examine these nineteenth-century blueprints for low-energy lessons suited to a warming planet.

Walking beneath restored cedar eaves, residents rediscover how architecture shapes social life: a shaded front gallery invites conversation with passersby in ways sealed glass facades never can.

Preserving these timber landmarks is more than aesthetic nostalgia—it is an investment in climate-smart urban design rooted in local ingenuity.`,
    category: "Culture",
    authorName: "Élodie Chavannes",
    location: "Saint-Denis, Réunion",
    tags: ["architecture", "preservation", "sustainability", "heritage"],
    status: "published",
    featured: false,
    views: 211,
    shares: 34,
    publishedAt: new Date("2026-10-05T13:00:00Z"),
  },
  {
    title: "Street Markets of Castries: Spices, Songs & Morning Trade",
    slug: "street-markets-of-castries-spices-songs",
    excerpt:
      "Draft field report from Saint Lucia's central market hall, profiling generations of women vendors anchoring the island's agricultural heartbeat.",
    content: `Before six o'clock in Castries, wooden crates of green figs, golden mangoes, and fragrant cinnamon bark arrive from hillside farms across Saint Lucia. Underneath the broad iron roof of the historic market, vendors arrange pyramids of produce with practiced symmetry as morning commuters stop for cocoa tea and fresh bread.

For more than a century, market women have served as the backbone of rural-to-urban food distribution, negotiating fair harvests directly with smallholders and advising shoppers on how to season weekend bouyon. Conversations shift fluidly between English and Kwéyòl, punctuated by laughter and brisk bargaining.

Our editorial team is finalizing interviews with three sisters who inherited their corner stall from their grandmother in 1984. Their recollections trace hurricanes weathered, market renovations endured, and changing tastes among younger cooks.

Additional portrait photography from the early-morning flower sellers will be added prior to publication.`,
    category: "Food",
    authorName: "Camille Desrosiers",
    location: "Castries, Saint Lucia",
    tags: ["saint-lucia", "markets", "agriculture", "foodways"],
    status: "draft",
    featured: false,
    views: 0,
    shares: 0,
    publishedAt: null,
  },
  {
    title: "Echoes of Maloya: Youth Ensembles in Reunion's Highlands",
    slug: "echoes-of-maloya-youth-ensembles-reunion",
    excerpt:
      "Upcoming feature exploring how young percussionists in Cilaos and Mafate are blending UNESCO-listed Maloya chants with acoustic folk.",
    content: `High in the mist-wrapped cirque of Cilaos, teenagers gather after school around a crackling courtyard fire to rehearse kayamb, roulèr, and pikèr rhythms. Recognized by UNESCO as intangible cultural heritage, Maloya was once pushed underground before rising to become Réunion's defining musical voice.

Today's youth ensembles honor that history while introducing acoustic guitar harmonies and poetic verses about mountain ecology and island identity. Elders sit along the perimeter walls, nodding approval when a young soloist nails the subtle syncopation of a traditional chant.

Interview transcripts from festival organizers in Saint-Leu and audio clips from the mountain rehearsal hall are currently under editorial review before final scheduling.

Once fact-checked, this piece will anchor next month's Music & Sound spotlight.`,
    category: "Music",
    authorName: "Jean-Luc Valentin",
    location: "Cilaos, Réunion",
    tags: ["maloya", "reunion", "youth", "traditional-music"],
    status: "draft",
    featured: false,
    views: 0,
    shares: 0,
    publishedAt: null,
  },
];

const PRODUCT_FIXTURES = [
  {
    name: "KreolCulture Annual Print Edition — Issue 14",
    slug: "kreolculture-annual-print-edition-issue-14",
    description:
      "180-page collector's print magazine printed on archival uncoated ivory stock, featuring long-form essays from the Caribbean, Indian Ocean, and Louisiana.",
    category: "Magazine",
    price: 24.0,
    inStock: true,
    featured: true,
    edition: "Print Issue 14 • 2026",
  },
  {
    name: "KreolCulture Digital & Print Archive Bundle",
    slug: "kreolculture-digital-print-archive-bundle",
    description:
      "Includes the current Issue 14 print quarterly delivered worldwide plus instant high-resolution PDF access to Issues 10–14.",
    category: "Magazine",
    price: 38.0,
    inStock: true,
    featured: true,
    edition: "Issues 10–14 Bundle",
  },
  {
    name: "Roots & Tides: A Culinary Atlas of the Creole World",
    slug: "roots-and-tides-culinary-atlas-creole-world",
    description:
      "Hardcover 260-page cookbook and cultural history exploring spice routes, coastal seafood dishes, and heirloom recipes across twelve Creole regions.",
    category: "Books",
    price: 42.0,
    inStock: true,
    featured: true,
    edition: "First Hardcover Edition",
  },
  {
    name: "Rhythms of the Lagoon — Archival Fine Art Print",
    slug: "rhythms-of-the-lagoon-archival-fine-art-print",
    description:
      "Museum-grade giclée print on 310gsm Hahnemühle cotton rag paper depicting hand-painted wooden pirogues in Rodrigues at dawn (16 x 20 in).",
    category: "Prints",
    price: 55.0,
    inStock: true,
    featured: false,
    edition: "Signed Open Edition • 16×20 in",
  },
  {
    name: "Swaré Bèlè Courtyard — Limited Lithograph Print",
    slug: "sware-bele-courtyard-limited-lithograph-print",
    description:
      "Rich terracotta and indigo archival print celebrating Martinican Bèlè percussionists and dancers, numbered out of 150.",
    category: "Prints",
    price: 68.0,
    inStock: false,
    featured: false,
    edition: "Numbered Edition of 150",
  },
  {
    name: "KreolCulture Heavyweight Canvas Market Tote",
    slug: "kreolculture-heavyweight-canvas-market-tote",
    description:
      "14oz organic unbleached cotton canvas tote screen-printed in deep teal and terracotta with the International Kreol Magazine masthead.",
    category: "Merch",
    price: 28.0,
    inStock: true,
    featured: false,
    edition: "14oz Organic Cotton",
  },
];

const CONTACT_FIXTURES = [
  {
    name: "Solange Delacroix",
    email: "solange.delacroix@example.org",
    subject: "Pitch: Creole Bookstores of Montreal",
    topic: "Editorial Pitch",
    message:
      "Hello KreolCulture editors! I am a cultural journalist based in Montreal and would love to pitch a 1,500-word photo essay on independent Creole-language bookstores in Saint-Michel.",
    status: "new",
  },
  {
    name: "Marcus St. Clair",
    email: "marcus.stclair@example.org",
    subject: "University Library Print Subscription Inquiry",
    topic: "Subscriptions & Shop",
    message:
      "Could you share institutional pricing and international shipping timelines for ordering Issues 12–14 for our Caribbean Studies reading room?",
    status: "read",
  },
  {
    name: "Lénaïck Morel",
    email: "lenaick.morel@example.org",
    subject: "Festival Kreol Partnership 2026",
    topic: "Partnerships",
    message:
      "Thank you for confirming your media partnership for our upcoming autumn heritage symposium. Looking forward to collaborating on the panel schedule!",
    status: "resolved",
  },
];

const upsertUser = async ({ name, email, password, role }) => {
  const passwordHash = await bcrypt.hash(password, 10);
  return User.findOneAndUpdate(
    { email },
    {
      $set: { name, email, passwordHash, role },
      $setOnInsert: { savedStories: [] },
    },
    { upsert: true, returnDocument: "after" }
  );
};

const runSeed = async () => {
  const conn = await connectDB();
  if (!conn) {
    console.error(
      "[seed] Cannot run seed: MongoDB is not connected. Check MONGO_URI in server/.env."
    );
    process.exit(1);
  }

  try {
    const editorUser = await upsertUser({
      name: "KreolCulture Chief Editor",
      email: EDITOR_EMAIL,
      password: EDITOR_PASSWORD,
      role: "editor",
    });

    const readerUser = await upsertUser({
      name: "Maya Laurent",
      email: READER_EMAIL,
      password: READER_PASSWORD,
      role: "reader",
    });

    const storyFixtures = buildStoryFixtures();
    const seededPublishedStories = [];

    for (const item of storyFixtures) {
      const readTimeMinutes = estimateReadTime(item.content);
      const coverImage = `https://picsum.photos/seed/kreol-${item.slug}/1200/800`;

      const story = await Story.findOneAndUpdate(
        { slug: item.slug },
        {
          $set: {
            title: item.title,
            slug: item.slug,
            excerpt: item.excerpt,
            content: item.content,
            category: item.category,
            coverImage,
            authorName: item.authorName,
            authorId: editorUser._id,
            location: item.location,
            tags: item.tags,
            readTimeMinutes,
            status: item.status,
            featured: item.featured,
            publishedAt: item.publishedAt,
          },
          $setOnInsert: {
            views: item.views,
            shares: item.shares,
          },
        },
        { upsert: true, returnDocument: "after" }
      );

      if (story.status === "published") {
        seededPublishedStories.push(story);
      }
    }

    if (
      Array.isArray(readerUser.savedStories) &&
      readerUser.savedStories.length === 0 &&
      seededPublishedStories.length >= 2
    ) {
      readerUser.savedStories = [
        seededPublishedStories[0]._id,
        seededPublishedStories[1]._id,
      ];
      await readerUser.save();
    }

    for (const item of PRODUCT_FIXTURES) {
      const image = `https://picsum.photos/seed/kreol-shop-${item.slug}/800/800`;

      await Product.findOneAndUpdate(
        { slug: item.slug },
        {
          $set: {
            name: item.name,
            slug: item.slug,
            description: item.description,
            category: item.category,
            price: item.price,
            image,
            inStock: item.inStock,
            featured: item.featured,
            edition: item.edition,
          },
        },
        { upsert: true, returnDocument: "after" }
      );
    }

    for (const item of CONTACT_FIXTURES) {
      const existing = await ContactMessage.findOne({
        email: item.email,
        subject: item.subject,
      });

      if (!existing) {
        await ContactMessage.create(item);
      }
    }

    const [
      userCount,
      storyCount,
      publishedCount,
      draftCount,
      productCount,
      contactCount,
    ] = await Promise.all([
      User.countDocuments({}),
      Story.countDocuments({}),
      Story.countDocuments({ status: "published" }),
      Story.countDocuments({ status: "draft" }),
      Product.countDocuments({}),
      ContactMessage.countDocuments({}),
    ]);

    console.log("[seed] KreolCulture seed completed idempotently:");
    console.log(`  - Users: ${userCount}`);
    console.log(
      `  - Stories: ${storyCount} (${publishedCount} published, ${draftCount} drafts)`
    );
    console.log(`  - Products: ${productCount}`);
    console.log(`  - Contact messages: ${contactCount}`);
  } catch (error) {
    console.error("[seed] Failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

runSeed();
