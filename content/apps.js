// The Cerniera portfolio. Order here doesn't matter: the site lists the cornerstones, then the
// complementary apps, each alphabetically. role is 'cornerstone' or 'complementary'.
// Every fact here comes from the app's own repository
// (README, AndroidManifest.xml, source). Edit this file, then run `node build.js`.

const GH = 'https://github.com/cerniera-studio';

// How a build is published: 'release' (GitHub Releases, APK attached) or 'actions' (Actions artifact).
const releases = (repo) => ({ kind: 'release', url: `${GH}/${repo}/releases/latest` });
const actions = (repo) => ({ kind: 'actions', url: `${GH}/${repo}/actions` });

const OPEN_METEO = {
  name: 'Open-Meteo',
  url: 'https://open-meteo.com/',
  policy: 'https://open-meteo.com/en/terms',
};

// Android's own lookup of a place's name or position. On most phones Google provides it.
const PLACE_LOOKUP = {
  name: 'Your phone’s place lookup',
  url: 'https://developer.android.com/reference/android/location/Geocoder',
  policy: 'https://policies.google.com/privacy',
};

// backup: what Android's own backup carries, when the app takes part in it (from its manifest and rules).
// unlisted: the app has a privacy policy here, but no page of its own and no place in apps.json yet.
module.exports = [
  {
    slug: 'solco',
    role: 'cornerstone',
    // Previews: the app on the cover and the main screen, chosen by hand from the emulator's pictures
    // (from: 'release' = the newest build on main; from: 'branch' = the app's screenshots branch).
    previews: [
      { from: 'release', path: 'shot-preview-solco.png', label: 'Cover screen' },
      { from: 'release', path: 'shot-shape-main-portrait-solco.png', label: 'Main screen' },
    ],
    name: 'Solco',
    repo: 'Solco',
    kind: 'Live wallpaper',
    line: 'A live wallpaper of grain and light, moved only by the fold, your finger and the sun.',
    intro: 'Nothing on it moves unless something moves it. In Orbita, opening the phone stirs the grain one way along rings centred on the hinge and closing it the other, while the sun or moon rides a ring round the crease, low at dawn and highest at noon.',
    features: [
      ['Seven styles, seven finishes', 'Crinale, Deserto, Marea, Orbita, Orma, Scia and Sentiero, each moved by a different force, in Bronzo, Carbonio, Grafite, Notte, Tabacco, Verderame or Visconti.'],
      ['The sky at your place', 'The disc is the sun by day and the moon by night, with tonight’s true phase. On every style it dims and softens under the real cloud, the planets fade with it, and all lift when the sky clears. Deserto, Orma and Scia feel the real wind outside.'],
      ['Deserto, Orma and Sentiero', 'Sand drawn grain by grain under one real sky: a great dune, today’s footprints walking away to the horizon, and raked gravel marked by your touch. The sun, moon and planets stand over them in their true directions, and the light falls from their side.'],
      ['Sand you can feel', 'Draw a finger through it and the sand gives way: it heaps ahead, banks on both sides and throws its own shadow, and the ripples bend round you, then return. The phone answers with the faintest tick for the grain and a firmer one at each ripple.'],
      ['Scia', 'The sun or moon over open water, and the wake of light it lays towards you, each glint a wave that has tilted to catch it. The real wind breaks the wake wide; unfolding parts a swell from the hinge.'],
      ['Crinale', 'Your last seven days as seven ridges, rising in the hours you had the phone unfolded. Today’s stands nearest and grows as the day goes.'],
      ['Concentrato', 'A fast fold, read from the hinge sensor, leaves the bands emptier for a moment.'],
      ['Sipario', 'A second wallpaper of five scenes drawn at the Fold’s own scale: unfold, and the door swings away from what was standing beside it.'],
      ['Still at rest', 'Frames run only while grain is moving, after a fold or a touch, and once a minute for the sun. Scia’s water is the exception: it flows while you look, then slows to stillness, and runs on only while the phone charges.'],
    ],
    download: releases('Solco'),
    permissions: [
      ['Approximate location', 'Optional. Places the sun and moon, and fetches the cloud over them and the wind for Deserto, Orma and Scia. Without it, Solco uses a default place.'],
      ['Physical activity', 'Optional. Only for Orma, which presses today’s steps into the sand.'],
      ['Internet', 'Only for the weather outside: the cloud over the sun and moon, and the wind for Deserto, Orma and Scia.'],
      ['Live wallpaper', 'So Solco can be set as your wallpaper.'],
      ['Vibration', 'Only to let you feel the sand under your finger. Turn it off in Solco’s settings.'],
    ],
    policyDate: '2 January 2027',
    sent: [
      { to: OPEN_METEO, what: 'Your latitude and longitude, rounded to two decimal places (about a kilometre), at most every 20 minutes and only while Solco is on screen.' },
    ],
    kept: [
      'Your chosen style and finish.',
      'For Crinale’s ridges, how many minutes the phone was unfolded in each hour of each day.',
      'Orma’s step count for today, read from the phone’s own step counter.',
      'Sentiero’s touches on the home screen: today only, raked away at midnight, and only while Sentiero is chosen.',
      'If Fold Widgets is installed, Copertina takes two colours from the artwork of what is playing. Only the colours pass between the two apps, on the phone.',
    ],
  },
  {
    slug: 'fold-widgets',
    role: 'cornerstone',
    // Previews: the app on the cover and the main screen, chosen by hand from the emulator's pictures
    // (from: 'release' = the newest build on main; from: 'branch' = the app's screenshots branch).
    previews: [
      { from: 'branch', branch: 'screens-api33-swiftshader', path: 'showcase/cover.png', label: 'Cover screen' },
      { from: 'branch', branch: 'screens-api33-swiftshader', path: 'showcase/main.png', label: 'Main screen' },
    ],
    name: 'Fold Widgets',
    repo: 'fold-widgets',
    kind: 'Cover-screen widgets',
    line: 'Music, agenda, weather and the month for the cover screen, in glass that reads the wallpaper behind it.',
    intro: 'Widgets drawn for each screen of the Fold. Every one resizes freely and is redrawn at its exact size, choosing its arrangement by shape, from a single column on the turned cover screen to a full page on the main screen.',
    features: [
      ['Music', 'Whatever is playing, from whichever player is active: Spotify, Poweramp, any app with a media session. At full size, the album, the time played and left, and previous and next.'],
      ['Agenda and Month', 'Today, then the next two weeks from your calendars. At full size, what is coming up next and the week ahead. The month, Monday first, busy days dotted.'],
      ['Weather', 'Temperature, sky and the day’s range, with the coming hours on the large widget.'],
      ['Glass finishes', 'Cristallo, Vetro, Goccia, Smoked glass, Membrane, Rosso lacquer, Avorio, Carbonio, Ceramica and Ottone adapt to the wallpaper behind each widget; Visconti and Paper are fixed.'],
    ],
    download: actions('fold-widgets'),
    permissions: [
      ['Notification access', 'The only way Android lets an app see other apps’ media sessions, for the Music widget. No notification content is read.'],
      ['Calendar', 'For the Agenda, Month and Momento widgets, read on the phone. If you turn on Partenza’s leave-by times, where your next event is also gets looked up, as set out under “What leaves your phone”.'],
      ['All-files access', 'Since Android 13, the only way to read the wallpaper image, so the glass can show what is behind it. Nothing else is read. Not in the Google Play version, where the glass takes the wallpaper’s colours or an image you choose.'],
      ['Accessibility service (Live mode)', 'Optional, and not in the Google Play version. Notices the launcher scrolling between home-screen pages so the glass keeps matching the wallpaper behind it.'],
      ['Approximate location', 'Optional. “Use my location” for the weather, and where the drive starts for Partenza’s leave-by times. “Allow all the time” is only for Partenza, after a notice saying what it is for: it lets a leave-by time start from where you are, even when the app is closed or not in use.'],
      ['Internet', 'For the weather and, if you set it up, Partenza.'],
    ],
    sent: [
      { to: OPEN_METEO, what: 'The latitude and longitude of your weather place (for the forecast and air quality), and the words you type when searching for a place.' },
      { to: PLACE_LOOKUP, what: 'Your approximate location, if you use it for the weather, to find the name of the town. With Partenza on, also the place written in your next calendar event, to find it on the map. This is part of Android; on most phones Google provides it.' },
      { to: { name: 'TomTom', url: 'https://www.tomtom.com/', policy: 'https://www.tomtom.com/privacy/' }, what: 'Only if you add your own TomTom key to turn Partenza on: your approximate location, or where the phone was last seen, and where your next event is, to time the drive. If the phone can’t find the event’s place, the place as written in your calendar. Your key goes with each request, to TomTom alone. The event’s title is never sent.' },
    ],
    kept: [
      'Your widget settings, finishes and places, and the last forecast.',
      'A wallpaper image you choose yourself for the glass, if you choose one.',
      'What Momento has learned from your taps: which widget you reach for at which time of the week. Settings lists it, with a reset.',
      'With Partenza on: your TomTom key, where the phone was last seen, your next event’s title, time and place, the places already looked up, and a log of recent checks.',
      'Some of this is shared with our other apps if you have them, on the phone alone: your next event and when to leave for it with Fold Taskbar and Cielo, and two colours from the artwork of what is playing with Solco. In return, Momento reads your next reminder from Nodo, the article you are part-way through from Dorso, and the forecast from Cielo.',
    ],
    backup: 'If Android’s own backup is on, what Fold Widgets keeps is part of your phone’s backup in your Google account. That includes your places, and with Partenza on, your TomTom key and its record of your next event and where the phone was last seen.',
    policyDate: '26 December 2026',
  },
  {
    slug: 'nastro',
    role: 'cornerstone',
    // Previews: the app on the cover and the main screen, chosen by hand from the emulator's pictures
    // (from: 'release' = the newest build on main; from: 'branch' = the app's screenshots branch).
    previews: [
      { from: 'release', path: 'showcase-cover-still.png', label: 'Cover screen' },
      { from: 'release', path: 'showcase-cover-landscape.png', label: 'Cover screen' },
      { from: 'release', path: 'showcase-main-open.png', label: 'Main screen' },
    ],
    name: 'Nastro',
    repo: 'Nastro',
    kind: 'Music player',
    line: 'A portable cassette player for the music on your phone. The fold is the door.',
    intro: 'Folded, the cover screen is the player’s face: the tape behind smoked acrylic, a tape counter, four round keys. Unfolding swings that face open on the crease, with your tapes kept on the inside of the door. Folding shuts it with a clunk.',
    features: [
      ['Every album on tape', 'Each album is dubbed onto the shortest cassette that holds it, C60, C90 or C120, split into sides at the track nearest half way, its label written by hand.'],
      ['Tape physics', 'Tape runs at 4.76 cm/s, the nearly empty hub spins fastest, and the counter counts turns of the take-up reel. Spin a reel with your finger to wind it.'],
      ['Mixtapes', 'Name a blank, choose a shell and put songs on in your own order.'],
      ['Where you left it', 'Position and side are kept for every tape. Opening the door stops the tape; shutting it plays.'],
    ],
    download: actions('Nastro'),
    permissions: [
      ['Music and audio', 'To find the albums on your phone and play them.'],
      ['Notifications', 'So the tape carries on with the screen off, with lock-screen and headset controls.'],
      ['Media playback in the background', 'The same: playing on while the screen is off.'],
    ],
    sent: [],
    kept: [
      'Each tape’s position and side, your mixtapes, and the switches you set.',
    ],
  },
  {
    slug: 'sveglia',
    role: 'complementary',
    // Previews: the app on the cover and the main screen, chosen by hand from the emulator's pictures
    // (from: 'release' = the newest build on main; from: 'branch' = the app's screenshots branch).
    previews: [
      { from: 'release', path: 'shot-shape-cover-portrait-list.png', label: 'Cover screen' },
      { from: 'release', path: 'shot-dawn-unfolded.png', label: 'Main screen' },
      { from: 'release', path: 'shot-shape-cover-portrait-bedside.png', label: 'Cover screen' },
    ],
    name: 'Sveglia',
    repo: 'sveglia',
    kind: 'Alarm clock',
    line: 'An alarm that wakes you with a dawn, and stops when you fold the phone.',
    intro: 'Up to thirty minutes before the alarm, the wake screen rises like a sunrise: the sky warms from the horizon and the sun climbs out of the hinge. The sound starts at the alarm’s time, almost inaudible, and swells over a minute.',
    features: [
      ['Dawn first, sound second', 'Light before sound, with a soft vibration after thirty seconds.'],
      ['Fold to stop', 'Folding or unfolding the phone stops the alarm. A tap anywhere snoozes for nine minutes.'],
      ['Your morning', 'The wake screen can show the weather and your first event of the day.'],
      ['Bedside clock', 'The time over the night sky, dimmed to the room and drifting a few pixels each minute against burn-in. Also Android’s screen saver while charging.'],
    ],
    download: releases('sveglia'),
    permissions: [
      ['Alarms and full-screen alerts', 'To ring on time, after a restart too, and show the wake screen over the lock screen.'],
      ['Notifications, and appearing on top of other apps', 'For the alarm itself, the dawn that comes before it, and timers.'],
      ['Calendar', 'Optional. Shows your first event when the alarm rings, offers an alarm the evening before an early start, and shows what is coming up beside the bedside clock.'],
      ['Sleep, through Health Connect', 'Optional. Reads last night’s sleep sessions (when you went to bed, when you woke, and the stages between) to show how long you slept once you stop the alarm. They are read only while that page or Sveglia’s settings are open, and are never kept, sent, shared or used for anything else. Sveglia writes nothing to Health Connect.'],
      ['Approximate location', 'Optional, and read only while Sveglia is open. For the real sunrise and sunset where you are, and the morning’s weather. Without it, Sveglia uses Leeds.'],
      ['Internet', 'For the morning’s weather, when Cielo has no forecast to share.'],
    ],
    sent: [
      { to: OPEN_METEO, what: 'Your approximate latitude and longitude (or Leeds’s, until you allow location), for the morning’s weather. If you have Cielo, Sveglia reads Cielo’s forecast on the phone instead.' },
      { to: PLACE_LOOKUP, what: 'Your approximate location, if you allow it, to find the name of the town. This is part of Android; on most phones Google provides it.' },
    ],
    kept: [
      'Your alarms, timers and settings. They survive restarts and clock changes.',
      'Your approximate place, and the last forecast.',
      'If you have our other apps, on the phone alone: Sveglia reads Cielo’s forecast and your next reminder from Nodo, tells Solco how far the dawn has come, and tells Fold Widgets when an alarm is stopped.',
    ],
    backup: 'If Android’s own backup is on, your alarms, timers, settings, approximate place and last forecast are part of your phone’s backup in your Google account. Your sleep and your calendar are not: Sveglia never keeps them.',
    policyDate: '26 December 2026',
  },
  {
    slug: 'cielo',
    role: 'cornerstone',
    // Previews: the app on the cover and the main screen, chosen by hand from the emulator's pictures
    // (from: 'release' = the newest build on main; from: 'branch' = the app's screenshots branch).
    previews: [
      { from: 'branch', branch: 'screens-api33-guest', path: 'showcase-cover-edinburgh.png', label: 'Cover screen' },
      { from: 'branch', branch: 'screens-api33-guest', path: 'showcase-main-tokyo.png', label: 'Main screen' },
      { from: 'branch', branch: 'screens-api33-guest', path: 'showcase-cover-new-york.png', label: 'Cover screen' },
    ],
    name: 'Cielo',
    repo: 'Cielo',
    kind: 'Weather',
    line: 'The week’s weather, drawn as a sky.',
    intro: 'The temperature, then the one thing worth knowing about the next twelve hours. The screen has one light, and the sky sets every property of it: it sits where the sun is, dims under cloud, cools in rain, and is a faint ember at night.',
    features: [
      ['The day as one line', 'Slide a finger along the temperature curve and the screen travels to that hour. Rain is a bead per hour, as full as its chance.'],
      ['The week', 'Seven days on one scale. Tap a day and the curve flows into its hours.'],
      ['Now', 'Wind, sun and feels-like always; rain, UV, air quality and visibility only on days they matter. Temperature and wind in the unit you choose; visibility in a word, from Very poor to Excellent, with the distance too in fog.'],
      ['The fold', 'Unfolding, the page re-forms in two columns that come out of the crease, nearest first.'],
      ['Half open', 'Stand the Fold half open and the page splits at the hinge: the sky, the temperature and the day’s tiles on the upright half, the curve and the week flat under your hand.'],
      ['On your home screen', 'A widget with the same forecast, in your units, that composes itself for any size from one cell to the whole screen. It wears Fold Widgets’ finish, or one of its own. A tap opens Cielo.'],
    ],
    download: actions('Cielo'),
    permissions: [
      ['Approximate location', 'Optional, and only the approximate kind. “Where I am” when you first open Cielo, or “Use my location” in Places, for the forecast there. You can search for places instead.'],
      ['Internet', 'For the forecast, and to see when there is a network to fetch it: for the widget, and for “Share rain”.'],
    ],
    sent: [
      { to: OPEN_METEO, what: 'The latitude and longitude of each of your places (for the forecast and air quality), and the words you type when searching for a place. With Approdo on, also the area of your next diary event that has a place, for the weather there: a square about two kilometres across, never its address, name or time.' },
      { to: PLACE_LOOKUP, what: 'Your approximate location, if you use it, and with Approdo on the same area of your next event, to find the name of the village, town or city. This is part of Android; on most phones Google provides it.' },
    ],
    kept: [
      'Your places, and recent forecasts kept as a cache.',
      'Your next diary event’s title, time and place, when Approdo is on. Cielo does not read your diary: Fold Widgets shares that one event with it on the phone. Without Fold Widgets there is nothing to share, and “Approdo” in Cielo’s Settings turns it off.',
      'If you also use Fold Widgets or Sveglia, those two apps can read your home place and its forecast from Cielo, on the phone, so all three show the same weather. Fold Widgets keeps its own copy, which goes when you clear its storage or uninstall it.',
      'Our other apps can see only when rain is next due, how likely it is and how much, never the place. “Share rain” in Cielo’s Settings turns that off.',
    ],
    // This policy's own date, when it has changed since the shared one in build.js
    policyDate: '26 December 2026',
  },
  {
    slug: 'fold-motion',
    role: 'cornerstone',
    // Previews: the app on the cover and the main screen, chosen by hand from the emulator's pictures
    // (from: 'release' = the newest build on main; from: 'branch' = the app's screenshots branch).
    previews: [
      { from: 'branch', branch: 'screens', path: 'shot-shape-cover-portrait.png', label: 'Cover screen' },
      { from: 'branch', branch: 'screens', path: 'shot-showcase-main-travaso.png', label: 'Main screen' },
      { from: 'branch', branch: 'screens', path: 'shot-showcase-main-fanale.png', label: 'Main screen' },
    ],
    name: 'Fold Motion',
    repo: 'fold-motion',
    kind: 'Fold transitions',
    line: 'A transition drawn over the screen each time the phone opens and closes.',
    intro: 'A transition drawn over the screen as the Fold opens and closes. It learns your closing speed and fits itself inside it, measures its own frame timing, and restarts itself if the phone stops it.',
    features: [
      ['Travaso', 'Your screen pours out of the crease like a liquid and spreads to fill the glass; closing drains it back into the crease and pours it onto the cover.'],
      ['Fanale, Otto, Circuito', 'Three ways with a pair of lamps: light rising from the hinge, figure-8 rings sweeping together, or light running in from the outer edges to the crease.'],
      ['Concentrato', 'Every style reads how fast you folded and keeps less detail the faster you go; the movement itself always stays.'],
      ['Chiavistello', 'Opened while locked, the phone plays the same transition onto the lock screen, and the lock stays as it is.'],
      ['Ritorno', 'Closed onto a locked cover, the light comes back out of the hinge and crosses the lock screen, your clock readable beneath it.'],
    ],
    download: releases('fold-motion'),
    permissions: [
      ['Display over other apps', 'To draw the transition over whatever is on screen.'],
      ['Accessibility service', 'Optional. Lets the transition be drawn over the lock screen as you open and close the phone, and over apps that hide other apps’ drawing. Used for nothing else: it asks for no events, can’t read the screen, takes no touches and never unlocks the phone.'],
      ['Usage access', 'Optional. If you choose “The app” as Travaso’s light, tells it which app the screen is opening onto, so the light can take that app’s colour.'],
      ['Notifications and a foreground service', 'A silent notification shows the animation is running, so Android keeps it alive.'],
      ['Ignore battery optimisation, start at boot', 'So the transition is still there after a restart or a long sleep.'],
    ],
    sent: [],
    kept: [
      'Your style and settings, and the closing speed it has learned.',
      'How many times the phone was opened, and how many of those were onto the lock screen: two counts and the day they began.',
      'How many times the phone was closed, how many of those were onto a locked cover and how many onto a dark one, and how often the light crossed the lock screen: four counts and the day they began.',
      'A short log of recent folds, for finding faults.',
    ],
    policyDate: '31 December 2026',
  },
  {
    slug: 'nodo',
    role: 'complementary',
    // Previews: the app on the cover and the main screen, chosen by hand from the emulator's pictures
    // (from: 'release' = the newest build on main; from: 'branch' = the app's screenshots branch).
    previews: [
      { from: 'release', path: 'shot-shape-cover-portrait.png', label: 'Cover screen' },
      { from: 'release', path: 'shot-shape-main-portrait.png', label: 'Main screen' },
    ],
    name: 'Nodo',
    policyDate: '26 December 2026',
    repo: 'nodo',
    kind: 'Reminders',
    line: 'Reminders as knots on one thread. The crease is now.',
    intro: 'What’s done lies on one side of the crease, what’s to come on the other. An overdue knot gathers against the crease in rosso until it is done or moved.',
    features: [
      ['Tie a knot', 'Pull the loose end and type what to remember. A time in the words (“Friday 9”, “in 20 min”) moves the knot there.'],
      ['Drag to move, cross to finish', 'Drag a knot along the thread to move it, or across the crease to mark it done.'],
      ['Stretch the thread', 'Spread today out, or squeeze next week in.'],
      ['When I’m home', 'A knot can wait until the phone joins your home Wi-Fi.'],
    ],
    download: releases('nodo'),
    permissions: [
      ['Notifications and exact alarms', 'So a knot falls due on time.'],
      ['Location, “Allow all the time”', 'Optional, and explained before Android asks. Android hides Wi-Fi names unless an app has location. Nodo reads the network’s name when Wi-Fi connects, even when the app is closed, to tell whether you are home for knots that wait until then. Where you are is never worked out or recorded.'],
    ],
    sent: [],
    kept: [
      'Your knots and settings.',
      'The name of the Wi-Fi you set as home.',
      'The next knot, or the apps knots wait for, are shown to Fold Widgets, Sveglia and Fold Taskbar if you have them, on the phone alone.',
    ],
    backup: 'If Android’s own backup is on, your knots and settings are part of your phone’s backup in your Google account. The name of your home Wi-Fi is left out of it, and goes only straight to a new phone when you move to one.',
  },
  {
    slug: 'riserva',
    role: 'complementary',
    // Previews: the app on the cover and the main screen, chosen by hand from the emulator's pictures
    // (from: 'release' = the newest build on main; from: 'branch' = the app's screenshots branch).
    previews: [
      { from: 'release', path: 'shot-shape-cover-portrait.png', label: 'Cover screen' },
      { from: 'release', path: 'shot-shape-main-portrait.png', label: 'Main screen' },
    ],
    name: 'Riserva',
    repo: 'Riserva',
    kind: 'Battery gauge',
    line: 'A fuel gauge for the two screens, with a reserve lamp that says when to stay folded.',
    intro: 'One UI gives a single “time left”. It doesn’t know that an hour unfolded costs far more than an hour on the cover. Riserva learns both rates from how this phone is actually used.',
    features: [
      ['Two figures, one tank', 'Hours of battery left on the main screen and on the cover.'],
      ['Reserve lamp', 'Lights rosso when the main screen has less than one, two or three hours left, with Power saving one tap away.'],
      ['Today', 'The charge from midnight, each stretch in the colour of the screen that spent it.'],
      ['Widget', 'The gauge at the widget’s own size.'],
    ],
    download: releases('Riserva'),
    permissions: [
      ['Notifications', 'For the reserve lamp’s quiet notification.'],
    ],
    sent: [],
    kept: [
      'Battery readings (which screen was on, the charge, the current) from Fold Taskbar, for two weeks, in Riserva’s own files.',
    ],
    notes: 'Riserva’s readings come from Fold Taskbar, which can be switched off in Fold Taskbar’s settings.',
  },
  {
    slug: 'fold-taskbar',
    role: 'cornerstone',
    // Previews: the app on the cover and the main screen, chosen by hand from the emulator's pictures
    // (from: 'release' = the newest build on main; from: 'branch' = the app's screenshots branch).
    previews: [
      { from: 'branch', branch: 'screens-api33-swiftshader', path: 'showcase-capsule-allapps.png', label: 'Main screen' },
      { from: 'branch', branch: 'screens-api33-swiftshader', path: 'showcase-capsule-over-app.png', label: 'Main screen' },
      { from: 'branch', branch: 'screens-api33-swiftshader', path: 'showcase-pair-home.png', label: 'Main screen' },
    ],
    name: 'Fold Taskbar',
    repo: 'fold-taskbar',
    kind: 'Taskbar',
    line: 'A taskbar that works with any launcher, and rests as a single line of trim.',
    intro: 'One UI switches its own taskbar off when another launcher is the default. Fold Taskbar replaces it on the main screen, home screen included, and vanishes the instant the phone starts to fold.',
    features: [
      ['Pinned and recent apps', 'Pinned on the left, recent on the right, an all-apps grid in between. Hold an app for split screen, a pop-up, or to pin it.'],
      ['Undo', 'Unpin an app, or take a recent app or a pair off the bar, and for a few seconds a small plaque beside it offers Undo. It goes back exactly where it was.'],
      ['Search the grid', 'Touch the field in the all-apps grid and type: first letters, initials or a near miss all find the app, and Enter opens the marked one.'],
      ['True split screen', 'Drag any app out of the bar and One UI’s own drop zones, picker and divider take over. Save two apps as a pair.'],
      ['Trim', 'The bar rests as a fine line of trim; the first touch wakes it, icons rising from your finger.'],
      ['Spia', 'A car’s tell-tale lamps in the trim: one per person you name, work, deliveries and the Cerniera apps, lit until dealt with.'],
    ],
    download: actions('fold-taskbar'),
    permissions: [
      ['Accessibility service', 'The only way an ordinary app can draw over every app, know which app is on screen and ask for split screen. It listens for window changes only and does not read text or content inside apps.'],
      ['Notification access', 'Optional. For now playing and Spia’s lamps, worked out in memory from the notifications showing. Nothing is kept or sent.'],
      ['Calendar', 'Optional. For cues from your calendar in the bar.'],
      ['Quick Settings tile', 'Shows whether the bar is running, and brings it back with a tap.'],
    ],
    sent: [],
    kept: [
      'Your pinned apps, pairs, and the bar’s settings.',
      'If Riserva is installed, battery readings handed straight to Riserva on the phone. Switch this off in Settings.',
    ],
  },
  {
    slug: 'abaco',
    role: 'cornerstone',
    // Previews: the app on the cover and the main screen, chosen by hand from the emulator's pictures
    // (from: 'release' = the newest build on main; from: 'branch' = the app's screenshots branch).
    // Abaco's shapes walk (tools/shapes.sh) attaches shot-shape-<shape>-<mode>.png to every release.
    // Its convert shapes all keep the walk's −18,000 test amount, so currency comes from the
    // emulator test's ¥5,000 in pounds (shot-currency-yen.png, taken at the cover's 823 × 1920).
    previews: [
      { from: 'release', path: 'shot-shape-cover-portrait-calc.png', label: 'Cover screen' },
      { from: 'release', path: 'shot-shape-main-portrait-calc.png', label: 'Main screen' },
      { from: 'release', path: 'shot-currency-yen.png', label: 'Cover screen' },
    ],
    name: 'Abaco',
    repo: 'Abaco',
    kind: 'Calculator',
    line: 'A calculator with a paper tape and a slide rule, made for every shape of the Fold.',
    intro: 'Exact decimals, so 0.1 + 0.2 is 0.3, and a live answer while you type. Every answer prints on a paper tape above the keys, to use again, copy or tear off. Conversions are read off a slide rule you drag.',
    features: [
      ['Exact, and live', 'Exact decimals, percent as you would expect it (50 + 10% is 55), and the answer showing while you type.'],
      ['The tape', 'Every answer prints on a paper tape above the keys. Tap a line to use it, hold to copy, drag sideways to tear it off. Share sends the whole tape as text.'],
      ['Convert on a slide rule', 'Currency, area, length, temperature, volume, mass, data, speed and time, read off a slide rule you can drag. Tip splits a bill, and Use sends the answer back to the calculator.'],
      ['Currency, offline', 'Reference rates from central banks, refreshed once each working day and kept on the phone, with the past year of the pair on screen.'],
      ['Every shape', 'Cover upright: one column. Cover turned: the tape on the left, the keys on the right. Main screen, either way round: two panes and the scientific keys. A Quick Settings tile opens it from the cover screen’s shade.'],
    ],
    download: releases('Abaco'),
    permissions: [
      ['Internet', 'Only for currency rates. Everything else works offline.'],
      ['Vibration', 'For the feel of the keys and the slide rule. It follows your phone’s touch vibration setting, and you can soften it in Abaco’s settings.'],
      ['Quick Settings tile', 'Opens Abaco from the shade, on either screen.'],
    ],
    sent: [
      { to: { name: 'Frankfurter', url: 'https://frankfurter.dev/', policy: 'https://frankfurter.dev/' }, what: 'Only currency codes: a request for the day’s rates and the list of currencies, and for the past year of the pair on screen. Your amounts and calculations are never sent.' },
    ],
    kept: [
      'The tape: the answers you have printed, until you tear them off.',
      'The day’s currency rates, and the past year of each pair you have looked at, so conversion works offline.',
      'The number in memory, the sum you are part way through (and the amount in the converter), and your settings, such as how firmly the keys answer your touch.',
    ],
    // Every permission is granted at install: no withdrawable-permission paragraph on its policy
    installOnly: true,
    backup: 'If Android’s own backup is on, the tape, the number in memory, the sum part way through and your settings are part of your phone’s backup in your Google account. Currency rates are left out.',
    policyDate: '27 December 2026',
  },
  {
    slug: 'dorso',
    unlisted: true,
    name: 'Dorso',
    repo: 'Dorso',
    permissions: [
      ['Internet', 'To fetch the pages you share or paste, with their pictures, and to look up a word when you ask.'],
    ],
    sent: [
      { to: { name: 'The sites you read' }, what: 'When you share or paste a link, Dorso asks that site for the page and its pictures, as a web browser would. Some sites only answer a full browser: Dorso then opens the page in one of its own, out of sight, where the site’s scripts and cookies work as they do in any browser. What the site does with a visit is set by its own privacy policy.' },
      { to: { name: 'Sites you sign in to' }, what: 'Optional. You sign in on the site’s own page, opened inside Dorso, and what you type goes to that site. Dorso does not read or keep your password. The site’s cookies stay in Dorso, so your subscription opens there, until you sign out.' },
      { to: { name: 'Free Dictionary API', url: 'https://dictionaryapi.dev/', policy: 'https://dictionaryapi.dev/' }, what: 'The one word you ask the meaning of. If you choose to search the web for it instead, the words go to your phone’s search app or Google.' },
    ],
    kept: [
      'The articles you save, with their pictures and addresses, your place in each, folded corners, highlights and underlining.',
      'Your commonplace book of marked passages. They stay in it when you take an article off the shelf.',
      'Which sites you have signed in to, and their cookies.',
      'Your reading settings.',
      'The title of the article you are part-way through, its site and how much is left are shown to Fold Widgets if you have it, on the phone alone.',
    ],
    backup: 'If Android’s own backup is on, your saved articles, commonplace book and settings are part of your phone’s backup in your Google account. Pictures are left out of it, and go only straight to a new phone when you move to one. Sign-ins and cookies are never copied.',
    policyDate: '26 December 2026',
  },
];
