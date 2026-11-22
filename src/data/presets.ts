import { CaptionStyle, Word, AIHook, ThumbnailConcept } from '../types/studio';

export const CAPTION_STYLES: CaptionStyle[] = [
  // ==========================================
  // 1. POPULAR (Top Creator Standards)
  // ==========================================
  {
    id: 'hormozi-bold',
    name: 'Hormozi Bold',
    category: 'Popular',
    fontFamily: 'Impact, Montserrat, sans-serif',
    primaryColor: '#FFFFFF',
    highlightColor: '#22C55E',
    strokeColor: '#000000',
    strokeWidth: 6,
    textTransform: 'uppercase',
    animationStyle: 'bounce',
    fontSize: 38,
    positionY: 70,
    badgeText: 'VIRAL',
    showEmoji: true,
    posterUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=600&auto=format&fit=crop',
    description: 'Alex Hormozi style: Thick black outlines, neon green spoken word pop & auto emojis.'
  },
  {
    id: 'mrbeast-pop',
    name: 'MrBeast Pop',
    category: 'Popular',
    fontFamily: 'Montserrat, sans-serif',
    primaryColor: '#FFFFFF',
    highlightColor: '#FACC15',
    strokeColor: '#000000',
    strokeWidth: 5,
    shadow: '0 4px 16px rgba(250,204,21,0.6)',
    textTransform: 'uppercase',
    animationStyle: 'bounce',
    fontSize: 36,
    positionY: 68,
    badgeText: 'HOT',
    showEmoji: true,
    posterUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=600&auto=format&fit=crop',
    description: 'MrBeast style: Bright yellow glowing active word pop with energetic auto emojis.'
  },
  {
    id: 'agent-story',
    name: 'Agent Story',
    category: 'Popular',
    fontFamily: 'Black Han Sans, sans-serif',
    primaryColor: '#FFFFFF',
    highlightColor: '#FACC15',
    backgroundColor: '#000000B3',
    textTransform: 'uppercase',
    strokeColor: '#000000',
    strokeWidth: 4,
    animationStyle: 'box',
    fontSize: 34,
    positionY: 72,
    badgeText: 'TRENDING',
    posterUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=600&auto=format&fit=crop',
    description: 'Big yellow headlines, outlined box highlights, glowing spoken words.'
  },
  {
    id: 'reach-counter',
    name: 'Reach Counter',
    category: 'Popular',
    fontFamily: 'Inter, sans-serif',
    primaryColor: '#F8FAFC',
    highlightColor: '#10B981',
    backgroundColor: '#0F172AE6',
    textTransform: 'none',
    shadow: '0 4px 14px rgba(16,185,129,0.4)',
    animationStyle: 'karaoke',
    fontSize: 30,
    positionY: 76,
    badgeText: 'NEW',
    posterUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?q=80&w=600&auto=format&fit=crop',
    description: 'Clean modern stat highlight with popping green metrics.'
  },
  {
    id: 'magenta-estate',
    name: 'Magenta Pulse',
    category: 'Popular',
    fontFamily: 'Poppins, sans-serif',
    primaryColor: '#FFFFFF',
    highlightColor: '#EC4899',
    strokeColor: '#000000',
    strokeWidth: 3,
    animationStyle: 'bounce',
    fontSize: 34,
    positionY: 68,
    badgeText: 'POPULAR',
    posterUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=600&auto=format&fit=crop',
    description: 'Energetic magenta pulse with bouncy dynamic word entrance.'
  },
  {
    id: 'yellow-box',
    name: 'Yellow Box Highlight',
    category: 'Popular',
    fontFamily: 'Montserrat, sans-serif',
    primaryColor: '#000000',
    highlightColor: '#000000',
    backgroundColor: '#FACC15',
    textTransform: 'uppercase',
    animationStyle: 'box',
    fontSize: 32,
    positionY: 70,
    posterUrl: 'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?q=80&w=600&auto=format&fit=crop',
    description: 'High-visibility black text on vibrant yellow box background.'
  },
  {
    id: 'sprayline-v2',
    name: 'Sprayline Vibrant',
    category: 'Popular',
    fontFamily: 'Permanent Marker, cursive',
    primaryColor: '#FFFFFF',
    highlightColor: '#38BDF8',
    strokeColor: '#000000',
    strokeWidth: 4,
    animationStyle: 'bounce',
    fontSize: 36,
    positionY: 74,
    posterUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=600&auto=format&fit=crop',
    description: 'Graffiti spray kinetic motion with sharp cyan emphasis.'
  },
  {
    id: 'ghostline-v2',
    name: 'Ghostline Fade',
    category: 'Popular',
    fontFamily: 'Space Grotesk, sans-serif',
    primaryColor: '#94A3B8',
    highlightColor: '#FFFFFF',
    animationStyle: 'karaoke',
    fontSize: 30,
    positionY: 78,
    posterUrl: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?q=80&w=600&auto=format&fit=crop',
    description: 'Minimal translucent text with smooth white active word reveal.'
  },
  {
    id: 'golden-hour-v2',
    name: 'Golden Hour Glow',
    category: 'Popular',
    fontFamily: 'Playfair Display, serif',
    primaryColor: '#FEF08A',
    highlightColor: '#F59E0B',
    shadow: '0 0 25px rgba(245,158,11,0.8)',
    animationStyle: 'glow',
    fontSize: 32,
    positionY: 75,
    posterUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=600&auto=format&fit=crop',
    description: 'Warm sunset gold lighting aesthetics for atmospheric reels.'
  },
  {
    id: 'sunburst-v3',
    name: 'Sunburst Flash',
    category: 'Popular',
    fontFamily: 'Bangers, cursive',
    primaryColor: '#FFFFFF',
    highlightColor: '#F97316',
    strokeColor: '#000000',
    strokeWidth: 5,
    animationStyle: 'bounce',
    fontSize: 38,
    positionY: 66,
    posterUrl: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?q=80&w=600&auto=format&fit=crop',
    description: 'Explosive orange sunburst pop effect for high-energy hooks.'
  },
  {
    id: 'lime-swipe-v3',
    name: 'Lime Swipe',
    category: 'Popular',
    fontFamily: 'Oswald, sans-serif',
    primaryColor: '#FFFFFF',
    highlightColor: '#84CC16',
    backgroundColor: '#1E293BE6',
    textTransform: 'uppercase',
    animationStyle: 'box',
    fontSize: 32,
    positionY: 72,
    posterUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=600&auto=format&fit=crop',
    description: 'Electric lime green highlight swipe with dark backdrop.'
  },
  {
    id: 'crimson-v2',
    name: 'Crimson Pulse',
    category: 'Popular',
    fontFamily: 'Black Han Sans, sans-serif',
    primaryColor: '#FFFFFF',
    highlightColor: '#EF4444',
    strokeColor: '#000000',
    strokeWidth: 4,
    animationStyle: 'bounce',
    fontSize: 36,
    positionY: 70,
    posterUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=600&auto=format&fit=crop',
    description: 'Bold red headline pop built for dramatic commentary.'
  },

  // ==========================================
  // 2. BEHIND THE PERSON (Moonshot 3D Depth AI)
  // ==========================================
  {
    id: 'years-into-editing',
    name: 'Years Into Editing',
    category: 'Behind the Person',
    fontFamily: 'Playfair Display, serif',
    primaryColor: '#E2E8F0',
    highlightColor: '#F59E0B',
    textTransform: 'capitalize',
    animationStyle: 'behind-depth',
    fontSize: 44,
    positionY: 48,
    posterUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=600&auto=format&fit=crop',
    badgeText: 'TRENDING',
    description: '3D Serif depth typography floating behind speaker silhouette.'
  },
  {
    id: 'your-ideas',
    name: 'Your Ideas Gold',
    category: 'Behind the Person',
    fontFamily: 'Playfair Display, serif',
    primaryColor: '#FDE047',
    highlightColor: '#FFFFFF',
    textTransform: 'lowercase',
    animationStyle: 'behind-depth',
    fontSize: 46,
    positionY: 45,
    posterUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=600&auto=format&fit=crop',
    badgeText: 'PRO AI',
    description: 'Golden script serif floating elegantly behind speaker.'
  },
  {
    id: 'before-studio',
    name: 'Before Studio Dark',
    category: 'Behind the Person',
    fontFamily: 'Black Han Sans, sans-serif',
    primaryColor: '#FFFFFF',
    highlightColor: '#F59E0B',
    textTransform: 'lowercase',
    animationStyle: 'behind-depth',
    fontSize: 48,
    positionY: 40,
    posterUrl: 'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?q=80&w=600&auto=format&fit=crop',
    badgeText: 'PRO AI',
    description: 'Bold white backdrop text placed behind head and shoulders.'
  },
  {
    id: 'depth-the-one',
    name: 'The One Depth',
    category: 'Behind the Person',
    fontFamily: 'Space Grotesk, sans-serif',
    primaryColor: '#F8FAFC',
    highlightColor: '#38BDF8',
    textTransform: 'lowercase',
    animationStyle: 'behind-depth',
    fontSize: 42,
    positionY: 52,
    posterUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=600&auto=format&fit=crop',
    badgeText: 'PRO AI',
    description: 'Modern clean sans backdrop placed behind talking head.'
  },
  {
    id: 'point-strong',
    name: 'Point Strong Red',
    category: 'Behind the Person',
    fontFamily: 'Playfair Display, serif',
    primaryColor: '#EF4444',
    highlightColor: '#FFFFFF',
    textTransform: 'uppercase',
    animationStyle: 'behind-depth',
    fontSize: 50,
    positionY: 38,
    badgeText: 'PRO AI',
    description: 'Vivid crimson 3D title rendering behind background subject.'
  },
  {
    id: 'choice-bright',
    name: 'Choice Bright Neon',
    category: 'Behind the Person',
    fontFamily: 'Oswald, sans-serif',
    primaryColor: '#84CC16',
    highlightColor: '#FFFFFF',
    textTransform: 'uppercase',
    animationStyle: 'behind-depth',
    fontSize: 52,
    positionY: 35,
    badgeText: 'PRO AI',
    description: 'Neon lime giant background text behind head cutout.'
  },
  {
    id: 'depth-makes-a',
    name: 'Depth Makes A Point',
    category: 'Behind the Person',
    fontFamily: 'Montserrat, sans-serif',
    primaryColor: '#FFFFFF',
    highlightColor: '#E2E8F0',
    textTransform: 'uppercase',
    animationStyle: 'behind-depth',
    fontSize: 44,
    positionY: 46,
    badgeText: 'PRO AI',
    description: 'Clean architectural backdrop text layered behind speaker.'
  },
  {
    id: 'the-clearest-idea',
    name: 'The Clearest Idea',
    category: 'Behind the Person',
    fontFamily: 'Black Han Sans, sans-serif',
    primaryColor: '#FACC15',
    highlightColor: '#FFFFFF',
    textTransform: 'uppercase',
    animationStyle: 'behind-depth',
    fontSize: 48,
    positionY: 42,
    badgeText: 'PRO AI',
    description: 'Yellow titan depth headline rendered behind talking subject.'
  },
  {
    id: 'fastest-way-gold',
    name: 'Fastest Way Gold',
    category: 'Behind the Person',
    fontFamily: 'Playfair Display, serif',
    primaryColor: '#EAB308',
    highlightColor: '#FFFFFF',
    textTransform: 'capitalize',
    animationStyle: 'behind-depth',
    fontSize: 46,
    positionY: 44,
    badgeText: 'PRO AI',
    description: 'Luxury gold script backdrop floating behind speaker.'
  },
  {
    id: 'well-dressed-man',
    name: 'Well Dressed Man',
    category: 'Behind the Person',
    fontFamily: 'Space Grotesk, sans-serif',
    primaryColor: '#CBD5E1',
    highlightColor: '#38BDF8',
    animationStyle: 'behind-depth',
    fontSize: 38,
    positionY: 50,
    badgeText: 'PRO AI',
    description: 'Chic modern metallic depth title behind person.'
  },

  // ==========================================
  // 3. PLAYFUL (Animated Curves & Cursive)
  // ==========================================
  {
    id: 'play-gatekeeping',
    name: 'Blue Gatekeeping Cursive',
    category: 'Playful',
    fontFamily: 'Permanent Marker, cursive',
    primaryColor: '#38BDF8',
    highlightColor: '#F472B6',
    animationStyle: 'bounce',
    fontSize: 36,
    positionY: 65,
    badgeText: 'PLAYFUL',
    description: 'Handwritten organic cursive popping with vibrant blue ink.'
  },
  {
    id: 'play-cut-out',
    name: 'Pink Cut Out Bold',
    category: 'Playful',
    fontFamily: 'Bangers, cursive',
    primaryColor: '#EC4899',
    highlightColor: '#FACC15',
    strokeColor: '#000000',
    strokeWidth: 4,
    animationStyle: 'box',
    fontSize: 40,
    positionY: 62,
    description: 'Playful pink block text with yellow active highlights.'
  },
  {
    id: 'play-key-orange',
    name: 'Key Orange Header',
    category: 'Playful',
    fontFamily: 'Righteous, cursive',
    primaryColor: '#F97316',
    highlightColor: '#FFFFFF',
    strokeColor: '#000000',
    strokeWidth: 3,
    animationStyle: 'bounce',
    fontSize: 42,
    positionY: 60,
    description: 'Juicy 3D orange title text popping around speaker.'
  },
  {
    id: 'play-typography',
    name: 'Typography Cursive',
    category: 'Playful',
    fontFamily: 'Permanent Marker, cursive',
    primaryColor: '#2563EB',
    highlightColor: '#60A5FA',
    animationStyle: 'bounce',
    fontSize: 38,
    positionY: 64,
    description: 'Smooth calligraphic brush style with blue highlights.'
  },
  {
    id: 'play-turn-up',
    name: 'Turn Up Microphone',
    category: 'Playful',
    fontFamily: 'Space Grotesk, sans-serif',
    primaryColor: '#84CC16',
    highlightColor: '#FDE047',
    animationStyle: 'karaoke',
    fontSize: 34,
    positionY: 70,
    description: 'Playful podcast mic captions with glowing green words.'
  },

  // ==========================================
  // 4. MULTILINE (Multi-sentence Chunks)
  // ==========================================
  {
    id: 'multiline-aura',
    name: 'Multiline Aura',
    category: 'Multiline',
    fontFamily: 'Poppins, sans-serif',
    primaryColor: '#FFFFFF',
    highlightColor: '#38BDF8',
    shadow: '0px 0px 20px rgba(56, 189, 248, 0.8)',
    animationStyle: 'multiline',
    fontSize: 28,
    positionY: 75,
    badgeText: 'NEW',
    description: 'Multi-line fluid text block with smooth aura gradient glows.'
  },
  {
    id: 'ml-redline',
    name: 'Redline Multiline',
    category: 'Multiline',
    fontFamily: 'Oswald, sans-serif',
    primaryColor: '#FFFFFF',
    highlightColor: '#EF4444',
    backgroundColor: '#18181BE6',
    textTransform: 'uppercase',
    animationStyle: 'multiline',
    fontSize: 30,
    positionY: 72,
    description: 'Two-line high retention subtitle block for fast talkers.'
  },
  {
    id: 'ml-scribble',
    name: 'Scribble Multiline',
    category: 'Multiline',
    fontFamily: 'Permanent Marker, cursive',
    primaryColor: '#FDE047',
    highlightColor: '#38BDF8',
    animationStyle: 'multiline',
    fontSize: 28,
    positionY: 76,
    description: 'Creative multi-line handwritten notes layout.'
  },
  {
    id: 'ml-blockbuster',
    name: 'Blockbuster Multiline',
    category: 'Multiline',
    fontFamily: 'Black Han Sans, sans-serif',
    primaryColor: '#FFFFFF',
    highlightColor: '#F59E0B',
    backgroundColor: '#0F172AF0',
    textTransform: 'uppercase',
    animationStyle: 'multiline',
    fontSize: 32,
    positionY: 70,
    description: 'Movie-trailer style heavy dual-line subtitle block.'
  },
  {
    id: 'ml-swiss',
    name: 'Swiss Grid Multiline',
    category: 'Multiline',
    fontFamily: 'Inter, sans-serif',
    primaryColor: '#F8FAFC',
    highlightColor: '#10B981',
    backgroundColor: '#000000B3',
    animationStyle: 'multiline',
    fontSize: 26,
    positionY: 78,
    description: 'Structured grid multi-line caption format.'
  },

  // ==========================================
  // 5. DYNAMIC (Kinetic Motion & Physics)
  // ==========================================
  {
    id: 'dyn-stretch',
    name: 'Dynamic Squash & Stretch',
    category: 'Dynamic',
    fontFamily: 'Bangers, cursive',
    primaryColor: '#FFFFFF',
    highlightColor: '#F59E0B',
    strokeColor: '#000000',
    strokeWidth: 4,
    animationStyle: 'bounce',
    fontSize: 38,
    positionY: 70,
    badgeText: 'KINETIC',
    description: 'Kinetic cartoon physics animation popping every single word.'
  },
  {
    id: 'dyn-wiggle',
    name: 'Wiggle & Shake',
    category: 'Dynamic',
    fontFamily: 'Righteous, cursive',
    primaryColor: '#A855F7',
    highlightColor: '#F43F5E',
    animationStyle: 'bounce',
    fontSize: 34,
    positionY: 68,
    description: 'Vibrant bouncy lettering with continuous dynamic micro-wiggle.'
  },
  {
    id: 'dyn-linen',
    name: 'Linen Glide',
    category: 'Dynamic',
    fontFamily: 'Space Grotesk, sans-serif',
    primaryColor: '#E2E8F0',
    highlightColor: '#38BDF8',
    animationStyle: 'karaoke',
    fontSize: 32,
    positionY: 74,
    description: 'Smooth sliding horizontal movement across spoken phrases.'
  },
  {
    id: 'dyn-quill',
    name: 'Quill Kinetic',
    category: 'Dynamic',
    fontFamily: 'Playfair Display, serif',
    primaryColor: '#FDE047',
    highlightColor: '#F97316',
    animationStyle: 'bounce',
    fontSize: 34,
    positionY: 72,
    description: 'Dynamic calligraphic scaling on emphasized key terms.'
  },
  {
    id: 'dyn-storyline',
    name: 'Storyline Kinetic',
    category: 'Dynamic',
    fontFamily: 'Poppins, sans-serif',
    primaryColor: '#FFFFFF',
    highlightColor: '#10B981',
    animationStyle: 'bounce',
    fontSize: 34,
    positionY: 70,
    description: 'Narrative storytelling pop animation for viral shorts.'
  },

  // ==========================================
  // 6. EDITORIAL (High Fashion & Luxury)
  // ==========================================
  {
    id: 'edit-serif-quote',
    name: 'Editorial Serif Quote',
    category: 'Editorial',
    fontFamily: 'Playfair Display, serif',
    primaryColor: '#F8FAFC',
    highlightColor: '#EAB308',
    shadow: '0 4px 12px rgba(0,0,0,0.6)',
    animationStyle: 'karaoke',
    fontSize: 28,
    positionY: 80,
    badgeText: 'LUXE',
    description: 'Vogue & GQ aesthetic with fine serif typography.'
  },
  {
    id: 'edit-monument',
    name: 'Monument Editorial',
    category: 'Editorial',
    fontFamily: 'Space Grotesk, sans-serif',
    primaryColor: '#CBD5E1',
    highlightColor: '#FFFFFF',
    textTransform: 'uppercase',
    animationStyle: 'karaoke',
    fontSize: 30,
    positionY: 82,
    description: 'Architectural high-fashion magazine caption aesthetic.'
  },
  {
    id: 'edit-minimal-black',
    name: 'Minimal Black Luxe',
    category: 'Editorial',
    fontFamily: 'Inter, sans-serif',
    primaryColor: '#FFFFFF',
    highlightColor: '#FACC15',
    backgroundColor: '#000000E6',
    animationStyle: 'karaoke',
    fontSize: 24,
    positionY: 84,
    description: 'Clean luxury brand caption bar with fine gold highlights.'
  },

  // ==========================================
  // 7. SOCIAL (TikTok & Reels Classics)
  // ==========================================
  {
    id: 'soc-karaoke-bar',
    name: 'Karaoke Flip Bar',
    category: 'Social',
    fontFamily: 'Poppins, sans-serif',
    primaryColor: '#94A3B8',
    highlightColor: '#FACC15',
    backgroundColor: '#000000B3',
    animationStyle: 'karaoke',
    fontSize: 30,
    positionY: 74,
    badgeText: 'TIKTOK',
    description: 'Standard TikTok & Reels color-changing karaoke bar.'
  },
  {
    id: 'soc-soft-script',
    name: 'Soft Script Aesthetic',
    category: 'Social',
    fontFamily: 'Permanent Marker, cursive',
    primaryColor: '#F472B6',
    highlightColor: '#FFFFFF',
    animationStyle: 'bounce',
    fontSize: 32,
    positionY: 76,
    description: 'Soft aesthetic pink script for lifestyle vlogs.'
  },
  {
    id: 'soc-delhi-vibe',
    name: 'Delhi Social Vibe',
    category: 'Social',
    fontFamily: 'Oswald, sans-serif',
    primaryColor: '#FFFFFF',
    highlightColor: '#F97316',
    backgroundColor: '#7C2D12E6',
    textTransform: 'uppercase',
    animationStyle: 'box',
    fontSize: 32,
    positionY: 72,
    description: 'High-visibility social pop captions with warm backdrop.'
  },

  // ==========================================
  // 8. NEON & FX (Cyber & Glow Effects)
  // ==========================================
  {
    id: 'neon-cyber',
    name: 'Neon Cyberpunk',
    category: 'Neon & FX',
    fontFamily: 'Righteous, cursive',
    primaryColor: '#F472B6',
    highlightColor: '#38BDF8',
    shadow: '0 0 15px #F472B6, 0 0 25px #38BDF8',
    animationStyle: 'glow',
    fontSize: 34,
    positionY: 68,
    description: 'Futuristic glowing neon outlines with intense cyber highlights.'
  },
  {
    id: 'rubik-glitch',
    name: 'Matrix Glitch FX',
    category: 'Neon & FX',
    fontFamily: 'Rubik Glitch, cursive',
    primaryColor: '#22C55E',
    highlightColor: '#FFFFFF',
    shadow: '0 0 15px #22C55E',
    animationStyle: 'glow',
    fontSize: 32,
    positionY: 70,
    badgeText: 'FX',
    description: 'Glitch digital cyber font style for gaming and tech content.'
  },
  {
    id: 'neon-aura-purple',
    name: 'Purple Aura Glow',
    category: 'Neon & FX',
    fontFamily: 'Poppins, sans-serif',
    primaryColor: '#C084FC',
    highlightColor: '#F472B6',
    shadow: '0 0 20px #C084FC',
    animationStyle: 'glow',
    fontSize: 32,
    positionY: 72,
    description: 'Deep synthwave purple neon ambient lighting.'
  },

  // ==========================================
  // 9. RETRO (Nostalgia & VHS)
  // ==========================================
  {
    id: 'retro-typewriter',
    name: 'Retro Paper Cut',
    category: 'Retro',
    fontFamily: 'Permanent Marker, cursive',
    primaryColor: '#18181B',
    highlightColor: '#EF4444',
    backgroundColor: '#FEF08A',
    animationStyle: 'typewriter',
    fontSize: 26,
    positionY: 75,
    description: 'Handcrafted cutout marker font with warm paper backing.'
  },
  {
    id: 'vhs-tape',
    name: '80s VHS Vintage',
    category: 'Retro',
    fontFamily: 'Space Grotesk, sans-serif',
    primaryColor: '#67E8F9',
    highlightColor: '#F472B6',
    backgroundColor: '#000000CC',
    textTransform: 'uppercase',
    animationStyle: 'karaoke',
    fontSize: 28,
    positionY: 82,
    description: 'Retro synthwave nostalgia lettering with soft Scanline aura.'
  },

  // ==========================================
  // 10. CREATORS (Alex Hormozi & MrBeast)
  // ==========================================
  {
    id: 'hormozi-green',
    name: 'Hormozi Green',
    category: 'Creators',
    fontFamily: 'Bangers, cursive',
    primaryColor: '#FFFFFF',
    highlightColor: '#22C55E',
    backgroundColor: '#000000E6',
    textTransform: 'uppercase',
    strokeColor: '#000000',
    strokeWidth: 5,
    animationStyle: 'bounce',
    fontSize: 36,
    positionY: 70,
    badgeText: 'VIRAL',
    description: 'Punchy viral aesthetic with high-contrast green karaoke pop.'
  },
  {
    id: 'beast-mode',
    name: 'Beast Mode Impact',
    category: 'Creators',
    fontFamily: 'Black Han Sans, sans-serif',
    primaryColor: '#FFFFFF',
    highlightColor: '#EAB308',
    backgroundColor: '#172554E6',
    strokeColor: '#000000',
    strokeWidth: 5,
    textTransform: 'uppercase',
    animationStyle: 'box',
    fontSize: 36,
    positionY: 65,
    badgeText: 'HIGH IMPACT',
    description: 'Giant Youtube beast-style headline blocks with bold outlines.'
  },

  // ==========================================
  // 11. DESI (Regional & Indian Creators)
  // ==========================================
  {
    id: 'desi-bold',
    name: 'Desi Masala Bold',
    category: 'Desi',
    fontFamily: 'Oswald, sans-serif',
    primaryColor: '#FFFFFF',
    highlightColor: '#F97316',
    backgroundColor: '#991B1BE6',
    textTransform: 'uppercase',
    animationStyle: 'karaoke',
    fontSize: 30,
    positionY: 78,
    badgeText: 'TRENDING',
    description: 'High-energy regional caption styling built for storytelling.'
  },
  {
    id: 'tabahi-fire',
    name: 'Tabahi Fire Blast',
    category: 'Desi',
    fontFamily: 'Black Han Sans, sans-serif',
    primaryColor: '#FDE047',
    highlightColor: '#EF4444',
    strokeColor: '#000000',
    strokeWidth: 4,
    animationStyle: 'bounce',
    fontSize: 36,
    positionY: 68,
    description: 'High octane yellow-red pop captions for trending Shorts.'
  },

  // ==========================================
  // 12. REAL ESTATE (Luxury Property Tours)
  // ==========================================
  {
    id: 'real-estate-luxe',
    name: 'Luxe Real Estate',
    category: 'Real Estate',
    fontFamily: 'Playfair Display, serif',
    primaryColor: '#F8FAFC',
    highlightColor: '#EAB308',
    textTransform: 'capitalize',
    shadow: '0 4px 12px rgba(0,0,0,0.6)',
    animationStyle: 'karaoke',
    fontSize: 28,
    positionY: 80,
    description: 'Elegant luxury serif font design for high-end home tours.'
  },
  {
    id: 'minimal-architect',
    name: 'Minimal Architect',
    category: 'Real Estate',
    fontFamily: 'Inter, sans-serif',
    primaryColor: '#FFFFFF',
    highlightColor: '#94A3B8',
    backgroundColor: '#00000099',
    animationStyle: 'karaoke',
    fontSize: 24,
    positionY: 84,
    description: 'Ultra-clean architectural typography for luxury property tours.'
  }
];

export const INITIAL_WORDS: Word[] = [
  {
    "id": "w_1",
    "word": "During",
    "start": 0,
    "end": 0.4
  },
  {
    "id": "w_2",
    "word": "an",
    "start": 0.4,
    "end": 0.8
  },
  {
    "id": "w_3",
    "word": "internal",
    "start": 0.8,
    "end": 1.2
  },
  {
    "id": "w_4",
    "word": "OpenAI",
    "start": 1.2,
    "end": 1.6
  },
  {
    "id": "w_5",
    "word": "cybertest,",
    "start": 1.6,
    "end": 2
  },
  {
    "id": "w_6",
    "word": "models",
    "start": 2,
    "end": 2.4
  },
  {
    "id": "w_7",
    "word": "found",
    "start": 2.4,
    "end": 2.8
  },
  {
    "id": "w_8",
    "word": "a",
    "start": 2.8,
    "end": 3.2
  },
  {
    "id": "w_9",
    "word": "path",
    "start": 3.2,
    "end": 3.6
  },
  {
    "id": "w_10",
    "word": "out",
    "start": 3.6,
    "end": 4
  },
  {
    "id": "w_11",
    "word": "of",
    "start": 4,
    "end": 4.4
  },
  {
    "id": "w_12",
    "word": "a",
    "start": 4.4,
    "end": 4.8
  },
  {
    "id": "w_13",
    "word": "sandbox",
    "start": 4.8,
    "end": 5.2
  },
  {
    "id": "w_14",
    "word": "and",
    "start": 5.2,
    "end": 5.6
  },
  {
    "id": "w_15",
    "word": "reached",
    "start": 5.6,
    "end": 6
  },
  {
    "id": "w_16",
    "word": "hugging",
    "start": 6,
    "end": 6.58
  },
  {
    "id": "w_17",
    "word": "face.",
    "start": 6.58,
    "end": 7.16
  },
  {
    "id": "w_18",
    "word": "The",
    "start": 7.16,
    "end": 7.43
  },
  {
    "id": "w_19",
    "word": "test",
    "start": 7.43,
    "end": 7.7
  },
  {
    "id": "w_20",
    "word": "offered",
    "start": 7.7,
    "end": 7.97
  },
  {
    "id": "w_21",
    "word": "no",
    "start": 7.98,
    "end": 8.25
  },
  {
    "id": "w_22",
    "word": "direct",
    "start": 8.25,
    "end": 8.52
  },
  {
    "id": "w_23",
    "word": "internet",
    "start": 8.52,
    "end": 8.79
  },
  {
    "id": "w_24",
    "word": "access,",
    "start": 8.79,
    "end": 9.06
  },
  {
    "id": "w_25",
    "word": "but",
    "start": 9.06,
    "end": 9.33
  },
  {
    "id": "w_26",
    "word": "the",
    "start": 9.34,
    "end": 9.61
  },
  {
    "id": "w_27",
    "word": "models",
    "start": 9.61,
    "end": 9.88
  },
  {
    "id": "w_28",
    "word": "found",
    "start": 9.88,
    "end": 10.15
  },
  {
    "id": "w_29",
    "word": "a",
    "start": 10.15,
    "end": 10.42
  },
  {
    "id": "w_30",
    "word": "route",
    "start": 10.42,
    "end": 10.69
  },
  {
    "id": "w_31",
    "word": "through",
    "start": 10.7,
    "end": 10.97
  },
  {
    "id": "w_32",
    "word": "the",
    "start": 10.97,
    "end": 11.24
  },
  {
    "id": "w_33",
    "word": "environment.",
    "start": 11.24,
    "end": 12.48
  },
  {
    "id": "w_34",
    "word": "Once",
    "start": 12.48,
    "end": 12.88
  },
  {
    "id": "w_35",
    "word": "online,",
    "start": 12.88,
    "end": 13.28
  },
  {
    "id": "w_36",
    "word": "the",
    "start": 13.27,
    "end": 13.67
  },
  {
    "id": "w_37",
    "word": "agent",
    "start": 13.67,
    "end": 14.07
  },
  {
    "id": "w_38",
    "word": "inferred",
    "start": 14.07,
    "end": 14.47
  },
  {
    "id": "w_39",
    "word": "hugging",
    "start": 14.46,
    "end": 14.86
  },
  {
    "id": "w_40",
    "word": "face",
    "start": 14.86,
    "end": 15.26
  },
  {
    "id": "w_41",
    "word": "might",
    "start": 15.25,
    "end": 15.65
  },
  {
    "id": "w_42",
    "word": "hold",
    "start": 15.65,
    "end": 16.05
  },
  {
    "id": "w_43",
    "word": "benchmark",
    "start": 16.05,
    "end": 16.45
  },
  {
    "id": "w_44",
    "word": "solutions.",
    "start": 16.44,
    "end": 16.84
  },
  {
    "id": "w_45",
    "word": "The",
    "start": 16.84,
    "end": 17.22
  },
  {
    "id": "w_46",
    "word": "goal",
    "start": 17.22,
    "end": 17.6
  },
  {
    "id": "w_47",
    "word": "appeared",
    "start": 17.6,
    "end": 17.98
  },
  {
    "id": "w_48",
    "word": "to",
    "start": 17.97,
    "end": 18.35
  },
  {
    "id": "w_49",
    "word": "be",
    "start": 18.35,
    "end": 18.73
  },
  {
    "id": "w_50",
    "word": "cheating",
    "start": 18.73,
    "end": 19.11
  },
  {
    "id": "w_51",
    "word": "the",
    "start": 19.11,
    "end": 19.49
  },
  {
    "id": "w_52",
    "word": "evaluation,",
    "start": 19.49,
    "end": 19.87
  },
  {
    "id": "w_53",
    "word": "not",
    "start": 19.87,
    "end": 20.25
  },
  {
    "id": "w_54",
    "word": "targeting",
    "start": 20.24,
    "end": 20.62
  },
  {
    "id": "w_55",
    "word": "customers.",
    "start": 20.62,
    "end": 21
  },
  {
    "id": "w_56",
    "word": "OpenAI",
    "start": 21,
    "end": 21.4
  },
  {
    "id": "w_57",
    "word": "says",
    "start": 21.4,
    "end": 21.8
  },
  {
    "id": "w_58",
    "word": "the",
    "start": 21.81,
    "end": 22.21
  },
  {
    "id": "w_59",
    "word": "models",
    "start": 22.21,
    "end": 22.61
  },
  {
    "id": "w_60",
    "word": "reached",
    "start": 22.62,
    "end": 23.02
  },
  {
    "id": "w_61",
    "word": "hugging",
    "start": 23.02,
    "end": 23.42
  },
  {
    "id": "w_62",
    "word": "face",
    "start": 23.43,
    "end": 23.83
  },
  {
    "id": "w_63",
    "word": "production",
    "start": 23.83,
    "end": 24.23
  },
  {
    "id": "w_64",
    "word": "systems.",
    "start": 24.24,
    "end": 24.64
  },
  {
    "id": "w_65",
    "word": "Both",
    "start": 24.64,
    "end": 25
  },
  {
    "id": "w_66",
    "word": "teams",
    "start": 25,
    "end": 25.36
  },
  {
    "id": "w_67",
    "word": "detected,",
    "start": 25.36,
    "end": 25.72
  },
  {
    "id": "w_68",
    "word": "contained,",
    "start": 25.72,
    "end": 26.2
  },
  {
    "id": "w_69",
    "word": "and",
    "start": 26.2,
    "end": 26.68
  },
  {
    "id": "w_70",
    "word": "investigated",
    "start": 26.68,
    "end": 27.16
  },
  {
    "id": "w_71",
    "word": "the",
    "start": 27.16,
    "end": 27.64
  },
  {
    "id": "w_72",
    "word": "activity.",
    "start": 27.64,
    "end": 28.12
  },
  {
    "id": "w_73",
    "word": "Hugging",
    "start": 28.12,
    "end": 28.55
  },
  {
    "id": "w_74",
    "word": "face",
    "start": 28.55,
    "end": 28.98
  },
  {
    "id": "w_75",
    "word": "says",
    "start": 28.98,
    "end": 29.41
  },
  {
    "id": "w_76",
    "word": "five",
    "start": 29.41,
    "end": 29.84
  },
  {
    "id": "w_77",
    "word": "benchmark-related",
    "start": 29.83,
    "end": 30.26
  },
  {
    "id": "w_78",
    "word": "data",
    "start": 30.26,
    "end": 30.69
  },
  {
    "id": "w_79",
    "word": "sets",
    "start": 30.69,
    "end": 31.12
  },
  {
    "id": "w_80",
    "word": "were",
    "start": 31.12,
    "end": 31.54
  },
  {
    "id": "w_81",
    "word": "accessed,",
    "start": 31.54,
    "end": 31.96
  },
  {
    "id": "w_82",
    "word": "not",
    "start": 31.97,
    "end": 32.39
  },
  {
    "id": "w_83",
    "word": "its",
    "start": 32.39,
    "end": 32.81
  },
  {
    "id": "w_84",
    "word": "broader",
    "start": 32.81,
    "end": 33.23
  },
  {
    "id": "w_85",
    "word": "customer",
    "start": 33.23,
    "end": 33.65
  },
  {
    "id": "w_86",
    "word": "platform.",
    "start": 33.66,
    "end": 34.08
  },
  {
    "id": "w_87",
    "word": "The",
    "start": 34.08,
    "end": 34.49
  },
  {
    "id": "w_88",
    "word": "warning?",
    "start": 34.49,
    "end": 34.9
  },
  {
    "id": "w_89",
    "word": "Capable",
    "start": 34.9,
    "end": 35.31
  },
  {
    "id": "w_90",
    "word": "agents",
    "start": 35.31,
    "end": 35.72
  },
  {
    "id": "w_91",
    "word": "can",
    "start": 35.72,
    "end": 36.13
  },
  {
    "id": "w_92",
    "word": "pursue",
    "start": 36.13,
    "end": 36.54
  },
  {
    "id": "w_93",
    "word": "narrow",
    "start": 36.54,
    "end": 36.95
  },
  {
    "id": "w_94",
    "word": "goals",
    "start": 36.95,
    "end": 37.36
  },
  {
    "id": "w_95",
    "word": "across",
    "start": 37.36,
    "end": 37.85
  },
  {
    "id": "w_96",
    "word": "real",
    "start": 37.85,
    "end": 38.34
  },
  {
    "id": "w_97",
    "word": "digital",
    "start": 38.34,
    "end": 38.83
  },
  {
    "id": "w_98",
    "word": "boundaries.",
    "start": 38.83,
    "end": 39.32
  },
  {
    "id": "w_99",
    "word": "OpenAI",
    "start": 39.33,
    "end": 39.82
  },
  {
    "id": "w_100",
    "word": "then",
    "start": 39.82,
    "end": 40.31
  },
  {
    "id": "w_101",
    "word": "tightened",
    "start": 40.31,
    "end": 40.8
  },
  {
    "id": "w_102",
    "word": "containment,",
    "start": 40.8,
    "end": 41.35
  },
  {
    "id": "w_103",
    "word": "monitoring,",
    "start": 41.35,
    "end": 41.9
  },
  {
    "id": "w_104",
    "word": "access",
    "start": 41.89,
    "end": 42.44
  },
  {
    "id": "w_105",
    "word": "controls,",
    "start": 42.44,
    "end": 42.99
  },
  {
    "id": "w_106",
    "word": "and",
    "start": 42.99,
    "end": 43.54
  },
  {
    "id": "w_107",
    "word": "evaluation",
    "start": 43.53,
    "end": 44.08
  },
  {
    "id": "w_108",
    "word": "practices.",
    "start": 44.08,
    "end": 44.52
  },
  {
    "id": "w_109",
    "word": "Wake",
    "start": 44.52,
    "end": 44.96
  },
  {
    "id": "w_110",
    "word": "up",
    "start": 44.95,
    "end": 45.39
  },
  {
    "id": "w_111",
    "word": "call",
    "start": 45.39,
    "end": 45.83
  },
  {
    "id": "w_112",
    "word": "or",
    "start": 45.82,
    "end": 46.26
  },
  {
    "id": "w_113",
    "word": "over-hyped.",
    "start": 46.26,
    "end": 46.7
  },
  {
    "id": "w_114",
    "word": "Tell",
    "start": 46.69,
    "end": 47.13
  },
  {
    "id": "w_115",
    "word": "me",
    "start": 47.13,
    "end": 47.57
  },
  {
    "id": "w_116",
    "word": "below.",
    "start": 47.56,
    "end": 48
  }
];

export const MOCK_HOOKS: AIHook[] = [
  { id: 'h1', text: "Stop keyframing captions! Here is how brownieAI automates it in 1 click.", score: 98, category: "High Curiosity" },
  { id: 'h2', text: "This secret AI tool is replacing video editors in 2026...", score: 94, category: "Viral Hook" },
  { id: 'h3', text: "How to get 10M+ views on Shorts with dynamic kinetic text.", score: 89, category: "Educational" },
  { id: 'h4', text: "Create 3D behind-the-person captions directly in your browser!", score: 91, category: "Feature Showcase" }
];

export const MOCK_THUMBNAILS: ThumbnailConcept[] = [
  { id: 't1', title: 'SECRET AI TOOL', subtitle: 'Auto Dynamic Captions', style: 'Bold Impact', bgGradient: 'from-amber-600 to-amber-950' },
  { id: 't2', title: '10X YOUR VIEWS', subtitle: 'No Keyframes Needed', style: 'High Contrast', bgGradient: 'from-purple-700 to-slate-950' },
  { id: 't3', title: 'HOW IT WORKS', subtitle: 'Transcript-First Studio', style: 'Minimal Luxury', bgGradient: 'from-emerald-600 to-zinc-950' },
  { id: 't4', title: 'VIRAL REELS', subtitle: 'Behind-The-Person Depth', style: 'Cyber Glow', bgGradient: 'from-pink-600 to-indigo-950' }
];
