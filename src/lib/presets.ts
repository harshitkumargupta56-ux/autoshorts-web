export interface ChannelPreset {
  id: string;
  badge: string;
  title: string;
  tagline: string;
  accent: string;
  sampleShortUrl: string;
  tts_voice: string;
  visual_mode: "standard" | "kids_cartoon";
  visual_style: string;
  caption_style: string;
  enable_stickman: boolean;
  stickman_style: "tech" | "mythology";
  crossfade_seconds: number;
  episodes_per_story: number;
  youtube_category_id: string;
  youtube_made_for_kids: boolean;
  script_role: string;
  script_guidelines: string;
  topic_gen_guidelines: string;
  image_style_suffix: string;
  default_hashtags: string;
  recommended_times_utc: string[];
}

export const TTS_VOICES = [
  { id: "Charon", label: "Charon — Deep Explainer (Male)" },
  { id: "Puck", label: "Puck — Energetic & Playful" },
  { id: "Aoede", label: "Aoede — Warm Storyteller (Female)" },
  { id: "Kore", label: "Kore — Crisp & Clear (Female)" },
  { id: "Fenrir", label: "Fenrir — Bold & Dramatic (Male)" },
] as const;

export const CHANNEL_PRESETS: ChannelPreset[] = [
  {
    id: "tech_hindi",
    badge: "Most Popular",
    title: "Hindi Tech & AI Explainer",
    tagline: "Fast FactTechz-style tech hooks with an animated stickman explainer card.",
    accent: "from-cyan-500 to-blue-600",
    sampleShortUrl: "https://youtube.com/shorts/a3Oxfj29SA4",
    tts_voice: "Charon",
    visual_mode: "standard",
    visual_style: "tech_noir",
    caption_style: "pop_bottom",
    enable_stickman: true,
    stickman_style: "tech",
    crossfade_seconds: 0.35,
    episodes_per_story: 1,
    youtube_category_id: "28",
    youtube_made_for_kids: false,
    script_role:
      "You are an elite Hindi tech explainer writer (fast, sharp, Vox/FactTechz-grade YouTube Shorts pacing).",
    script_guidelines:
      "Write a snappy, high-retention 4-beat Hindi script designed to run 25 to 34 seconds total (65 to 85 words total):\n- Beat 1 (0-7s Hook): One shocking, mind-bending tech fact or question in the first 2 seconds. Zero slow intros.\n- Beat 2 (7-16s Tech Breakdown): Explain the core mechanism with a concrete number or comparison.\n- Beat 3 (16-25s Twist / Impact): Reveal the surprising real-world consequence.\n- Beat 4 (25-33s Sharp Payoff): Deliver a crisp, memorable closing takeaway.\n- Write `narration` in clean Devanagari Hindi (with English tech words like AI, Quantum, RSA, CPU in plain English). Write `caption_text` in crisp ASCII Hinglish.\n- Each beat's `data_callout` (2-4 words) + `data_detail` (4-7 words) must show a concrete tech metric/mechanism.",
    topic_gen_guidelines:
      "Generate ONE mind-blowing, curiosity-driven topic about an AI experiment, futuristic technology, quantum/space science, or cybersecurity mystery for a 25-34 second Hindi YouTube Short.",
    image_style_suffix:
      "Vertical 9:16 sleek dark sci-fi documentary illustration, dramatic chiaroscuro & neon glow lighting, hyper-detailed, strictly no text, no letters, no watermarks.",
    default_hashtags: "#Shorts #TechFacts #AI #HindiFacts",
    recommended_times_utc: ["06:00", "18:00"],
  },
  {
    id: "hindi_kids",
    badge: "Kids Cartoon",
    title: "Hindi Kids Catchy Rhymes",
    tagline: "Built-in 3D-shaded animated mascot cartoon + playful baalgeet music.",
    accent: "from-amber-400 to-orange-500",
    sampleShortUrl: "https://youtube.com/shorts/C8CG1OrjB-o",
    tts_voice: "Puck",
    visual_mode: "kids_cartoon",
    visual_style: "bright_kids",
    caption_style: "pop_bottom",
    enable_stickman: false,
    stickman_style: "tech",
    crossfade_seconds: 0.35,
    episodes_per_story: 1,
    youtube_category_id: "27",
    youtube_made_for_kids: true,
    script_role:
      "You are a beloved Hindi children's songwriter creating super catchy, joyful rhyming poems (baalgeet) for kids ages 2-6 on YouTube Shorts.",
    script_guidelines:
      "Write a bouncy, musical 4-verse Hindi nursery rhyme designed to run 25 to 35 seconds total (65 to 90 words total):\n- Beat 1 (Catchy Hook): Immediate joyful sound words or call-and-response rhythm in simple Hindi.\n- Beat 2 (Playful Verse): Build fun with cute animals, colors, counting, or cheerful actions in clear rhyming couplets.\n- Beat 3 (Sing-Along Chorus): Memorable repeating rhythm kids can clap and sing along to.\n- Beat 4 (Happy Ending): Warm, smiling closing rhyme.\n- Write `narration` in clean, simple Devanagari Hindi. Write `caption_text` in crisp ASCII Hinglish.",
    topic_gen_guidelines:
      "Generate ONE joyful, catchy Hindi children's rhyme theme (animals, fruits, rainbow colors, counting 1-10, rain, sun/moon, trains, or good habits) for toddlers ages 2-6.",
    image_style_suffix:
      "Vertical 9:16 bright sunny 3D Pixar-style children's picture-book illustration, vibrant cheerful colors, adorable smiling animals, strictly family-friendly, no text, no watermarks.",
    default_hashtags: "#Shorts #HindiRhymes #KidsSongs #Baalgeet",
    recommended_times_utc: ["06:30", "18:30"],
  },
  {
    id: "hindi_mythology",
    badge: "Storytelling",
    title: "Hindi Mythical Stories",
    tagline: "Ornate golden portrait scenes, Mahabharata/Puranic voiceover & sacred moral.",
    accent: "from-yellow-500 to-red-600",
    sampleShortUrl: "https://youtube.com/shorts/bTqo1dnTs00",
    tts_voice: "Aoede",
    visual_mode: "standard",
    visual_style: "epic_mythology",
    caption_style: "mythology_center",
    enable_stickman: true,
    stickman_style: "mythology",
    crossfade_seconds: 0.45,
    episodes_per_story: 1,
    youtube_category_id: "24",
    youtube_made_for_kids: false,
    script_role:
      "You are a warm, captivating Hindi mythological storyteller narrating vivid Mahabharata, Ramayana, and Puranic stories for YouTube Shorts.",
    script_guidelines:
      "Write an immersive, dramatic 4-beat Hindi mythological story designed to run 38 to 45 seconds total (115 to 140 words total):\n- Beat 1 (Hook): Drop straight into the tense confrontation, curse, or sacred mystery.\n- Beat 2 (Character Exchange): Describe characters' emotions, dialogue, and rising tension.\n- Beat 3 (Divine Turning Point): Reveal the miraculous twist, celestial power, or hidden truth.\n- Beat 4 (Sacred Moral): Deliver a warm closing blessing or wisdom.\n- Write `narration` in rich Devanagari Hindi. Write `caption_text` in crisp ASCII Hinglish.\n- Put main character/artifact in `data_callout` and 5-8 word context in `data_detail`.",
    topic_gen_guidelines:
      "Generate ONE fascinating, lesser-known Hindi mythological story topic from Mahabharata, Ramayana, Shiv Puran, or Vishnu avatars suitable for a 40-45 second YouTube Short.",
    image_style_suffix:
      "Vertical 9:16 2D semi-realistic digital Indian mythology painting, crisp dark linework, ornate golden armor and palace architecture, warm sunbeams, strictly no text, no watermarks.",
    default_hashtags: "#Shorts #IndianMythology #Mahabharat #HinduMythology",
    recommended_times_utc: ["07:01", "19:01"],
  },
  {
    id: "anime_shorts",
    badge: "10-Ep Series",
    title: "Hindi Anime RomCom Series",
    tagline: "Multi-episode continuing anime drama with cliffhangers & meme hook banner.",
    accent: "from-fuchsia-500 to-rose-600",
    sampleShortUrl: "https://youtube.com/shorts/UHGSv0wKApI",
    tts_voice: "Puck",
    visual_mode: "standard",
    visual_style: "anime_cinematic",
    caption_style: "anime_meme",
    enable_stickman: false,
    stickman_style: "tech",
    crossfade_seconds: 0.35,
    episodes_per_story: 10,
    youtube_category_id: "1",
    youtube_made_for_kids: false,
    script_role:
      "You are a witty, dramatic Hindi anime storyteller creating addictive 10-episode romantic-comedy & relationship-drama anime Shorts (YouTube-safe PG-13).",
    script_guidelines:
      "Write a fast, punchy 4-beat Hindi episode designed to run 20 to 28 seconds total (55 to 75 words total):\n- Beat 1 (Hook): Drop straight into an awkward, spicy, or hilarious romantic-drama moment.\n- Beat 2 (Complication): Show the rival, secret crush, or embarrassing misunderstanding escalating.\n- Beat 3 (Plot Twist): Drop a funny or shocking relationship reveal.\n- Beat 4 (Cliffhanger / Finale): End with a teasing cliffhanger (Ep 1-9) or romantic payoff (Ep 10).\n- Write `narration` STRICTLY in Devanagari Hindi. Write `caption_text` in crisp ASCII Hinglish.\n- In Beat 1 `data_callout`, write a short viral meme hook banner with episode tag (max 50 chars).",
    topic_gen_guidelines:
      "Generate ONE addictive, YouTube-safe mature romantic-comedy or relationship-drama anime 10-episode storyline premise (college romance, office rival romance, fake dating, secret roommate drama).",
    image_style_suffix:
      "Vertical 9:16 modern Japanese romance/drama anime screenshot aesthetic, expressive anime characters in dramatic lighting, vivid colors, crisp anime lineart, strictly PG-13, no text, no watermarks.",
    default_hashtags: "#Shorts #AnimeHindi #AnimeRomCom #AnimeEdit",
    recommended_times_utc: ["07:30", "19:30"],
  },
];

export function getPresetById(id: string): ChannelPreset {
  return CHANNEL_PRESETS.find((p) => p.id === id) ?? CHANNEL_PRESETS[0];
}
